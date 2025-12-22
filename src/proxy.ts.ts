//src/proxy.ts.ts

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify, JWTPayload } from "jose";
import { QualiteUtilisateur } from "@prisma/client";
import { peutAccederRoute } from "./lib/permissions";

const JWT_SECRET = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET manquant ou trop court. Configurez-le dans .env"
    );
  }
  return new TextEncoder().encode(secret);
};

// Structure de la charge utile du JWT
interface TokenPayload extends JWTPayload {
  id: string; // IMPORTANT: 'id' pas 'userId'
  email: string;
  nom: string;
  postNom: string;
  prenom?: string;
  qualite: QualiteUtilisateur;
  departement?: string;
  matricule?: string;
  dureeMaxEmprunt: number;
  quotaEmprunts: number;
  [key: string]: unknown; // Signature d'index
}

async function verifyToken(
  token: string
): Promise<{ isValid: boolean; payload?: TokenPayload; error?: string }> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET());
    const now = Math.floor(Date.now() / 1000);

    if (payload.exp && payload.exp < now) {
      return { isValid: false, error: "Token expiré" };
    }

    // Validation des claims
    if (
      payload.iss !== "sgb-bcc-kisangani" ||
      payload.aud !== "application-bibliotheque"
    ) {
      return { isValid: false, error: "Token invalide" };
    }

    const potentialPayload = payload as unknown;

    if (
      typeof potentialPayload === "object" &&
      potentialPayload !== null &&
      "id" in potentialPayload && // 'id' pas 'userId'
      "email" in potentialPayload &&
      "nom" in potentialPayload &&
      "qualite" in potentialPayload &&
      "dureeMaxEmprunt" in potentialPayload &&
      "quotaEmprunts" in potentialPayload
    ) {
      const jwtPayload = potentialPayload as TokenPayload;

      // Validation qualité
      const validQualites = Object.values(QualiteUtilisateur);
      if (!validQualites.includes(jwtPayload.qualite)) {
        return { isValid: false, error: "Qualité utilisateur invalide" };
      }

      return { isValid: true, payload: jwtPayload };
    }

    return { isValid: false, error: "Structure de token invalide" };
  } catch (error) {
    console.error("Erreur vérification token:", error);
    return { isValid: false, error: "Token corrompu ou invalide" };
  }
}

function redirectToConnexion(
  request: NextRequest,
  originalPath: string,
  errorType?: string
): NextResponse {
  const connexionUrl = new URL("/auth/connexion", request.url);

  if (originalPath !== "/") {
    connexionUrl.searchParams.set("redirect", originalPath);
  }

  if (errorType) {
    connexionUrl.searchParams.set("error", errorType);
  }

  const response = NextResponse.redirect(connexionUrl);
  response.cookies.delete("auth-token");
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  response.headers.set("X-Auth-Status", "redirected");

  return response;
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Fichiers statiques et internes
  const isInternalRequest =
    pathname.includes("_next/") ||
    pathname.includes("favicon.ico") ||
    pathname.endsWith(".ico") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".css") ||
    pathname.endsWith(".js") ||
    request.headers.get("x-middleware-preflight");

  if (isInternalRequest) {
    return NextResponse.next();
  }

  const response = NextResponse.next();

  // Sécurité des en-têtes
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Routes publiques
  const publicRoutes = [
    "/",
    "/auth/connexion",
    "/auth/inscription",
    "/mot-de-passe-oublie",
    "/reinitialiser-mot-de-passe",
    "/non-autorise",
  ];

  const publicApiRoutes = ["/api/auth/", "/api/health"];

  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isPublicApiRoute = publicApiRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isApiRoute = pathname.startsWith("/api");

  // Routes publiques non protégées
  if (isPublicRoute || isPublicApiRoute) {
    return response;
  }

  // ============== AUTHENTIFICATION ==============

  let token = request.cookies.get("auth-token")?.value;

  // Vérification header Authorization pour les API
  if (!token && isApiRoute) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    if (isApiRoute) {
      return NextResponse.json(
        { success: false, error: "Authentification requise" },
        { status: 401 }
      );
    }
    return redirectToConnexion(request, pathname, "auth-required");
  }

  const { isValid, payload, error } = await verifyToken(token);

  if (!isValid || !payload) {
    if (isApiRoute) {
      return NextResponse.json(
        { success: false, error: error || "Token invalide ou expiré" },
        { status: 401 }
      );
    }
    return redirectToConnexion(request, pathname, "session-expired");
  }

  // ============== AUTORISATION UI ==============

  if (!isApiRoute) {
    if (!peutAccederRoute(payload.qualite, pathname)) {
      if (pathname === "/") {
        // Redirection vers le dashboard approprié
        let dashboardUrl = "/";
        switch (payload.qualite) {
          case QualiteUtilisateur.SUPER_ADMIN:
            dashboardUrl = "/";
            break;
          case QualiteUtilisateur.DIRECTEUR:
            dashboardUrl = "/directeur"; 
            break;
          case QualiteUtilisateur.BIBLIOTHECAIRE:
            dashboardUrl = "/bibliothecaire";
            break;
          case QualiteUtilisateur.AGENT_BCC:
            dashboardUrl = "/agent-bcc";
            break;
          case QualiteUtilisateur.ETUDIANT:
            dashboardUrl = "/etudiant";
            break;
          case QualiteUtilisateur.ELEVE:
            dashboardUrl = "/eleve";
            break;
          case QualiteUtilisateur.EMPLOYEUR:
            dashboardUrl = "/employeur";
            break;
          case QualiteUtilisateur.EXTERNE:
            dashboardUrl = "/externe";
            break;
        }
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
      }

      // Accès non autorisé
      return NextResponse.redirect(new URL("/non-autorise", request.url));
    }
  }

  // ============== HEADERS UTILISATEUR ==============

  response.headers.set("X-User-ID", payload.id); // 'id' pas 'userId'
  response.headers.set("X-User-Qualite", payload.qualite);
  response.headers.set("X-User-Email", payload.email);
  response.headers.set("X-User-Nom", `${payload.nom} ${payload.postNom}`);
  response.headers.set(
    "X-User-DureeMaxEmprunt",
    payload.dureeMaxEmprunt.toString()
  );
  response.headers.set(
    "X-User-QuotaEmprunts",
    payload.quotaEmprunts.toString()
  );

  if (payload.departement) {
    response.headers.set("X-User-Departement", payload.departement);
  }
  if (payload.matricule) {
    response.headers.set("X-User-Matricule", payload.matricule);
  }

  // ============== REDIRECTION SI DÉJÀ CONNECTÉ ==============

  if (pathname === "/" || pathname.startsWith("/auth/")) {
    let dashboardUrl = "/";
    switch (payload.qualite) {
      case QualiteUtilisateur.SUPER_ADMIN:
        dashboardUrl = "/";
        break;
      case QualiteUtilisateur.DIRECTEUR:
        dashboardUrl = "/directeur"; 
        break;
      case QualiteUtilisateur.BIBLIOTHECAIRE:
        dashboardUrl = "/bibliothecaire";
        break;
      case QualiteUtilisateur.AGENT_BCC:
        dashboardUrl = "/agent-bcc";
        break;
      case QualiteUtilisateur.ETUDIANT:
        dashboardUrl = "/etudiant";
        break;
      case QualiteUtilisateur.ELEVE:
        dashboardUrl = "/eleve";
        break;
      case QualiteUtilisateur.EMPLOYEUR:
        dashboardUrl = "/employeur";
        break;
      case QualiteUtilisateur.EXTERNE:
        dashboardUrl = "/externe";
        break;
    }

    const redirectPath = request.nextUrl.searchParams.get("redirect");
    const finalRedirect = redirectPath || dashboardUrl;

    if (pathname !== finalRedirect) {
      return NextResponse.redirect(new URL(finalRedirect, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public/).*)"],
};
