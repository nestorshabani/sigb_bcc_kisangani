// src/app/api/auth/me/route.ts
import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

// ==================================================
// SÉLECTION DE BASE COHÉRENTE AVEC LE SCHÉMA
// ==================================================

const userSelectFields = {
  id: true,
  email: true,
  nom: true,
  postNom: true,
  prenom: true,
  telephone: true,
  sexe: true,
  dateNaissance: true,
  adresse: true,
  matricule: true,
  qualite: true,
  departement: true,
  dateInscription: true,
  estActif: true,
  estVerifie: true,
  dateVerification: true,
  dateDerniereConnexion: true,
  dureeMaxEmprunt: true,
  quotaEmprunts: true,
  preferences: {
    select: {
      langue: true,
      notificationsEmail: true,
      notificationsSMS: true,
      centresInteret: true,
      theme: true,
    },
  },
};

// ==================================================
// GET - RÉCUPÉRATION UTILISATEUR COURANT
// ==================================================

export async function GET(request: NextRequest) {
  try {
    // Utilisation de AuthService (cohérent avec middleware)
    const user = await AuthService.getCurrentUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentification requise",
          code: "UNAUTHENTICATED",
        },
        { status: 401 }
      );
    }

    // Récupération des données complètes depuis la base
    const userComplet = await prisma.utilisateur.findUnique({
      where: { id: user.id },
      select: userSelectFields,
    });

    if (!userComplet) {
      return NextResponse.json(
        {
          success: false,
          error: "Utilisateur non trouvé",
          code: "USER_NOT_FOUND",
        },
        { status: 404 }
      );
    }

    // Construction réponse cohérente avec types/auth.ts
    const responseData = {
      success: true,
      user: {
        id: userComplet.id,
        email: userComplet.email,
        nom: userComplet.nom,
        postNom: userComplet.postNom,
        prenom: userComplet.prenom,
        telephone: userComplet.telephone,
        sexe: userComplet.sexe,
        dateNaissance: userComplet.dateNaissance,
        adresse: userComplet.adresse,
        qualite: userComplet.qualite,
        departement: userComplet.departement,
        matricule: userComplet.matricule,
        estActif: userComplet.estActif,
        estVerifie: userComplet.estVerifie,
        dateDerniereConnexion: userComplet.dateDerniereConnexion,
        dureeMaxEmprunt: userComplet.dureeMaxEmprunt,
        quotaEmprunts: userComplet.quotaEmprunts,
        dateInscription: userComplet.dateInscription,
      },
      preferences: userComplet.preferences || null,
      permissions: {
        peutEmprunter: [
          "ETUDIANT",
          "ELEVE",
          "EMPLOYEUR",
          "EXTERNE",
          "AGENT_BCC",
        ].includes(userComplet.qualite),
        peutReserver: [
          "ETUDIANT",
          "ELEVE",
          "EMPLOYEUR",
          "EXTERNE",
          "AGENT_BCC",
        ].includes(userComplet.qualite),
        peutSuggester: [
          "ETUDIANT",
          "EMPLOYEUR",
          "AGENT_BCC",
          "BIBLIOTHECAIRE",
          "DIRECTEUR",
          "SUPER_ADMIN",
        ].includes(userComplet.qualite),
        peutValider: ["BIBLIOTHECAIRE", "DIRECTEUR", "SUPER_ADMIN"].includes(
          userComplet.qualite
        ),
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(responseData, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("❌ API /me - Erreur:", error);

    // Journalisation erreur
    try {
      await prisma.logAudit.create({
        data: {
          action: "ERREUR_API_ME",
          tableConcernee: "system",
          adresseIP: "system",
          anciennesValeures: {},
          nouvellesValeures: {
            erreur: error instanceof Error ? error.message : "Erreur inconnue",
          },
        },
      });
    } catch (auditError) {
      console.error("Erreur journalisation:", auditError);
    }

    return NextResponse.json(
      {
        success: false,
        error: "Erreur serveur",
        code: "SERVER_ERROR",
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}

// ==================================================
// PUT - MISE À JOUR PROFIL (OPTIONNEL - CONSERVER SI BESOIN)
// ==================================================

export async function PUT(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentification requise",
          code: "UNAUTHENTICATED",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      nom,
      postNom,
      prenom,
      telephone,
      adresse,
      motDePasse,
      preferences,
    } = body;

    // Préparation données de mise à jour
    const updateData: Record<string, unknown> = {};

    if (nom && typeof nom === "string") updateData.nom = nom.trim();
    if (postNom && typeof postNom === "string")
      updateData.postNom = postNom.trim();
    if (prenom !== undefined) updateData.prenom = prenom?.trim() || null;
    if (telephone !== undefined)
      updateData.telephone = telephone?.trim() || null;
    if (adresse !== undefined) updateData.adresse = adresse?.trim() || null;

    if (
      motDePasse &&
      typeof motDePasse === "string" &&
      motDePasse.length >= 8
    ) {
      updateData.motDePasseHash = await AuthService.hashPassword(motDePasse);
    }

    // Validation: au moins un champ à mettre à jour
    if (Object.keys(updateData).length === 0 && !preferences) {
      return NextResponse.json(
        {
          success: false,
          error: "Aucune donnée à mettre à jour",
          code: "NO_DATA",
        },
        { status: 400 }
      );
    }

    // Transaction pour cohérence
    const updatedUser = await prisma.$transaction(async (tx) => {
      // Mise à jour utilisateur
      if (Object.keys(updateData).length > 0) {
        await tx.utilisateur.update({
          where: { id: user.id },
          data: updateData,
        });
      }

      // Mise à jour préférences
      if (preferences && typeof preferences === "object") {
        await tx.preferencesUsager.upsert({
          where: { utilisateurId: user.id },
          update: preferences,
          create: {
            utilisateurId: user.id,
            ...preferences,
          },
        });
      }

      // Récupération données mises à jour
      return await tx.utilisateur.findUnique({
        where: { id: user.id },
        select: userSelectFields,
      });
    });

    if (!updatedUser) {
      throw new Error("Utilisateur non trouvé après mise à jour");
    }

    // Journalisation
    await prisma.logAudit.create({
      data: {
        action: "MISE_A_JOUR_PROFIL",
        tableConcernee: "utilisateurs",
        enregistrementId: user.id,
        utilisateurId: user.id,
        adresseIP: request.headers.get("x-forwarded-for") || "unknown",
        anciennesValeures: {},
        nouvellesValeures: {
          champsModifies: Object.keys(updateData),
          avecPreferences: !!preferences,
        },
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        nom: updatedUser.nom,
        postNom: updatedUser.postNom,
        prenom: updatedUser.prenom,
        telephone: updatedUser.telephone,
        sexe: updatedUser.sexe,
        dateNaissance: updatedUser.dateNaissance,
        adresse: updatedUser.adresse,
        qualite: updatedUser.qualite,
        departement: updatedUser.departement,
        matricule: updatedUser.matricule,
        estActif: updatedUser.estActif,
        estVerifie: updatedUser.estVerifie,
        dateDerniereConnexion: updatedUser.dateDerniereConnexion,
        dureeMaxEmprunt: updatedUser.dureeMaxEmprunt,
        quotaEmprunts: updatedUser.quotaEmprunts,
        dateInscription: updatedUser.dateInscription,
      },
      preferences: updatedUser.preferences || null,
      message: "Profil mis à jour avec succès",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ API /me PUT - Erreur:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Erreur lors de la mise à jour",
        code: "UPDATE_ERROR",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// ==================================================
// MÉTHODES NON AUTORISÉES
// ==================================================

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée",
      code: "METHOD_NOT_ALLOWED",
      timestamp: new Date().toISOString(),
    },
    {
      status: 405,
      headers: { Allow: "GET, PUT" },
    }
  );
}

export async function DELETE() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée",
      code: "METHOD_NOT_ALLOWED",
      timestamp: new Date().toISOString(),
    },
    {
      status: 405,
      headers: { Allow: "GET, PUT" },
    }
  );
}

export async function PATCH() {
  return NextResponse.json(
    {
      success: false,
      error: "Méthode non autorisée",
      code: "METHOD_NOT_ALLOWED",
      timestamp: new Date().toISOString(),
    },
    {
      status: 405,
      headers: { Allow: "GET, PUT" },
    }
  );
}
