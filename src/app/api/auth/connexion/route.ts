//src/app/api/auth/connexion/page.tsx
import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // VALIDATION DES DONNÉES
    if (!body.email?.trim() || !body.motDePasse) {
      return NextResponse.json(
        {
          success: false,
          error: "L'email et le mot de passe sont requis",
        },
        { status: 400 }
      );
    }

    const email = body.email.trim().toLowerCase();

    // VÉRIFICATION DES CREDENTIALS (utilise votre AuthService)
    const result = await AuthService.verifyCredentials({
      email,
      motDePasse: body.motDePasse,
    });

    // JOURNALISATION DANS VOTRE SCHÉMA LogAudit
    await prisma.logAudit.create({
      data: {
        action: "TENTATIVE_CONNEXION",
        tableConcernee: "utilisateurs",
        enregistrementId: result.user?.id || null,
        utilisateurId: result.user?.id || "system",
        adresseIP: request.headers.get("x-forwarded-for") || "unknown",
        anciennesValeures: {},
        nouvellesValeures: {
          emailTentative: email,
          reussie: result.success,
          erreur: result.error || null,
        },
      },
    });

    if (result.success && result.user && result.token) {
      // COOKIE HTTP-ONLY (cohérent avec votre middleware)
      const cookieStore = await cookies();
      cookieStore.set("auth-token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict", // Plus strict que 'lax'
        maxAge: 60 * 60 * 8, // 8 heures comme votre config
        path: "/",
      });

      // RÉCUPÉRATION DONNÉES COMPLÈTES (aligné sur votre schéma)
      const userWithDetails = await prisma.utilisateur.findUnique({
        where: { id: result.user.id },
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
          dureeMaxEmprunt: true,
          quotaEmprunts: true,
          dateInscription: true,
          dateDerniereConnexion: true,
        },
      });

      if (!userWithDetails) {
        throw new Error("Utilisateur non trouvé après authentification");
      }

      if (!userWithDetails.estActif) {
        await prisma.logAudit.create({
          data: {
            action: "CONNEXION_COMPTE_INACTIF",
            tableConcernee: "utilisateurs",
            enregistrementId: userWithDetails.id,
            utilisateurId: userWithDetails.id,
            adresseIP: request.headers.get("x-forwarded-for") || "unknown",
            anciennesValeures: {},
            nouvellesValeures: {
              email: userWithDetails.email,
              raison: "Compte désactivé",
            },
          },
        });

        return NextResponse.json(
          {
            success: false,
            error:
              "Votre compte a été désactivé. Veuillez contacter l'administrateur.",
          },
          { status: 403 }
        );
      }

      if (!userWithDetails.estVerifie) {
        await prisma.logAudit.create({
          data: {
            action: "CONNEXION_COMPTE_NON_VERIFIE",
            tableConcernee: "utilisateurs",
            enregistrementId: userWithDetails.id,
            utilisateurId: userWithDetails.id,
            adresseIP: request.headers.get("x-forwarded-for") || "unknown",
            anciennesValeures: {},
            nouvellesValeures: {
              email: userWithDetails.email,
            },
          },
        });

        return NextResponse.json(
          {
            success: false,
            error: "Compte non vérifié. Veuillez vérifier votre email.",
          },
          { status: 403 }
        );
      }

      // MISE À JOUR DERNIÈRE CONNEXION
      await prisma.utilisateur.update({
        where: { id: userWithDetails.id },
        data: { dateDerniereConnexion: new Date() },
      });

      // JOURNALISATION SUCCÈS
      await prisma.logAudit.create({
        data: {
          action: "CONNEXION_REUSSIE",
          tableConcernee: "utilisateurs",
          enregistrementId: userWithDetails.id,
          utilisateurId: userWithDetails.id,
          adresseIP: request.headers.get("x-forwarded-for") || "unknown",
          anciennesValeures: {},
          nouvellesValeures: {
            dateConnexion: new Date().toISOString(),
          },
        },
      });

      // RÉPONSE (alignée sur votre interface User)
      const response = NextResponse.json({
        success: true,
        user: {
          id: userWithDetails.id,
          email: userWithDetails.email,
          nom: userWithDetails.nom,
          postNom: userWithDetails.postNom,
          prenom: userWithDetails.prenom,
          telephone: userWithDetails.telephone,
          qualite: userWithDetails.qualite,
          departement: userWithDetails.departement,
          matricule: userWithDetails.matricule,
          estActif: userWithDetails.estActif,
          estVerifie: userWithDetails.estVerifie,
          dureeMaxEmprunt: userWithDetails.dureeMaxEmprunt,
          quotaEmprunts: userWithDetails.quotaEmprunts,
          dateInscription: userWithDetails.dateInscription,
          dateDerniereConnexion: userWithDetails.dateDerniereConnexion,
        },
        token: result.token,
        message: "Authentification réussie",
      });

      // Header optionnel pour debug (retirer en production)
      if (process.env.NODE_ENV === "development") {
        response.headers.set(
          "X-Auth-Token-Debug",
          result.token.substring(0, 20) + "..."
        );
      }

      return response;
    } else {
      // JOURNALISATION ÉCHEC
      await prisma.logAudit.create({
        data: {
          action: "CONNEXION_ECHOUEE",
          tableConcernee: "utilisateurs",
          enregistrementId: null,
          utilisateurId: "system",
          adresseIP: request.headers.get("x-forwarded-for") || "unknown",
          anciennesValeures: {},
          nouvellesValeures: {
            emailTentative: email,
            erreur: result.error || "Identifiants invalides",
          },
        },
      });

      return NextResponse.json(
        {
          success: false,
          error: result.error || "Identifiants invalides",
          remainingAttempts: result.remainingAttempts,
        },
        { status: 401 }
      );
    }
  } catch (error: unknown) {
    console.error("Erreur API connexion:", error);

    try {
      await prisma.logAudit.create({
        data: {
          action: "ERREUR_SERVEUR_CONNEXION",
          tableConcernee: "system",
          enregistrementId: null,
          utilisateurId: "system",
          adresseIP: request.headers.get("x-forwarded-for") || "unknown",
          anciennesValeures: {},
          nouvellesValeures: {
            erreur: error instanceof Error ? error.message : "Erreur inconnue",
            timestamp: new Date().toISOString(),
          },
        },
      });
    } catch (auditError) {
      console.error("Erreur journalisation:", auditError);
    }

    return NextResponse.json(
      {
        success: false,
        error: "Erreur interne du serveur",
      },
      { status: 500 }
    );
  }
}

// MÉTHODES NON AUTORISÉES (cohérent avec vos conventions)
export async function GET() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "POST" } }
  );
}

export async function PUT() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "POST" } }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "POST" } }
  );
}

export async function PATCH() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "POST" } }
  );
}
