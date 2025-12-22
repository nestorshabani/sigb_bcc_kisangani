// src/lib/auth-server.ts
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { QualiteUtilisateur, Prisma } from "@prisma/client";

import { User, TokenPayload } from "../types/auth";
import { prisma } from "./prisma";

const JWT_SECRET = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET manquant ou trop court. Configurez-le dans .env"
    );
  }
  return new TextEncoder().encode(secret);
};

export class AuthServerService {
  static async verifyToken(token: string): Promise<User | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET());
      const potentialPayload = payload as unknown;

      if (
        typeof potentialPayload === "object" &&
        potentialPayload !== null &&
        "id" in potentialPayload &&
        "email" in potentialPayload &&
        "nom" in potentialPayload &&
        "qualite" in potentialPayload
      ) {
        const tokenPayload = potentialPayload as TokenPayload;

        if (
          tokenPayload.iss !== "sgb-bcc-kisangani" ||
          tokenPayload.aud !== "application-bibliotheque"
        ) {
          return null;
        }

        const userFromDb = await prisma.utilisateur.findUnique({
          where: { id: tokenPayload.id },
          select: {
            id: true,
            email: true,
            nom: true,
            postNom: true,
            prenom: true,
            telephone: true,
            sexe: true,
            dateNaissance: true,
            adresse: true,
            qualite: true,
            departement: true,
            matricule: true,
            estActif: true,
            estVerifie: true,
            dateDerniereConnexion: true,
            dureeMaxEmprunt: true,
            quotaEmprunts: true,
            dateInscription: true,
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
      redirect("/auth/connexion?error=auth-required");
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

  static async createToken(user: User): Promise<string> {
    const payload: TokenPayload = {
      id: user.id,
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
      .setExpirationTime("2h")
      .setIssuedAt()
      .setNotBefore(Math.floor(Date.now() / 1000))
      .sign(JWT_SECRET());

    return token;
  }

  static async setAuthCookie(token: string): Promise<void> {
    const cookieStore = await cookies();

    cookieStore.set({
      name: "auth-token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 2,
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
          sexe: true,
          dateNaissance: true,
          adresse: true,
          qualite: true,
          departement: true,
          matricule: true,
          estActif: true,
          estVerifie: true,
          dateDerniereConnexion: true,
          dureeMaxEmprunt: true,
          quotaEmprunts: true,
          dateInscription: true,
        },
      });

      return user;
    } catch (error) {
      console.error("Erreur récupération utilisateur:", error);
      return null;
    }
  }

  static async canAccessDashboard(
    user: User,
    dashboardPath: string
  ): Promise<boolean> {
    const userDashboardPaths: Record<QualiteUtilisateur, string> = {
      SUPER_ADMIN: "/",
      DIRECTEUR: "/directeur",
      BIBLIOTHECAIRE: "/bibliothecaire",
      AGENT_BCC: "/agent-bcc",
      ETUDIANT: "/etudiant",
      ELEVE: "/eleve",
      EMPLOYEUR: "/employeur",
      EXTERNE: "/externe",
    };

    return userDashboardPaths[user.qualite] === dashboardPath;
  }

  static async auditSecurityAction(
    action: string,
    tableConcernee: string,
    enregistrementId?: string,
    details?: Record<string, unknown>
  ): Promise<void> {
    try {
      const user = await this.getCurrentUser();

      const anciennesValeures: Prisma.InputJsonValue = {};
      const nouvellesValeures: Prisma.InputJsonValue = details
        ? JSON.parse(JSON.stringify(details))
        : {};

      await prisma.logAudit.create({
        data: {
          action,
          tableConcernee,
          enregistrementId: enregistrementId || null,
          utilisateurId: user?.id || "system",
          adresseIP: "server-component",
          anciennesValeures,
          nouvellesValeures,
        },
      });
    } catch (error) {
      console.error("Erreur journalisation sécurité:", error);
    }
  }
}
