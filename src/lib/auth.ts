/* eslint-disable @typescript-eslint/no-unused-vars */
// src/lib/auth.ts
import { SignJWT, jwtVerify } from "jose";
import { PrismaClient, QualiteUtilisateur } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

const prisma = new PrismaClient();

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "votre-super-secret-jwt-32-caracteres-minimum-pour-bcc-kisangani-2025"
);

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
const TOKEN_EXPIRY = "8h"; // Plus long pour usage bureau

const loginAttempts = new Map<
  string,
  { count: number; lockUntil: number; lastAttempt: number }
>();

export interface User {
  id: string;
  email: string;
  nom: string;
  postNom: string;
  prenom?: string | null;
  telephone?: string | null;
  qualite: QualiteUtilisateur;
  departement?: string | null;
  matricule?: string | null;
  estActif: boolean;
  estVerifie: boolean;
  dateDerniereConnexion?: Date | null;
  // QUOTAS EMPRUNT (AJOUTÉS POUR COHÉRENCE SCHÉMA)
  dureeMaxEmprunt: number;
  quotaEmprunts: number;
}

export interface LoginCredentials {
  email: string;
  motDePasse: string;
}

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
  remainingAttempts?: number;
  token?: string;
}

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
  nbf?: number;
}

export class AuthService {
  static async getCurrentUser(request?: NextRequest): Promise<User | null> {
    try {
      let token: string | null = null;

      if (request) {
        const authHeader = request.headers.get("authorization");
        if (authHeader?.startsWith("Bearer ")) {
          token = authHeader.substring(7);
        }
      } else {
        try {
          const { cookies } = await import("next/headers");
          const cookieStore = await cookies();
          token = cookieStore.get("auth-token")?.value || null;
        } catch (_error) {
          return null;
        }
      }

      if (!token) return null;
      return await AuthService.verifyToken(token);
    } catch (_error) {
      return null;
    }
  }

  static async getCurrentUserFromRequest(
    request: NextRequest
  ): Promise<User | null> {
    try {
      const authHeader = request.headers.get("authorization");
      if (!authHeader?.startsWith("Bearer ")) return null;
      const token = authHeader.substring(7);
      return await AuthService.verifyToken(token);
    } catch (_error) {
      return null;
    }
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
          // AJOUT DES CHAMPS MANQUANTS
          dureeMaxEmprunt: true,
          quotaEmprunts: true,
        },
      });

      // Protection timing attack
      const fakeHash = "$2a$12$fakeHashForTimingProtection.fake";
      await bcrypt.compare("dummy-password-for-timing", fakeHash);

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
        // Mettre à jour le compteur d'échecs dans la base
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

      // Réinitialiser les tentatives en cas de succès
      this.resetAttempts(cleanEmail);
      await prisma.utilisateur.update({
        where: { id: user.id },
        data: {
          nombreTentativesEchec: 0,
          derniereTentativeEchec: null,
          dateDerniereConnexion: new Date(),
        },
      });

      await this.auditLogin(user);

      // Création de l'objet User avec TOUS les champs requis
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
      };

      const token = await this.createToken(userResult);

      return { success: true, user: userResult, token };
    } catch (error) {
      console.error("Erreur lors de la vérification des identifiants:", error);
      return { success: false, error: "Erreur technique. Veuillez réessayer." };
    }
  }

  static async createToken(user: User): Promise<string> {
    const payload: TokenPayload = {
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

    return await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(TOKEN_EXPIRY)
      .setIssuedAt()
      .setNotBefore(Math.floor(Date.now() / 1000))
      .sign(JWT_SECRET);
  }

  static async verifyToken(token: string): Promise<User | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      const data = payload as TokenPayload;

      if (
        data.iss !== "sgb-bcc-kisangani" ||
        data.aud !== "application-bibliotheque"
      )
        return null;

      if (!Object.values(QualiteUtilisateur).includes(data.qualite))
        return null;

      return {
        id: data.userId,
        email: data.email,
        nom: data.nom,
        postNom: data.postNom,
        prenom: data.prenom || null,
        telephone: null,
        qualite: data.qualite,
        departement: data.departement || null,
        matricule: data.matricule || null,
        estActif: true,
        estVerifie: true,
        dateDerniereConnexion: null,
        dureeMaxEmprunt: data.dureeMaxEmprunt,
        quotaEmprunts: data.quotaEmprunts,
      };
    } catch {
      return null;
    }
  }

  private static async auditLogin(user: User): Promise<void> {
    try {
      await prisma.logAudit.create({
        data: {
          utilisateurId: user.id,
          action: "CONNEXION_REUSSIE",
          tableConcernee: "utilisateurs",
          enregistrementId: user.id,
          adresseIP: "system-auth",
          anciennesValeures: {},
          nouvellesValeures: {
            dateDerniereConnexion: new Date().toISOString(),
          },
        },
      });
    } catch (error) {
      console.error("Erreur audit login:", error);
    }
  }

  static async auditLogout(user: User): Promise<void> {
    try {
      await prisma.logAudit.create({
        data: {
          utilisateurId: user.id,
          action: "DECONNEXION",
          tableConcernee: "utilisateurs",
          enregistrementId: user.id,
          adresseIP: "system-auth",
          anciennesValeures: {},
          nouvellesValeures: {},
        },
      });
    } catch (error) {
      console.error("Erreur audit logout:", error);
    }
  }

  static async logout(): Promise<void> {
    try {
      console.log("Déconnexion effectuée avec succès");
    } catch (error) {
      console.error("Erreur lors du processus de déconnexion:", error);
      throw error;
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
        throw new Error(`HTTP ${response.status}`);
      }

      const result: AuthResult = await response.json();
      return result;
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
      const response = await fetch("/api/auth/deconnexion", {
        method: "POST",
      });

      if (!response.ok) {
        console.warn(`Logout API call failed with HTTP ${response.status}`);
      }
    } catch (error) {
      console.error("Erreur déconnexion API:", error);
    }
  }

  static async clientGetCurrentUser(): Promise<User | null> {
    try {
      const res = await fetch("/api/auth/me", {
        headers: {
          "Content-Type": "application/json",
        },
      });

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
        // 1 heure
        loginAttempts.delete(email);
    }
  }
}

// Nettoyage périodique des tentatives expirées
setInterval(() => AuthService.cleanupExpiredAttempts(), 60 * 60 * 1000);
