// src/lib/auth-server.ts
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PrismaClient, Prisma, QualiteUtilisateur } from "@prisma/client";
import { User } from "./auth";

const prisma = new PrismaClient();
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "votre-super-secret-jwt-32-caracteres-minimum-pour-bcc-kisangani-2025"
);

interface TokenPayload extends Record<string, unknown> {
  userId: string;
  email: string;
  nom: string;
  postNom: string;
  prenom?: string | null;
  qualite: QualiteUtilisateur;
  departement?: string | null;
  matricule?: string | null;
  dureeMaxEmprunt: number;
  quotaEmprunts: number;
  iss: string;
  aud: string;
  exp?: number;
  iat?: number;
}

export class AuthServerService {
  static async verifyToken(token: string): Promise<User | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      const potentialPayload = payload as unknown;

      if (
        typeof potentialPayload === "object" &&
        potentialPayload !== null &&
        "userId" in potentialPayload &&
        "email" in potentialPayload &&
        "nom" in potentialPayload &&
        "qualite" in potentialPayload &&
        "dureeMaxEmprunt" in potentialPayload &&
        "quotaEmprunts" in potentialPayload
      ) {
        const tokenPayload = potentialPayload as TokenPayload;

        if (
          tokenPayload.iss !== "sgb-bcc-kisangani" ||
          tokenPayload.aud !== "application-bibliotheque"
        ) {
          return null;
        }

        const userFromDb = await prisma.utilisateur.findUnique({
          where: { id: tokenPayload.userId },
          select: {
            id: true,
            email: true,
            nom: true,
            postNom: true,
            prenom: true,
            telephone: true,
            qualite: true,
            departement: true,
            matricule: true,
            estActif: true,
            estVerifie: true,
            dateDerniereConnexion: true,
            dureeMaxEmprunt: true,
            quotaEmprunts: true,
          },
        });

        if (!userFromDb || !userFromDb.estActif || !userFromDb.estVerifie) {
          return null;
        }

        return userFromDb;
      }

      return null;
    } catch (error) {
      console.error("Erreur vérification token:", error);
      return null;
    }
  }

  static async getCurrentUser(): Promise<User | null> {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get("auth-token")?.value;

      if (!token) {
        return null;
      }

      return await this.verifyToken(token);
    } catch (error) {
      console.error("AuthServerService - Erreur vérification token:", error);
      return null;
    }
  }

  static async getCurrentUserFromHeader(
    request: Request
  ): Promise<User | null> {
    try {
      const authHeader = request.headers.get("authorization");

      if (!authHeader?.startsWith("Bearer ")) {
        return null;
      }

      const token = authHeader.substring(7);
      return await this.verifyToken(token);
    } catch (error) {
      console.error(
        "AuthServerService - Erreur vérification token header:",
        error
      );
      return null;
    }
  }

  static async getCurrentUserFromRequest(
    request?: Request
  ): Promise<User | null> {
    try {
      if (request) {
        const authHeader = request.headers.get("authorization");
        if (authHeader?.startsWith("Bearer ")) {
          const token = authHeader.substring(7);
          return await this.verifyToken(token);
        }
      }

      return await this.getCurrentUser();
    } catch (error) {
      console.error(
        "AuthServerService - Erreur vérification token request:",
        error
      );
      return null;
    }
  }

  static async requireAuth(
    requiredQualite?: QualiteUtilisateur
  ): Promise<User> {
    const user = await this.getCurrentUser();

    if (!user) {
      redirect("/connexion?error=auth-required");
    }

    if (requiredQualite && user.qualite !== requiredQualite) {
      redirect("/non-autorise");
    }

    return user;
  }

  static async requireApiAuth(
    request: Request,
    requiredQualite?: QualiteUtilisateur
  ): Promise<User> {
    const user = await this.getCurrentUserFromHeader(request);

    if (!user) {
      throw new Error("Authentification requise");
    }

    if (requiredQualite && user.qualite !== requiredQualite) {
      throw new Error("Accès non autorisé");
    }

    return user;
  }

  static async checkPermission(
    user: User,
    action: "CREATE" | "READ" | "UPDATE" | "DELETE" | "VALIDATE"
  ): Promise<boolean> {
    const permissions: Record<QualiteUtilisateur, string[]> = {
      SUPER_ADMIN: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      DIRECTEUR: ["CREATE", "READ", "UPDATE", "VALIDATE"],
      BIBLIOTHECAIRE: ["CREATE", "READ", "UPDATE", "VALIDATE"],
      AGENT_BCC: ["CREATE", "READ", "UPDATE"],
      ETUDIANT: ["READ"],
      ELEVE: ["READ"],
      EMPLOYEUR: ["READ"],
      EXTERNE: ["READ"],
    };

    return permissions[user.qualite]?.includes(action) || false;
  }

  static async createToken(user: User): Promise<string> {
    const payload = {
      userId: user.id,
      email: user.email,
      nom: user.nom,
      postNom: user.postNom,
      prenom: user.prenom,
      qualite: user.qualite,
      departement: user.departement,
      matricule: user.matricule,
      dureeMaxEmprunt: user.dureeMaxEmprunt,
      quotaEmprunts: user.quotaEmprunts,
      iss: "sgb-bcc-kisangani",
      aud: "application-bibliotheque",
    };

    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("8h")
      .setIssuedAt()
      .setNotBefore(Math.floor(Date.now() / 1000))
      .sign(JWT_SECRET);

    return token;
  }

  static async getUserById(userId: string): Promise<User | null> {
    try {
      const user = await prisma.utilisateur.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          nom: true,
          postNom: true,
          prenom: true,
          telephone: true,
          qualite: true,
          departement: true,
          matricule: true,
          estActif: true,
          estVerifie: true,
          dateDerniereConnexion: true,
          dureeMaxEmprunt: true,
          quotaEmprunts: true,
        },
      });

      return user;
    } catch (error) {
      console.error("Erreur récupération utilisateur:", error);
      return null;
    }
  }

  static async canAccessDepartment(
    user: User,
    department: string
  ): Promise<boolean> {
    if (user.qualite === "SUPER_ADMIN") {
      return true;
    }

    if (user.qualite === "DIRECTEUR" || user.qualite === "BIBLIOTHECAIRE") {
      return true;
    }

    return user.departement === department;
  }

  static async auditSecurityAction(
    action: string,
    tableConcernee: string,
    enregistrementId?: string,
    details?: Record<string, unknown>
  ): Promise<void> {
    try {
      const user = await this.getCurrentUser();

      // Conversion sécurisée en Prisma.JsonValue
      const jsonDetails: Prisma.JsonValue = details
        ? JSON.parse(JSON.stringify(details))
        : null;

      await prisma.logAudit.create({
        data: {
          action,
          tableConcernee,
          enregistrementId: enregistrementId || null,
          utilisateurId: user?.id || "system",
          adresseIP: "server-component",
          anciennesValeures: jsonDetails,
          nouvellesValeures: {},
        },
      });
    } catch (error) {
      console.error("Erreur journalisation sécurité:", error);
    }
  }

  static async setAuthCookie(token: string): Promise<void> {
    const cookieStore = await cookies();

    cookieStore.set({
      name: "auth-token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 8,
      path: "/",
    });
  }

  static async clearAuthCookie(): Promise<void> {
    const cookieStore = await cookies();

    cookieStore.set({
      name: "auth-token",
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 0,
      path: "/",
    });
  }
}
