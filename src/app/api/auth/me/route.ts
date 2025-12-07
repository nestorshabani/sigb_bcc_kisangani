// src/app/api/auth/me/route.ts
import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma"; // À ajuster selon votre fichier
import { hash } from "bcryptjs";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    // Récupérer le token depuis les headers
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentification requise",
        },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    // Utiliser votre AuthService.verifyToken
    const user = await AuthService.verifyToken(token);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Token invalide ou expiré",
        },
        { status: 401 }
      );
    }

    // Récupérer les données COMPLÈTES selon VOTRE schéma
    const userComplet = await prisma.utilisateur.findUnique({
      where: { id: user.id },
      select: {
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
      },
    });

    if (!userComplet) {
      return NextResponse.json(
        {
          success: false,
          error: "Utilisateur non trouvé",
        },
        { status: 404 }
      );
    }

    // Retourner l'utilisateur avec VOS données
    return NextResponse.json({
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
        matricule: userComplet.matricule,
        qualite: userComplet.qualite,
        departement: userComplet.departement,
        dateInscription: userComplet.dateInscription,
        estActif: userComplet.estActif,
        estVerifie: userComplet.estVerifie,
        dateVerification: userComplet.dateVerification,
        dateDerniereConnexion: userComplet.dateDerniereConnexion,
        dureeMaxEmprunt: userComplet.dureeMaxEmprunt,
        quotaEmprunts: userComplet.quotaEmprunts,
        preferences: userComplet.preferences,
      },
    });
  } catch (error) {
    console.error("❌ API /me - Erreur:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erreur serveur",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    // Récupérer le token
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Authentification requise" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const user = await AuthService.verifyToken(token);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Token invalide" },
        { status: 401 }
      );
    }

    // Récupérer les données de la requête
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

    // Préparer les données de mise à jour utilisateur
    const updateData: Partial<Prisma.UtilisateurUpdateInput> = {};

    if (nom) updateData.nom = nom;
    if (postNom) updateData.postNom = postNom;
    if (prenom !== undefined) updateData.prenom = prenom;
    if (telephone !== undefined) updateData.telephone = telephone;
    if (adresse !== undefined) updateData.adresse = adresse;
    if (motDePasse) updateData.motDePasseHash = await hash(motDePasse, 12);

    // Vérifier qu'il y a des données à mettre à jour
    if (Object.keys(updateData).length === 0 && !preferences) {
      return NextResponse.json(
        { success: false, error: "Aucune donnée à mettre à jour" },
        { status: 400 }
      );
    }

    // Mettre à jour l'utilisateur (transaction pour preferences)
    const result = await prisma.$transaction(async (tx) => {
      // Mettre à jour utilisateur si nécessaire
      let updatedUser = user;
      if (Object.keys(updateData).length > 0) {
        updatedUser = await tx.utilisateur.update({
          where: { id: user.id },
          data: updateData,
          select: {
            id: true,
            email: true,
            nom: true,
            postNom: true,
            prenom: true,
            telephone: true,
            adresse: true,
            qualite: true,
            departement: true,
            dateInscription: true,
            estActif: true,
            estVerifie: true,
            dureeMaxEmprunt: true,
            quotaEmprunts: true,
          },
        });
      }

      // Mettre à jour preferences si nécessaire
      if (preferences) {
        await tx.preferencesUsager.upsert({
          where: { utilisateurId: user.id },
          update: preferences,
          create: {
            utilisateurId: user.id,
            ...preferences,
          },
        });
      }

      return updatedUser;
    });

    return NextResponse.json({
      success: true,
      user: result,
      message: "Profil mis à jour avec succès",
    });
  } catch (error) {
    console.error("❌ API /me PUT - Erreur:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la mise à jour du profil" },
      { status: 500 }
    );
  }
}

// Méthodes non autorisées
export async function POST() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "GET, PUT" } }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "GET, PUT" } }
  );
}

export async function PATCH() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée" },
    { status: 405, headers: { Allow: "GET, PUT" } }
  );
}
