// src/lib/auth.ts
import { SignJWT, jwtVerify } from "jose";
import { QualiteUtilisateur, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import {
  User,
  LoginCredentials,
  AuthResult,
  TokenPayload,
} from "../types/auth";
import { prisma } from "./prisma";

const JWT_SECRET = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET manquant ou trop court");
  }
  return new TextEncoder().encode(secret);
};

const TOKEN_EXPIRY = "2h";
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000;

const loginAttempts = new Map<
  string,
  { count: number; lockUntil: number; lastAttempt: number }
>();

export class AuthService {
  static getCurrentUser() {
    throw new Error("Method not implemented.");
  }

  static async verifyCredentials(
    credentials: LoginCredentials
  ): Promise<AuthResult> {
    const { email, motDePasse } = credentials;

    try {
      if (!email?.trim() || !motDePasse) {
        return {
          success: false,
          error: "L'email et le mot de passe sont requis",
        };
      }

      const cleanEmail = email.toLowerCase().trim();
      const attemptCheck = this.checkLoginAttempts(cleanEmail);

      if (!attemptCheck.allowed) {
        return {
          success: false,
          error: "Compte temporairement verrouillé. Réessayez dans 15 minutes.",
          remainingAttempts: 0,
        };
      }

      const user = await prisma.utilisateur.findUnique({
        where: { email: cleanEmail },
        select: {
          id: true,
          email: true,
          motDePasseHash: true,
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
          nombreTentativesEchec: true,
          dureeMaxEmprunt: true,
          quotaEmprunts: true,
          dateInscription: true,
        },
      });

      await bcrypt.compare(
        "dummy-password-for-timing",
        "$2a$12$fakeHashForTimingProtection.fake"
      );

      if (!user) {
        const remaining = this.recordFailedAttempt(cleanEmail);
        return {
          success: false,
          error: "Email ou mot de passe incorrect",
          remainingAttempts: remaining,
        };
      }

      if (!user.estActif) {
        return {
          success: false,
          error: "Compte désactivé. Contactez l'administrateur.",
        };
      }

      if (!user.estVerifie) {
        return {
          success: false,
          error: "Compte non vérifié. Vérifiez votre email.",
        };
      }

      const isPasswordValid = await bcrypt.compare(
        motDePasse,
        user.motDePasseHash
      );

      if (!isPasswordValid) {
        await prisma.utilisateur.update({
          where: { id: user.id },
          data: {
            nombreTentativesEchec: user.nombreTentativesEchec + 1,
            derniereTentativeEchec: new Date(),
          },
        });

        const remaining = this.recordFailedAttempt(cleanEmail);
        return {
          success: false,
          error: "Email ou mot de passe incorrect",
          remainingAttempts: remaining,
        };
      }

      this.resetAttempts(cleanEmail);

      await prisma.utilisateur.update({
        where: { id: user.id },
        data: {
          nombreTentativesEchec: 0,
          derniereTentativeEchec: null,
          dateDerniereConnexion: new Date(),
        },
      });

      await this.auditLogin(user.id, "CONNEXION_REUSSIE");

      const userResult: User = {
        id: user.id,
        email: user.email,
        nom: user.nom,
        postNom: user.postNom,
        prenom: user.prenom,
        telephone: user.telephone,
        qualite: user.qualite,
        departement: user.departement,
        matricule: user.matricule,
        estActif: user.estActif,
        estVerifie: user.estVerifie,
        dateDerniereConnexion: user.dateDerniereConnexion,
        dureeMaxEmprunt: user.dureeMaxEmprunt,
        quotaEmprunts: user.quotaEmprunts,
        dateInscription: user.dateInscription,
      };

      const token = await this.createToken(userResult);
      return { success: true, user: userResult, token };
    } catch (error) {
      console.error("Erreur vérification identifiants:", error);
      return { success: false, error: "Erreur technique. Veuillez réessayer." };
    }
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

    return await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(TOKEN_EXPIRY)
      .setIssuedAt()
      .setNotBefore(Math.floor(Date.now() / 1000) - 60)
      .sign(JWT_SECRET());
  }

  static async verifyToken(token: string): Promise<User | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET());
      const data = payload as unknown as TokenPayload;

      if (
        data.iss !== "sgb-bcc-kisangani" ||
        data.aud !== "application-bibliotheque"
      ) {
        return null;
      }

      if (!Object.values(QualiteUtilisateur).includes(data.qualite)) {
        return null;
      }

      const userFromDb = await prisma.utilisateur.findUnique({
        where: { id: data.id },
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
          dateInscription: true,
        },
      });

      if (!userFromDb || !userFromDb.estActif || !userFromDb.estVerifie) {
        return null;
      }

      return userFromDb;
    } catch {
      return null;
    }
  }

  static async getCurrentUserFromRequest(
    request: NextRequest
  ): Promise<User | null> {
    try {
      let token: string | null = null;

      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }

      if (!token) {
        const cookies = request.cookies.get("auth-token");
        token = cookies?.value || null;
      }

      if (!token) return null;
      return await this.verifyToken(token);
    } catch {
      return null;
    }
  }

  static async requireApiAuth(
    request: NextRequest,
    requiredQualite?: QualiteUtilisateur
  ): Promise<User> {
    const user = await this.getCurrentUserFromRequest(request);

    if (!user) {
      throw new Error("Authentification requise");
    }

    if (requiredQualite && user.qualite !== requiredQualite) {
      throw new Error("Accès non autorisé");
    }

    return user;
  }

  private static checkLoginAttempts(email: string): {
    allowed: boolean;
    remainingAttempts: number;
  } {
    const now = Date.now();
    const attempt = loginAttempts.get(email);

    if (!attempt)
      return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };

    if (attempt.lockUntil && now < attempt.lockUntil)
      return { allowed: false, remainingAttempts: 0 };

    if (attempt.lockUntil && now >= attempt.lockUntil) {
      loginAttempts.delete(email);
      return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
    }

    const remaining = Math.max(0, MAX_LOGIN_ATTEMPTS - attempt.count);
    return {
      allowed: attempt.count < MAX_LOGIN_ATTEMPTS,
      remainingAttempts: remaining,
    };
  }

  private static recordFailedAttempt(email: string): number {
    const existing = loginAttempts.get(email);
    const attempt = existing || { count: 0, lockUntil: 0, lastAttempt: 0 };

    attempt.count++;
    attempt.lastAttempt = Date.now();

    if (attempt.count >= MAX_LOGIN_ATTEMPTS) {
      attempt.lockUntil = Date.now() + LOCKOUT_DURATION;
    }

    loginAttempts.set(email, attempt);
    return Math.max(0, MAX_LOGIN_ATTEMPTS - attempt.count);
  }

  private static resetAttempts(email: string): void {
    loginAttempts.delete(email);
  }

  private static async auditLogin(
    userId: string,
    action: string,
    details?: Record<string, unknown>
  ): Promise<void> {
    try {
      const nouvellesValeures: Prisma.InputJsonValue = details
        ? JSON.parse(JSON.stringify(details))
        : {};

      await prisma.logAudit.create({
        data: {
          utilisateurId: userId,
          action,
          tableConcernee: "utilisateurs",
          enregistrementId: userId,
          adresseIP: "system-auth",
          anciennesValeures: {} as Prisma.InputJsonValue,
          nouvellesValeures,
        },
      });
    } catch (error) {
      console.error("Erreur audit login:", error);
    }
  }

  static async auditLogout(userId: string): Promise<void> {
    try {
      await prisma.logAudit.create({
        data: {
          utilisateurId: userId,
          action: "DECONNEXION",
          tableConcernee: "utilisateurs",
          enregistrementId: userId,
          adresseIP: "system-auth",
          anciennesValeures: {} as Prisma.InputJsonValue,
          nouvellesValeures: {} as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      console.error("Erreur audit logout:", error);
    }
  }

  static async clientLogin(credentials: LoginCredentials): Promise<AuthResult> {
    try {
      const response = await fetch("/api/auth/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        return {
          success: false,
          error: error.error || `Erreur HTTP ${response.status}`,
        };
      }

      return await response.json();
    } catch (error) {
      console.error("Erreur clientLogin:", error);
      return {
        success: false,
        error: "Erreur de connexion au serveur",
      };
    }
  }

  static async clientLogout(): Promise<void> {
    try {
      await fetch("/api/auth/deconnexion", { method: "POST" });
    } catch (error) {
      console.error("Erreur déconnexion API:", error);
    }
  }

  static async clientGetCurrentUser(): Promise<User | null> {
    try {
      const res = await fetch("/api/auth/me");

      if (!res.ok) {
        return null;
      }

      const data = await res.json();
      return data.user || null;
    } catch (error) {
      console.error("Erreur clientGetCurrentUser:", error);
      return null;
    }
  }

  static cleanupExpiredAttempts(): void {
    const now = Date.now();
    for (const [email, attempt] of loginAttempts.entries()) {
      if (now - attempt.lastAttempt > 60 * 60 * 1000)
        loginAttempts.delete(email);
    }
  }

  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(12);
    return bcrypt.hash(password, salt);
  }

  static async verifyPassword(
    password: string,
    hash: string
  ): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}

setInterval(() => AuthService.cleanupExpiredAttempts(), 60 * 60 * 1000);
