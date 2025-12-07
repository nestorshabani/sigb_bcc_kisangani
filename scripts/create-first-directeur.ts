// scripts/create-first-directeur.ts
//npm run create-directeur

import { PrismaClient, QualiteUtilisateur, Sexe } from "@prisma/client";
import bcrypt from "bcryptjs";
import inquirer from "inquirer";

const prisma = new PrismaClient();

interface DirecteurAnswers {
  nom: string;
  postNom: string;
  prenom: string;
  email: string;
  telephone?: string;
  sexe: Sexe;
  departement: string;
  matricule: string;
  motDePasse: string;
  confirmationMotDePasse: string;
  confirmation: boolean;
}

async function createFirstDirecteur() {
  console.log("🎯 CRÉATION DU PREMIER DIRECTEUR DE LA BIBLIOTHÈQUE");
  console.log("===================================================\n");

  try {
    const existingDirecteur = await prisma.utilisateur.findFirst({
      where: { qualite: QualiteUtilisateur.DIRECTEUR },
    });

    if (existingDirecteur) {
      console.log("⚠️  UN DIRECTEUR EXISTE DÉJÀ DANS LE SYSTÈME !");
      console.log(
        `👤 Nom : ${existingDirecteur.nom} ${existingDirecteur.postNom}`
      );
      console.log(`📧 Email : ${existingDirecteur.email}`);
      console.log(`🆔 ID : ${existingDirecteur.id}`);
      console.log("\nℹ️  Seul un Directeur peut exister dans le système.");
      return;
    }

    console.log("✅ Aucun Directeur trouvé. Procédons à la création...\n");

    const questions = [
      {
        type: "input",
        name: "nom",
        message: "👤 Nom :",
        validate: (input: string) =>
          input.length >= 2 || "Le nom doit contenir au moins 2 caractères",
      },
      {
        type: "input",
        name: "postNom",
        message: "👤 Post-nom :",
        validate: (input: string) =>
          input.length >= 2 ||
          "Le post-nom doit contenir au moins 2 caractères",
      },
      {
        type: "input",
        name: "prenom",
        message: "👤 Prénom :",
        validate: (input: string) =>
          input.length >= 2 || "Le prénom doit contenir au moins 2 caractères",
      },
      {
        type: "input",
        name: "email",
        message: "📧 Adresse email officielle BCC :",
        validate: (input: string) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) || "Adresse email invalide",
      },
      {
        type: "input",
        name: "telephone",
        message: "📞 Téléphone (optionnel) :",
      },
      {
        type: "list",
        name: "sexe",
        message: "⚤ Sexe :",
        choices: [Sexe.MASCULIN, Sexe.FEMININ],
        default: Sexe.MASCULIN,
      },
      {
        type: "input",
        name: "departement",
        message: "🏢 Département/Service :",
        default: "Direction de la Bibliothèque",
      },
      {
        type: "input",
        name: "matricule",
        message: "🔢 Matricule BCC :",
        validate: (input: string) =>
          input.length >= 3 ||
          "Le matricule doit contenir au moins 3 caractères",
      },
      {
        type: "password",
        name: "motDePasse",
        message: "🔑 Mot de passe (min. 12 caractères) :",
        mask: "*",
        validate: (input: string) => {
          if (input.length < 12)
            return "Le mot de passe doit contenir au moins 12 caractères";
          if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(input)) {
            return "Doit contenir majuscule, minuscule et chiffre";
          }
          return true;
        },
      },
      {
        type: "password",
        name: "confirmationMotDePasse",
        message: "✅ Confirmer le mot de passe :",
        mask: "*",
      },
      {
        type: "confirm",
        name: "confirmation",
        message: "⚠️  Confirmer la création du compte DIRECTEUR ?",
        default: false,
      },
    ];

    const answers = await inquirer.prompt<DirecteurAnswers>(questions);

    // Validation manuelle après collecte
    if (answers.motDePasse !== answers.confirmationMotDePasse) {
      console.log("❌ Les mots de passe ne correspondent pas.");
      return;
    }

    if (!answers.confirmation) {
      console.log("❌ Création annulée.");
      return;
    }

    console.log("\n⏳ Création du compte Directeur...");

    const existingUser = await prisma.utilisateur.findFirst({
      where: {
        OR: [
          { email: answers.email.toLowerCase().trim() },
          { matricule: answers.matricule.trim() },
        ],
      },
    });

    if (existingUser) {
      console.log("❌ ERREUR :");
      if (existingUser.email === answers.email.toLowerCase().trim()) {
        console.log("   • Cette adresse email est déjà utilisée");
      }
      if (existingUser.matricule === answers.matricule.trim()) {
        console.log("   • Ce matricule est déjà attribué");
      }
      return;
    }

    const hashedPassword = await bcrypt.hash(answers.motDePasse, 12);

    const directeur = await prisma.utilisateur.create({
      data: {
        email: answers.email.toLowerCase().trim(),
        motDePasseHash: hashedPassword,
        nom: answers.nom.trim(),
        postNom: answers.postNom.trim(),
        prenom: answers.prenom.trim(),
        telephone: answers.telephone?.trim() || null,
        sexe: answers.sexe,
        qualite: QualiteUtilisateur.DIRECTEUR,
        departement: answers.departement.trim(),
        matricule: answers.matricule.trim(),
        estActif: true,
        estVerifie: true,
        dateVerification: new Date(),
        dureeMaxEmprunt: 30,
        quotaEmprunts: 10,
        dateInscription: new Date(),
      },
    });

    await prisma.preferencesUsager.create({
      data: {
        utilisateurId: directeur.id,
        langue: "fr",
        notificationsEmail: true,
        notificationsSMS: false,
        centresInteret: [],
        theme: "clair",
      },
    });

    console.log("\n🎉 COMPTE DIRECTEUR CRÉÉ AVEC SUCCÈS !");
    console.log("======================================");
    console.log(
      `👤 Nom complet : ${directeur.prenom} ${directeur.nom} ${directeur.postNom}`
    );
    console.log(`📧 Email : ${directeur.email}`);
    console.log(`🏢 Département : ${directeur.departement}`);
    console.log(`🔢 Matricule : ${directeur.matricule}`);
    console.log(`👑 Qualité : Directeur de la Bibliothèque`);
    console.log(`🆔 ID : ${directeur.id}`);

    console.log("\n⚠️  INFORMATIONS DE SÉCURITÉ CRITIQUES :");
    console.log("   • Ce compte a un accès COMPLET au système");
    console.log(
      "   • Le Directeur peut créer les Bibliothécaires et Agents BCC"
    );
  } catch (error: unknown) {
    console.error("\n❌ ERREUR :");

    if (error && typeof error === "object" && "code" in error) {
      const prismaError = error as {
        code?: string;
        meta?: { target?: string[] };
      };

      if (prismaError.code === "P2002") {
        console.log("   • Violation de contrainte d'unicité");
        if (prismaError.meta?.target?.includes("email")) {
          console.log("   • Cette adresse email est déjà utilisée");
        }
        if (prismaError.meta?.target?.includes("matricule")) {
          console.log("   • Ce matricule est déjà attribué");
        }
      } else {
        console.log("   • Erreur Prisma :", prismaError.code);
      }
    } else if (error instanceof Error) {
      console.log("   • Erreur :", error.message);
    } else {
      console.log("   • Erreur inconnue");
    }
  } finally {
    await prisma.$disconnect();
  }
}

// Exécution
createFirstDirecteur().catch((error: Error) => {
  console.error("Erreur fatale :", error.message);
  process.exit(1);
});

export { createFirstDirecteur };
