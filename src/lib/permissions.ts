// src/lib/permissions.ts
import { QualiteUtilisateur } from "@prisma/client";

// Types pour les permissions
export type ActionType = "CREATE" | "READ" | "UPDATE" | "DELETE" | "VALIDATE";
export type ResourceType =
  | "UTILISATEUR"
  | "OUVRAGE"
  | "EXEMPLAIRE"
  | "EMPRUNT"
  | "RESERVATION"
  | "COMMANDE"
  | "PENALITE"
  | "SUGGESTION"
  | "FOURNISSEUR"
  | "ABONNEMENT"
  | "STATISTIQUE"
  | "AUDIT"
  | "PARAMETRE";

export interface UserContext {
  userId: string;
  qualite: QualiteUtilisateur;
  departement?: string;
  matricule?: string;
  email: string;
}

export interface Permission {
  qualite: QualiteUtilisateur;
  resources: {
    [key in ResourceType]?: {
      actions: ActionType[];
      restrictions?: {
        propreDonnees?: boolean; // Accès seulement à ses propres données
        departement?: boolean; // Limité à son département
        validationRequise?: boolean; // Besoin validation hiérarchique
      };
    };
  };
  routesAutorisees: string[]; // Routes d'interface autorisées
}

// =======================
// DÉFINITION DES PERMISSIONS PAR QUALITÉ
// =======================

export const PERMISSIONS_PAR_QUALITE: Permission[] = [
  // SUPER_ADMIN - Accès complet au système
  {
    qualite: QualiteUtilisateur.SUPER_ADMIN,
    resources: {
      UTILISATEUR: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      OUVRAGE: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      EXEMPLAIRE: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      EMPRUNT: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      RESERVATION: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      COMMANDE: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      PENALITE: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      SUGGESTION: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      FOURNISSEUR: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      ABONNEMENT: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      STATISTIQUE: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      AUDIT: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      PARAMETRE: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
    },
    routesAutorisees: [
      "/super-admin",
      "/super-admin/utilisateurs",
      "/super-admin/parametres-systeme",
      "/super-admin/audit",
      "/directeur",
      "/bibliothecaire",
      "/agent-bcc",
      "/etudiant",
      "/eleve",
      "/employeur",
      "/externe",
    ],
  },

  // DIRECTEUR - Gestion complète de la bibliothèque
  {
    qualite: QualiteUtilisateur.DIRECTEUR,
    resources: {
      UTILISATEUR: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      OUVRAGE: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      EXEMPLAIRE: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      EMPRUNT: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      RESERVATION: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      COMMANDE: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      PENALITE: { actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"] },
      SUGGESTION: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      FOURNISSEUR: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      ABONNEMENT: {
        actions: ["CREATE", "READ", "UPDATE", "DELETE", "VALIDATE"],
      },
      STATISTIQUE: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      AUDIT: { actions: ["READ"] },
      PARAMETRE: { actions: ["READ", "UPDATE"] },
    },
    routesAutorisees: [
      "/directeur",
      "/directeur/budget",
      "/directeur/personnel",
      "/directeur/rapports",
      "/directeur/statistiques",
      "/bibliothecaire",
      "/agent-bcc",
    ],
  },

  // BIBLIOTHECAIRE - Gestion quotidienne
  {
    qualite: QualiteUtilisateur.BIBLIOTHECAIRE,
    resources: {
      UTILISATEUR: {
        actions: ["READ", "UPDATE"],
        restrictions: { validationRequise: true },
      },
      OUVRAGE: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      EXEMPLAIRE: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      EMPRUNT: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      RESERVATION: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      COMMANDE: {
        actions: ["CREATE", "READ", "UPDATE"],
        restrictions: { validationRequise: true },
      },
      PENALITE: { actions: ["CREATE", "READ", "UPDATE", "VALIDATE"] },
      SUGGESTION: { actions: ["READ", "UPDATE", "VALIDATE"] },
      FOURNISSEUR: { actions: ["READ", "UPDATE"] },
      ABONNEMENT: { actions: ["READ", "UPDATE"] },
      STATISTIQUE: { actions: ["READ"] },
      AUDIT: { actions: ["READ"] },
      PARAMETRE: { actions: ["READ"] },
    },
    routesAutorisees: [
      "/bibliothecaire",
      "/bibliothecaire/ouvrages",
      "/bibliothecaire/exemplaires",
      "/bibliothecaire/prets",
      "/bibliothecaire/reservations",
      "/bibliothecaire/usagers",
      "/bibliothecaire/penalites",
      "/bibliothecaire/consultation",
    ],
  },

  // AGENT_BCC - Opérations courantes
  {
    qualite: QualiteUtilisateur.AGENT_BCC,
    resources: {
      UTILISATEUR: {
        actions: ["READ"],
        restrictions: { propreDonnees: true },
      },
      OUVRAGE: { actions: ["READ"] },
      EXEMPLAIRE: { actions: ["READ"] },
      EMPRUNT: { actions: ["CREATE", "READ", "UPDATE"] },
      RESERVATION: { actions: ["CREATE", "READ", "UPDATE"] },
      PENALITE: { actions: ["READ"] },
      SUGGESTION: { actions: ["CREATE", "READ"] },
      STATISTIQUE: { actions: ["READ"] },
    },
    routesAutorisees: [
      "/agent-bcc",
      "/agent-bcc/mes-emprunts",
      "/agent-bcc/mes-reservations",
      "/agent-bcc/suggestions",
    ],
  },

  // ETUDIANT - Usager avec plus de privilèges
  {
    qualite: QualiteUtilisateur.ETUDIANT,
    resources: {
      OUVRAGE: { actions: ["READ"] },
      EXEMPLAIRE: { actions: ["READ"] },
      EMPRUNT: {
        actions: ["READ"],
        restrictions: { propreDonnees: true },
      },
      RESERVATION: {
        actions: ["CREATE", "READ"],
        restrictions: { propreDonnees: true },
      },
      SUGGESTION: { actions: ["CREATE"] },
    },
    routesAutorisees: [
      "/etudiant",
      "/etudiant/mes-emprunts",
      "/etudiant/mes-reservations",
    ],
  },

  // ELEVE - Usager junior
  {
    qualite: QualiteUtilisateur.ELEVE,
    resources: {
      OUVRAGE: { actions: ["READ"] },
      EXEMPLAIRE: { actions: ["READ"] },
      EMPRUNT: {
        actions: ["READ"],
        restrictions: { propreDonnees: true },
      },
      RESERVATION: {
        actions: ["CREATE", "READ"],
        restrictions: { propreDonnees: true },
      },
    },
    routesAutorisees: [
      "/eleve",
      "/eleve/mes-emprunts",
      "/eleve/mes-reservations",
    ],
  },

  // EMPLOYEUR - Usager professionnel
  {
    qualite: QualiteUtilisateur.EMPLOYEUR,
    resources: {
      OUVRAGE: { actions: ["READ"] },
      EXEMPLAIRE: { actions: ["READ"] },
      EMPRUNT: {
        actions: ["READ"],
        restrictions: { propreDonnees: true },
      },
      RESERVATION: {
        actions: ["CREATE", "READ"],
        restrictions: { propreDonnees: true },
      },
      SUGGESTION: { actions: ["CREATE"] },
    },
    routesAutorisees: [
      "/employeur",
      "/employeur/mes-emprunts",
      "/employeur/mes-reservations",
    ],
  },

  // EXTERNE - Usager occasionnel
  {
    qualite: QualiteUtilisateur.EXTERNE,
    resources: {
      OUVRAGE: { actions: ["READ"] },
      EXEMPLAIRE: { actions: ["READ"] },
      EMPRUNT: {
        actions: ["READ"],
        restrictions: { propreDonnees: true },
      },
      RESERVATION: {
        actions: ["CREATE", "READ"],
        restrictions: { propreDonnees: true },
      },
    },
    routesAutorisees: [
      "/externe",
      "/externe/mes-emprunts",
      "/externe/mes-reservations",
    ],
  },
];

// =======================
// FONCTIONS DE VÉRIFICATION
// =======================

export function peutAccederRoute(
  qualite: QualiteUtilisateur,
  pathname: string
): boolean {
  const permission = PERMISSIONS_PAR_QUALITE.find((p) => p.qualite === qualite);
  if (!permission) return false;

  // Routes communes à tous les utilisateurs authentifiés
  const routesCommunes = [
    "/",
    "/auth/connexion",
    "/auth/deconnexion",
    "/profil",
    "/mon-compte",
  ];

  if (routesCommunes.some((route) => pathname.startsWith(route))) {
    return true;
  }

  // Vérification des routes spécifiques à la qualité
  return permission.routesAutorisees.some((route) =>
    pathname.startsWith(route)
  );
}

export function peutEffectuerAction(
  utilisateur: UserContext,
  resource: ResourceType,
  action: ActionType,
  proprietaireDonnees?: string,
  departementCible?: string
): boolean {
  const permission = PERMISSIONS_PAR_QUALITE.find(
    (p) => p.qualite === utilisateur.qualite
  );

  if (!permission) return false;

  const resourceConfig = permission.resources[resource];

  if (!resourceConfig || !resourceConfig.actions.includes(action)) {
    return false;
  }

  // Vérification des restrictions
  const restrictions = resourceConfig.restrictions;

  if (restrictions) {
    // Restriction aux propres données
    if (restrictions.propreDonnees && proprietaireDonnees) {
      if (utilisateur.userId !== proprietaireDonnees) {
        return false;
      }
    }

    // Restriction par département
    if (restrictions.departement && departementCible) {
      if (utilisateur.departement !== departementCible) {
        return false;
      }
    }

    // Validation hiérarchique requise (à implémenter dans la logique métier)
    if (restrictions.validationRequise) {
      // Cette vérification se ferait au niveau du handler d'API
      // On retourne true pour l'instant, la validation se fera ailleurs
    }
  }

  return true;
}

export function getPermissionsPourQualite(
  qualite: QualiteUtilisateur
): Permission | undefined {
  return PERMISSIONS_PAR_QUALITE.find((p) => p.qualite === qualite);
}

// Fonctions spécifiques au métier bibliothèque
export function peutEmprunter(qualite: QualiteUtilisateur): boolean {
  return ["ETUDIANT", "ELEVE", "EMPLOYEUR", "EXTERNE", "AGENT_BCC"].includes(
    qualite
  );
}

export function peutReserver(qualite: QualiteUtilisateur): boolean {
  return ["ETUDIANT", "ELEVE", "EMPLOYEUR", "EXTERNE", "AGENT_BCC"].includes(
    qualite
  );
}

export function peutSuggesterAchat(qualite: QualiteUtilisateur): boolean {
  return [
    "ETUDIANT",
    "EMPLOYEUR",
    "AGENT_BCC",
    "BIBLIOTHECAIRE",
    "DIRECTEUR",
    "SUPER_ADMIN",
  ].includes(qualite);
}

export function peutValiderCommande(qualite: QualiteUtilisateur): boolean {
  return ["DIRECTEUR", "SUPER_ADMIN"].includes(qualite);
}

export function peutValiderPenalite(qualite: QualiteUtilisateur): boolean {
  return ["BIBLIOTHECAIRE", "DIRECTEUR", "SUPER_ADMIN"].includes(qualite);
}

// =======================
// UTILITAIRES
// =======================

export function getLibelleQualite(qualite: QualiteUtilisateur): string {
  const libelles: Record<QualiteUtilisateur, string> = {
    [QualiteUtilisateur.SUPER_ADMIN]: "Super Administrateur",
    [QualiteUtilisateur.DIRECTEUR]: "Directeur de la Bibliothèque",
    [QualiteUtilisateur.BIBLIOTHECAIRE]: "Bibliothécaire",
    [QualiteUtilisateur.AGENT_BCC]: "Agent BCC",
    [QualiteUtilisateur.ETUDIANT]: "Étudiant",
    [QualiteUtilisateur.ELEVE]: "Élève",
    [QualiteUtilisateur.EMPLOYEUR]: "Employeur",
    [QualiteUtilisateur.EXTERNE]: "Usager Externe",
  };
  return libelles[qualite];
}

export function getDescriptionQualite(qualite: QualiteUtilisateur): string {
  const descriptions: Record<QualiteUtilisateur, string> = {
    [QualiteUtilisateur.SUPER_ADMIN]:
      "Accès complet à tous les modules et configurations du système",
    [QualiteUtilisateur.DIRECTEUR]:
      "Gestion complète de la bibliothèque, validation des opérations importantes",
    [QualiteUtilisateur.BIBLIOTHECAIRE]:
      "Gestion quotidienne des prêts, retours, réservations et catalogage",
    [QualiteUtilisateur.AGENT_BCC]:
      "Personnel BCC avec accès aux services de prêt et consultation",
    [QualiteUtilisateur.ETUDIANT]:
      "Usager étudiant avec droits d'emprunt et réservation",
    [QualiteUtilisateur.ELEVE]: "Usager élève avec droits d'emprunt limités",
    [QualiteUtilisateur.EMPLOYEUR]:
      "Usager professionnel avec accès aux services documentaires",
    [QualiteUtilisateur.EXTERNE]:
      "Usager occasionnel avec accès à la consultation sur place",
  };
  return descriptions[qualite];
}

export function getToutesLesQualites(): QualiteUtilisateur[] {
  return Object.values(QualiteUtilisateur);
}

// Fonction pour vérifier si un utilisateur peut accéder à ses propres données
export function peutAccederSesDonnees(
  utilisateur: UserContext,
  cibleUserId: string
): boolean {
  // Un utilisateur peut toujours accéder à ses propres données
  if (utilisateur.userId === cibleUserId) {
    return true;
  }

  // Les administrateurs peuvent accéder aux données des autres
  return ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"].includes(
    utilisateur.qualite
  );
}

// Fonction pour obtenir le quota d'emprunts selon la qualité
export function getQuotaEmprunts(qualite: QualiteUtilisateur): number {
  const quotas: Record<QualiteUtilisateur, number> = {
    [QualiteUtilisateur.SUPER_ADMIN]: 10,
    [QualiteUtilisateur.DIRECTEUR]: 10,
    [QualiteUtilisateur.BIBLIOTHECAIRE]: 10,
    [QualiteUtilisateur.AGENT_BCC]: 8,
    [QualiteUtilisateur.ETUDIANT]: 5,
    [QualiteUtilisateur.ELEVE]: 3,
    [QualiteUtilisateur.EMPLOYEUR]: 5,
    [QualiteUtilisateur.EXTERNE]: 2,
  };
  return quotas[qualite] || 0;
}
