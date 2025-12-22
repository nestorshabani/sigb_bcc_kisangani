import { QualiteUtilisateur } from "@prisma/client";
import { JWTPayload } from "jose";

// ==================================================
// TYPES UTILISATEUR
// ==================================================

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
  dureeMaxEmprunt: number;
  quotaEmprunts: number;
  dateInscription: Date;
}

// ==================================================
// TYPES AUTHENTIFICATION
// ==================================================

export interface LoginCredentials {
  email: string;
  motDePasse: string;
}

export interface RegisterCredentials extends LoginCredentials {
  nom: string;
  postNom: string;
  prenom?: string;
  telephone?: string;
  qualite: QualiteUtilisateur;
  departement?: string;
  matricule?: string;
}

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
  remainingAttempts?: number;
  token?: string;
  refreshToken?: string;
}

// ==================================================
// TYPES JWT TOKENS - Compatible avec jose
// ==================================================

export interface TokenPayload extends JWTPayload {
  // Champs spécifiques
  id: string;
  email: string;
  nom: string;
  postNom: string;
  prenom?: string | null;
  qualite: QualiteUtilisateur;
  departement?: string | null;
  matricule?: string | null;
  dureeMaxEmprunt: number;
  quotaEmprunts: number;
  
  // Claims JWT standard (déjà dans JWTPayload)
  iss?: string;
  aud?: string | string[];
  exp?: number;
  iat?: number;
  nbf?: number;
  sub?: string;
  jti?: string;
}

// Pour éviter l'erreur TS, on assure que TokenPayload a une signature d'index
export type SafeTokenPayload = TokenPayload & {
  [key: string]: unknown;
};

export interface RefreshTokenPayload extends JWTPayload {
  id: string;
  tokenVersion: number;
}

// ==================================================
// TYPES SESSIONS ET CONTEXTE
// ==================================================

export interface Session {
  id: string;
  jeton: string;
  utilisateurId: string;
  dateCreation: Date;
  dateExpiration: Date;
  adresseIP?: string;
  userAgent?: string;
  estActive: boolean;
}

export interface UserContext extends User {
  permissions?: string[];
}

// ==================================================
// TYPES RÉPONSES API
// ==================================================

export interface LoginResponse {
  success: boolean;
  user: User;
  token: string;
  expiresIn: number;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}

export interface ValidateTokenResponse {
  valid: boolean;
  user?: User;
  error?: string;
}

// ==================================================
// ERREURS
// ==================================================

export type AuthErrorType =
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_DISABLED"
  | "ACCOUNT_NOT_VERIFIED"
  | "TOO_MANY_ATTEMPTS"
  | "TOKEN_EXPIRED"
  | "TOKEN_INVALID"
  | "INSUFFICIENT_PERMISSIONS"
  | "SESSION_EXPIRED"
  | "INTERNAL_ERROR";

export interface AuthError {
  type: AuthErrorType;
  message: string;
  code: number;
}