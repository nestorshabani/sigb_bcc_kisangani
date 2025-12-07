// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { QualiteUtilisateur } from "@prisma/client";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "votre-super-secret-jwt-32-caracteres-minimum-pour-bcc-kisangani-2025"
);

interface JwtPayload {
  userId: string;
  email: string;
  nom: string;
  postNom: string;
  prenom?: string;
  qualite: QualiteUtilisateur;
  departement?: string;
  matricule?: string;
  exp?: number;
}

async function verifyToken(
  token: string
): Promise<{ isValid: boolean; payload?: JwtPayload; error?: string }> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return { isValid: false, error: "Token expiré" };
    }
    const potentialPayload = payload as unknown;
    if (
      typeof potentialPayload === "object" &&
      potentialPayload !== null &&
      "userId" in potentialPayload &&
      "email" in potentialPayload &&
      "nom" in potentialPayload &&
      "qualite" in potentialPayload
    ) {
      const jwtPayload = potentialPayload as JwtPayload;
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

function hasRouteAccess(
  qualite: QualiteUtilisateur,
  pathname: string
): boolean {
  const routePermissions: Record<QualiteUtilisateur, string[]> = {
    SUPER_ADMIN: ["/super-admin", "/api"],
    DIRECTEUR: ["/directeur", "/api"],
    BIBLIOTHECAIRE: ["/bibliothecaire", "/api"],
    AGENT_BCC: ["/agent-bcc", "/api"],
    ETUDIANT: ["/etudiant", "/api"],
    ELEVE: ["/eleve", "/api"],
    EMPLOYEUR: ["/employeur", "/api"],
    EXTERNE: ["/externe", "/api"],
  };
  const allowedPrefixes = routePermissions[qualite] || [];
  return allowedPrefixes.some((prefix) => pathname.startsWith(prefix));
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const isInternalRequest =
    pathname.includes("_next/") ||
    pathname.includes("favicon.ico") ||
    pathname.includes("public/") ||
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
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  const publicRoutes = [
    "/",
    "/auth/connexion",
    "/(auth)/inscription",
    "/mot-de-passe-oublie",
    "/reinitialiser-mot-de-passe",
    "/api/auth",
  ];
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isApiRoute = pathname.startsWith("/api");
  const isProtectedRoute =
    pathname.startsWith("/super-admin") ||
    pathname.startsWith("/directeur") ||
    pathname.startsWith("/bibliothecaire") ||
    pathname.startsWith("/agent-bcc") ||
    pathname.startsWith("/etudiant") ||
    pathname.startsWith("/eleve") ||
    pathname.startsWith("/employeur") ||
    pathname.startsWith("/externe") ||
    pathname.startsWith("/(dashboard)");
  const publicApiRoutes = ["/api/auth/", "/api/health"];
  const isPublicApiRoute = publicApiRoutes.some((route) =>
    pathname.startsWith(route)
  );
  if (
    (isProtectedRoute || (isApiRoute && !isPublicApiRoute)) &&
    !isPublicRoute
  ) {
    let token = request.cookies.get("auth-token")?.value;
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
    const { isValid, payload } = await verifyToken(token);
    if (!isValid || !payload) {
      if (isApiRoute) {
        return NextResponse.json(
          { success: false, error: "Token invalide ou expiré" },
          { status: 401 }
        );
      }
      return redirectToConnexion(request, pathname, "session-expired");
    }
    if (!hasRouteAccess(payload.qualite, pathname)) {
      console.log(
        `🚨 Accès refusé: ${payload.qualite} ne peut pas accéder à ${pathname}`
      );
      if (isApiRoute) {
        return NextResponse.json(
          { success: false, error: "Accès non autorisé à cette ressource" },
          { status: 403 }
        );
      }
      return NextResponse.redirect(new URL("/non-autorise", request.url));
    }
    response.headers.set("X-User-ID", payload.userId);
    response.headers.set("X-User-Qualite", payload.qualite);
    response.headers.set("X-User-Email", payload.email);
    response.headers.set("X-User-Nom", `${payload.nom} ${payload.postNom}`);
    if (payload.departement) {
      response.headers.set("X-User-Departement", payload.departement);
    }
    if (payload.matricule) {
      response.headers.set("X-User-Matricule", payload.matricule);
    }
  }
  if (pathname === "/") {
    const token = request.cookies.get("auth-token")?.value;
    if (token) {
      const { isValid, payload } = await verifyToken(token);
      if (isValid && payload) {
        let dashboardUrl = "/";
        switch (payload.qualite) {
          case "SUPER_ADMIN":
            dashboardUrl = "/super-admin";
            break;
          case "DIRECTEUR":
            dashboardUrl = "/directeur";
            break;
          case "BIBLIOTHECAIRE":
            dashboardUrl = "/bibliothecaire";
            break;
          case "AGENT_BCC":
            dashboardUrl = "/agent-bcc";
            break;
          case "ETUDIANT":
            dashboardUrl = "/etudiant";
            break;
          case "ELEVE":
            dashboardUrl = "/eleve";
            break;
          case "EMPLOYEUR":
            dashboardUrl = "/employeur";
            break;
          case "EXTERNE":
            dashboardUrl = "/externe";
            break;
        }
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
      }
    }
    return NextResponse.next();
  }
  if (pathname === "/auth/connexion" || pathname === "/(auth)/inscription") {
    const token = request.cookies.get("auth-token")?.value;
    if (token) {
      const { isValid, payload } = await verifyToken(token);
      if (isValid && payload) {
        let dashboardUrl = "/";
        switch (payload.qualite) {
          case "SUPER_ADMIN":
            dashboardUrl = "/super-admin";
            break;
          case "DIRECTEUR":
            dashboardUrl = "/directeur";
            break;
          case "BIBLIOTHECAIRE":
            dashboardUrl = "/bibliothecaire";
            break;
          case "AGENT_BCC":
            dashboardUrl = "/agent-bcc";
            break;
          case "ETUDIANT":
            dashboardUrl = "/etudiant";
            break;
          case "ELEVE":
            dashboardUrl = "/eleve";
            break;
          case "EMPLOYEUR":
            dashboardUrl = "/employeur";
            break;
          case "EXTERNE":
            dashboardUrl = "/externe";
            break;
        }
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
      }
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public/).*)"],
};
