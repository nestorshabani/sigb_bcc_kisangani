// src/lib/constants/roles.ts
export const QUALITES_UTILISATEUR = {
  SUPER_ADMIN: "SUPER_ADMIN",
  DIRECTEUR: "DIRECTEUR",
  BIBLIOTHECAIRE: "BIBLIOTHECAIRE",
  AGENT_BCC: "AGENT_BCC",
  ETUDIANT: "ETUDIANT",
  ELEVE: "ELEVE",
  EMPLOYEUR: "EMPLOYEUR",
  EXTERNE: "EXTERNE",
} as const;

export type QualiteUtilisateur =
  | "SUPER_ADMIN"
  | "DIRECTEUR"
  | "BIBLIOTHECAIRE"
  | "AGENT_BCC"
  | "ETUDIANT"
  | "ELEVE"
  | "EMPLOYEUR"
  | "EXTERNE";

export const PERMISSIONS = {
  [QUALITES_UTILISATEUR.SUPER_ADMIN]: {
    peutCreerUtilisateurs: [
      "SUPER_ADMIN",
      "DIRECTEUR",
      "BIBLIOTHECAIRE",
      "AGENT_BCC",
      "ETUDIANT",
      "ELEVE",
      "EMPLOYEUR",
      "EXTERNE",
    ],
    peutVoirTousUtilisateurs: true,
    peutGererParametresSysteme: true,
    peutVoirAudit: true,
    quotaEmprunts: 10,
    dureeMaxEmprunt: 30,
  },
  [QUALITES_UTILISATEUR.DIRECTEUR]: {
    peutCreerUtilisateurs: [
      "BIBLIOTHECAIRE",
      "AGENT_BCC",
      "ETUDIANT",
      "ELEVE",
      "EMPLOYEUR",
      "EXTERNE",
    ],
    peutVoirTousUtilisateurs: true,
    peutGererParametresSysteme: false,
    peutVoirAudit: true,
    quotaEmprunts: 8,
    dureeMaxEmprunt: 21,
  },
  [QUALITES_UTILISATEUR.BIBLIOTHECAIRE]: {
    peutCreerUtilisateurs: [
      "AGENT_BCC",
      "ETUDIANT",
      "ELEVE",
      "EMPLOYEUR",
      "EXTERNE",
    ],
    peutVoirTousUtilisateurs: true,
    peutGererParametresSysteme: false,
    peutVoirAudit: false,
    quotaEmprunts: 6,
    dureeMaxEmprunt: 21,
  },
  [QUALITES_UTILISATEUR.AGENT_BCC]: {
    peutCreerUtilisateurs: [],
    peutVoirTousUtilisateurs: false,
    peutGererParametresSysteme: false,
    peutVoirAudit: false,
    quotaEmprunts: 5,
    dureeMaxEmprunt: 14,
  },
  [QUALITES_UTILISATEUR.ETUDIANT]: {
    peutCreerUtilisateurs: [],
    peutVoirTousUtilisateurs: false,
    peutGererParametresSysteme: false,
    peutVoirAudit: false,
    quotaEmprunts: 4,
    dureeMaxEmprunt: 14,
  },
  [QUALITES_UTILISATEUR.ELEVE]: {
    peutCreerUtilisateurs: [],
    peutVoirTousUtilisateurs: false,
    peutGererParametresSysteme: false,
    peutVoirAudit: false,
    quotaEmprunts: 3,
    dureeMaxEmprunt: 14,
  },
  [QUALITES_UTILISATEUR.EMPLOYEUR]: {
    peutCreerUtilisateurs: [],
    peutVoirTousUtilisateurs: false,
    peutGererParametresSysteme: false,
    peutVoirAudit: false,
    quotaEmprunts: 4,
    dureeMaxEmprunt: 14,
  },
  [QUALITES_UTILISATEUR.EXTERNE]: {
    peutCreerUtilisateurs: [],
    peutVoirTousUtilisateurs: false,
    peutGererParametresSysteme: false,
    peutVoirAudit: false,
    quotaEmprunts: 2,
    dureeMaxEmprunt: 7,
  },
};

export const DASHBOARD_ROUTES = {
  [QUALITES_UTILISATEUR.SUPER_ADMIN]: "/super-admin",
  [QUALITES_UTILISATEUR.DIRECTEUR]: "/directeur",
  [QUALITES_UTILISATEUR.BIBLIOTHECAIRE]: "/bibliothecaire",
  [QUALITES_UTILISATEUR.AGENT_BCC]: "/agent-bcc",
  [QUALITES_UTILISATEUR.ETUDIANT]: "/etudiant",
  [QUALITES_UTILISATEUR.ELEVE]: "/eleve",
  [QUALITES_UTILISATEUR.EMPLOYEUR]: "/employeur",
  [QUALITES_UTILISATEUR.EXTERNE]: "/externe",
};
