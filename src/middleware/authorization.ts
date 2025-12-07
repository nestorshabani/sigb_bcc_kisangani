// src/middleware/authorization.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { QualiteUtilisateur } from "@prisma/client";

interface UserContext {
  userId: string;
  qualite: QualiteUtilisateur;
  departement?: string;
  email: string;
}

// Configuration des permissions par API route
const API_PERMISSIONS: Record<string, QualiteUtilisateur[]> = {
  // ======================= GESTION UTILISATEURS =======================
  "GET:/api/utilisateurs": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "POST:/api/utilisateurs": ["SUPER_ADMIN", "DIRECTEUR"],
  "PUT:/api/utilisateurs/[id]": ["SUPER_ADMIN", "DIRECTEUR"],
  "DELETE:/api/utilisateurs/[id]": ["SUPER_ADMIN"],

  // ======================= GESTION OUVRAGES =======================
  "GET:/api/ouvrages": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
    "AGENT_BCC",
    "ETUDIANT",
    "ELEVE",
    "EMPLOYEUR",
    "EXTERNE",
  ],
  "POST:/api/ouvrages": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "PUT:/api/ouvrages/[id]": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "DELETE:/api/ouvrages/[id]": ["SUPER_ADMIN", "DIRECTEUR"],

  // ======================= GESTION EXEMPLAIRES =======================
  "GET:/api/exemplaires": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
    "AGENT_BCC",
  ],
  "POST:/api/exemplaires": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "PUT:/api/exemplaires/[id]": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "DELETE:/api/exemplaires/[id]": ["SUPER_ADMIN", "DIRECTEUR"],

  // ======================= GESTION EMPRUNTS =======================
  "GET:/api/prets": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE", "AGENT_BCC"],
  "POST:/api/prets": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
    "AGENT_BCC",
  ],
  "PUT:/api/prets/[id]": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "DELETE:/api/prets/[id]": ["SUPER_ADMIN", "DIRECTEUR"],

  // ======================= GESTION RÉSERVATIONS =======================
  "GET:/api/reservations": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
    "AGENT_BCC",
  ],
  "POST:/api/reservations": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
    "AGENT_BCC",
    "ETUDIANT",
    "ELEVE",
    "EMPLOYEUR",
    "EXTERNE",
  ],
  "PUT:/api/reservations/[id]": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "DELETE:/api/reservations/[id]": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
  ],

  // ======================= GESTION COMMANDES =======================
  "GET:/api/commandes": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "POST:/api/commandes": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "PUT:/api/commandes/[id]": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "DELETE:/api/commandes/[id]": ["SUPER_ADMIN", "DIRECTEUR"],

  // ======================= GESTION PÉNALITÉS =======================
  "GET:/api/penalites": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "POST:/api/penalites": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "PUT:/api/penalites/[id]": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "DELETE:/api/penalites/[id]": ["SUPER_ADMIN", "DIRECTEUR"],

  // ======================= GESTION SUGGESTIONS =======================
  "GET:/api/suggestions-achat": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],
  "POST:/api/suggestions-achat": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
    "AGENT_BCC",
    "ETUDIANT",
    "ELEVE",
    "EMPLOYEUR",
    "EXTERNE",
  ],
  "PUT:/api/suggestions-achat/[id]": [
    "SUPER_ADMIN",
    "DIRECTEUR",
    "BIBLIOTHECAIRE",
  ],
  "DELETE:/api/suggestions-achat/[id]": ["SUPER_ADMIN", "DIRECTEUR"],

  // ======================= STATISTIQUES =======================
  "GET:/api/statistiques": ["SUPER_ADMIN", "DIRECTEUR", "BIBLIOTHECAIRE"],

  // ======================= AUDIT =======================
  "GET:/api/audit": ["SUPER_ADMIN"],
};

// Fonction utilitaire pour extraire le contexte utilisateur des headers
function getUserContextFromHeaders(request: NextRequest): UserContext | null {
  try {
    const userId = request.headers.get("X-User-ID");
    const qualite = request.headers.get("X-User-Qualite");
    const departement = request.headers.get("X-User-Departement") || undefined;
    const email = request.headers.get("X-User-Email");

    if (!userId || !qualite || !email) {
      return null;
    }

    // Vérifier que la qualité est valide
    if (
      !Object.values(QualiteUtilisateur).includes(qualite as QualiteUtilisateur)
    ) {
      return null;
    }

    return {
      userId,
      qualite: qualite as QualiteUtilisateur,
      departement,
      email,
    };
  } catch {
    return null;
  }
}

// Fonction pour trouver la configuration de permission pour une route
function findPermissionConfig(
  pathname: string,
  method: string
): QualiteUtilisateur[] | null {
  // Essayer la correspondance exacte avec méthode
  const exactKey = `${method}:${pathname}`;
  if (API_PERMISSIONS[exactKey]) {
    return API_PERMISSIONS[exactKey];
  }

  // Remplacer les IDs par [id] pour les routes dynamiques
  const pathWithParams = pathname.replace(/\/[^/]+$/, "/[id]");
  const paramKey = `${method}:${pathWithParams}`;
  if (API_PERMISSIONS[paramKey]) {
    return API_PERMISSIONS[paramKey];
  }

  // Chercher par préfixe
  for (const [key, permissions] of Object.entries(API_PERMISSIONS)) {
    const [keyMethod, keyPath] = key.split(":");

    if (keyMethod === method) {
      // Vérifier si c'est une route avec paramètre
      if (keyPath.endsWith("/[id]")) {
        const basePath = keyPath.replace("/[id]", "");
        if (pathname.startsWith(basePath + "/") && pathname !== basePath) {
          return permissions;
        }
      }
      // Vérifier la correspondance exacte
      else if (keyPath === pathname) {
        return permissions;
      }
    }
  }

  return null;
}

// Fonction principale d'autorisation
export async function authorizeApiRequest(
  request: NextRequest
): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // Routes API publiques (pas besoin d'autorisation)
  const publicRoutes = [
    "/api/auth/connexion",
    "/api/auth/deconnexion",
    "/api/auth/me",
    "/api/health",
  ];

  if (publicRoutes.includes(pathname)) {
    return null;
  }

  // Obtenir le contexte utilisateur
  const userContext = getUserContextFromHeaders(request);

  if (!userContext) {
    return NextResponse.json(
      {
        success: false,
        error: "Authentification requise",
      },
      { status: 401 }
    );
  }

  // SUPER_ADMIN a accès à tout
  if (userContext.qualite === "SUPER_ADMIN") {
    return null;
  }

  // Trouver les permissions pour cette route
  const allowedQualites = findPermissionConfig(pathname, method);

  if (!allowedQualites) {
    // Si pas de configuration spécifique, autoriser par défaut (sécurité restrictive)
    return NextResponse.json(
      {
        success: false,
        error: "Route non autorisée",
      },
      { status: 403 }
    );
  }

  // Vérifier si l'utilisateur a la qualité requise
  if (!allowedQualites.includes(userContext.qualite)) {
    return NextResponse.json(
      {
        success: false,
        error: `Accès non autorisé. Qualité requise: ${allowedQualites.join(
          ", "
        )}`,
      },
      { status: 403 }
    );
  }

  // Vérifications supplémentaires selon la qualité
  switch (userContext.qualite) {
    case "DIRECTEUR":
    case "BIBLIOTHECAIRE":
      // Accès complet
      return null;

    case "AGENT_BCC":
      // Vérifier les accès spécifiques aux départements si nécessaire
      // Pour l'instant, accès complet
      return null;

    case "ETUDIANT":
    case "ELEVE":
    case "EMPLOYEUR":
    case "EXTERNE":
      // Pour les usagers, vérifier l'accès à leurs propres données
      if (pathname.includes("/mes-")) {
        // Vérifier que l'usager accède à ses propres données
        // Cette logique serait implémentée dans le handler spécifique
        return null;
      }
      break;
  }

  return null;
}

// Fonction utilitaire pour vérifier les permissions dans les composants serveur
export function checkPermission(
  qualite: QualiteUtilisateur,
  action: "CREATE" | "READ" | "UPDATE" | "DELETE",
  _resource:
    | "UTILISATEUR"
    | "OUVRAGE"
    | "EXEMPLAIRE"
    | "EMPRUNT"
    | "RESERVATION"
    | "COMMANDE"
    | "PENALITE"
    | "SUGGESTION"
): boolean {
  const permissionMatrix: Record<QualiteUtilisateur, string[]> = {
    SUPER_ADMIN: ["CREATE", "READ", "UPDATE", "DELETE"],
    DIRECTEUR: ["CREATE", "READ", "UPDATE", "DELETE"],
    BIBLIOTHECAIRE: ["CREATE", "READ", "UPDATE"],
    AGENT_BCC: ["CREATE", "READ", "UPDATE"],
    ETUDIANT: ["READ"],
    ELEVE: ["READ"],
    EMPLOYEUR: ["READ"],
    EXTERNE: ["READ"],
  };

  const allowedActions = permissionMatrix[qualite] || [];
  return allowedActions.includes(action);
}

// Fonction pour vérifier l'accès à une ressource spécifique
export async function checkResourceAccess(
  userContext: UserContext,
  _resourceType: "UTILISATEUR" | "EMPRUNT" | "RESERVATION",
  _resourceId: string
): Promise<{ authorized: boolean; error?: string }> {
  // Pour l'instant, logique simplifiée
  // Dans une version complète, on irait chercher la ressource en base
  // et vérifier les permissions spécifiques

  if (userContext.qualite === "SUPER_ADMIN") {
    return { authorized: true };
  }

  // Les usagers ne peuvent accéder qu'à leurs propres ressources
  if (
    ["ETUDIANT", "ELEVE", "EMPLOYEUR", "EXTERNE"].includes(userContext.qualite)
  ) {
    // Cette vérification se ferait en comparant resourceId avec userContext.userId
    // Pour l'instant, on retourne true (à implémenter plus tard)
    return { authorized: true };
  }

  return { authorized: true };
}
