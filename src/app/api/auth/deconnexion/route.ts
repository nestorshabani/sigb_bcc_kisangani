// src/app/api/auth/deconnexion/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Récupérer l'utilisateur courant pour journalisation
    const user = await AuthService.getCurrentUserFromRequest(request);

    // Supprimer le cookie d'authentification
    const cookieStore = await cookies();
    cookieStore.delete("auth-token");

    // Nettoyage complet des cookies d'authentification
    const allCookies = cookieStore.getAll();
    allCookies.forEach((cookie) => {
      if (cookie.name.includes("auth") || cookie.name.includes("token")) {
        cookieStore.delete(cookie.name);
      }
    });

    // Journalisation de la déconnexion si utilisateur trouvé
    if (user) {
      try {
        // Audit via AuthService
        await AuthService.auditLogout(user.id);

        // Optionnel : Invalider les sessions en base
        await prisma.session.deleteMany({
          where: {
            utilisateurId: user.id,
            estActive: true,
          },
        });

        // Ajouter à l'historique des connexions
        await prisma.historiqueConnexion.create({
          data: {
            utilisateurId: user.id,
            dateConnexion: new Date(),
            adresseIP: request.headers.get("x-forwarded-for") || "unknown",
            reussie: false, // false pour déconnexion
            userAgent: request.headers.get("user-agent") || undefined,
          },
        });
      } catch (auditError) {
        console.error("Erreur journalisation déconnexion:", auditError);
        // Ne pas bloquer la déconnexion en cas d'erreur d'audit
      }
    }

    // Réponse standardisée SGB BCC
    return NextResponse.json(
      {
        success: true,
        message: "Déconnexion réussie",
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          // Headers de sécurité
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error("Erreur déconnexion SGB BCC:", error);

    // Journalisation erreur serveur
    try {
      await prisma.logAudit.create({
        data: {
          action: "ERREUR_DECONNEXION",
          tableConcernee: "system",
          utilisateurId: "system",
          adresseIP: "system",
          anciennesValeures: {},
          nouvellesValeures: {
            erreur: error instanceof Error ? error.message : "Erreur inconnue",
            timestamp: new Date().toISOString(),
          },
        },
      });
    } catch (auditError) {
      console.error("Erreur journalisation erreur déconnexion:", auditError);
    }

    // Réponse d'erreur standardisée
    return NextResponse.json(
      {
        success: false,
        error: "Erreur lors du processus de déconnexion",
        code: "LOGOUT_ERROR",
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  }
}

// Méthodes non autorisées (cohérent avec vos autres routes)
export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée. Utilisez POST.",
    },
    {
      status: 405,
      headers: { Allow: "POST" },
    }
  );
}

export async function PUT() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée. Utilisez POST.",
    },
    {
      status: 405,
      headers: { Allow: "POST" },
    }
  );
}

export async function DELETE() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée. Utilisez POST.",
    },
    {
      status: 405,
      headers: { Allow: "POST" },
    }
  );
}

export async function PATCH() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée. Utilisez POST.",
    },
    {
      status: 405,
      headers: { Allow: "POST" },
    }
  );
}
