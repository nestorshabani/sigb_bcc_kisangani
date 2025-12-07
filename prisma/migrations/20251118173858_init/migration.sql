-- CreateEnum
CREATE TYPE "QualiteUtilisateur" AS ENUM ('SUPER_ADMIN', 'DIRECTEUR', 'BIBLIOTHECAIRE', 'AGENT_BCC', 'ETUDIANT', 'ELEVE', 'EMPLOYEUR', 'EXTERNE');

-- CreateEnum
CREATE TYPE "Sexe" AS ENUM ('MASCULIN', 'FEMININ');

-- CreateEnum
CREATE TYPE "FormatLivre" AS ENUM ('POCHE', 'BROCHÉ', 'RELIÉ', 'NUMÉRIQUE', 'AUDIO');

-- CreateEnum
CREATE TYPE "TypeDocument" AS ENUM ('LIVRE', 'THÈSE', 'RAPPORT', 'ACTES_COLLOQUE', 'DOCUMENT_OFFICIEL', 'REVUE', 'JOURNAL', 'CARTE', 'MANUSCRIT');

-- CreateEnum
CREATE TYPE "EtatExemplaire" AS ENUM ('DISPONIBLE', 'EMPRUNTE', 'EN_RETARD', 'PERDU', 'EN_RESTAURATION', 'HORS_PRET', 'RETIRE');

-- CreateEnum
CREATE TYPE "EtatConservation" AS ENUM ('EXCELLENT', 'BON', 'MOYEN', 'MAUVAIS', 'HORS_SERVICE');

-- CreateEnum
CREATE TYPE "TypeIntervention" AS ENUM ('CONTROLE', 'RESTAURATION', 'NETTOYAGE', 'RELIURE', 'NUMERISATION');

-- CreateEnum
CREATE TYPE "StatutEmprunt" AS ENUM ('EN_COURS', 'RETOURNE', 'EN_RETARD', 'PERDU', 'ANNULE');

-- CreateEnum
CREATE TYPE "StatutReservation" AS ENUM ('ACTIVE', 'EXPIREE', 'ANNULEE', 'SATISFAITE', 'EN_ATTENTE');

-- CreateEnum
CREATE TYPE "TypePenalite" AS ENUM ('RETARD', 'PERTE', 'DEGRADATION', 'ADMINISTRATIF');

-- CreateEnum
CREATE TYPE "StatutPenalite" AS ENUM ('EN_ATTENTE', 'PAYEE', 'REMISE', 'ANNULEE', 'EN_RETARD');

-- CreateEnum
CREATE TYPE "ModePaiement" AS ENUM ('ESPECES', 'CHEQUE', 'VIREMENT', 'MOBILE_MONEY', 'CARTE');

-- CreateEnum
CREATE TYPE "StatutSuggestion" AS ENUM ('EN_ATTENTE', 'APPROUVEE', 'REJETEE', 'COMMANDEE', 'RECEPTIONNEE');

-- CreateEnum
CREATE TYPE "UrgenceAchat" AS ENUM ('FAIBLE', 'NORMAL', 'ELEVE', 'URGENT');

-- CreateEnum
CREATE TYPE "StatutCommande" AS ENUM ('EN_ATTENTE', 'VALIDEE', 'COMMANDEE', 'RECEPTIONNEE', 'ANNULEE', 'PARTIELLE');

-- CreateEnum
CREATE TYPE "StatutLigneCommande" AS ENUM ('COMMANDEE', 'RECEPTIONNEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "FrequencePeriodique" AS ENUM ('QUOTIDIEN', 'HEBDOMADAIRE', 'MENSUEL', 'BIMESTRIEL', 'TRIMESTRIEL', 'SEMESTRIEL', 'ANNUEL');

-- CreateEnum
CREATE TYPE "StatutAbonnement" AS ENUM ('ACTIF', 'EXPIRE', 'RESILIE', 'EN_COURS');

-- CreateEnum
CREATE TYPE "StatutNumero" AS ENUM ('ATTENDU', 'RECU', 'EN_RETARD', 'MANQUANT', 'RECLAME');

-- CreateEnum
CREATE TYPE "TypeStatistique" AS ENUM ('EMPRUNTS_JOUR', 'RETOURS_JOUR', 'NOUVEAUX_USAGERS', 'CONSULTATIONS_SUR_PLACE', 'PENALITES_ACTIVES', 'TAUX_ROTATION', 'DISPONIBILITE_EXEMPLAIRES', 'RESERVATIONS_ACTIVES');

-- CreateTable
CREATE TABLE "utilisateurs" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "motDePasseHash" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "postNom" TEXT NOT NULL,
    "prenom" TEXT,
    "sexe" "Sexe" NOT NULL,
    "dateNaissance" TIMESTAMP(3),
    "telephone" TEXT,
    "adresse" TEXT,
    "matricule" TEXT,
    "qualite" "QualiteUtilisateur" NOT NULL,
    "departement" TEXT,
    "dateInscription" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estActif" BOOLEAN NOT NULL DEFAULT true,
    "estVerifie" BOOLEAN NOT NULL DEFAULT false,
    "dateVerification" TIMESTAMP(3),
    "codeVerification" TEXT,
    "dateDerniereConnexion" TIMESTAMP(3),
    "nombreTentativesEchec" INTEGER NOT NULL DEFAULT 0,
    "derniereTentativeEchec" TIMESTAMP(3),
    "mfaSecret" TEXT,
    "quotaEmprunts" INTEGER NOT NULL DEFAULT 5,
    "dureeMaxEmprunt" INTEGER NOT NULL DEFAULT 14,

    CONSTRAINT "utilisateurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "jeton" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateExpiration" TIMESTAMP(3) NOT NULL,
    "adresseIP" TEXT,
    "userAgent" TEXT,
    "estActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historique_connexions" (
    "id" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,
    "dateConnexion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adresseIP" TEXT,
    "reussie" BOOLEAN NOT NULL DEFAULT true,
    "userAgent" TEXT,

    CONSTRAINT "historique_connexions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preferences_usagers" (
    "id" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,
    "langue" TEXT NOT NULL DEFAULT 'fr',
    "notificationsEmail" BOOLEAN NOT NULL DEFAULT true,
    "notificationsSMS" BOOLEAN NOT NULL DEFAULT false,
    "centresInteret" TEXT[],
    "theme" TEXT NOT NULL DEFAULT 'clair',

    CONSTRAINT "preferences_usagers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repertoires" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "code" TEXT NOT NULL,
    "parentId" TEXT,
    "chemin" TEXT NOT NULL,
    "niveau" INTEGER NOT NULL,
    "estVisible" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "repertoires_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "code" TEXT NOT NULL,
    "repertoireId" TEXT NOT NULL,
    "estSpecialisee" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ouvrages" (
    "id" TEXT NOT NULL,
    "isbn" TEXT,
    "titre" TEXT NOT NULL,
    "titreOriginal" TEXT,
    "auteur" TEXT NOT NULL,
    "collaborateurs" TEXT[],
    "editeur" TEXT NOT NULL,
    "lieuPublication" TEXT,
    "anneePublication" INTEGER NOT NULL,
    "edition" TEXT,
    "langue" TEXT NOT NULL DEFAULT 'français',
    "langueOriginale" TEXT,
    "description" TEXT,
    "motsCles" TEXT[],
    "sujetRameau" TEXT[],
    "domaine" TEXT,
    "cote" TEXT,
    "nomCollection" TEXT,
    "nombrePages" INTEGER,
    "format" "FormatLivre",
    "typeDocument" "TypeDocument",
    "dimensions" TEXT,
    "imageCouverture" TEXT,
    "estNumerique" BOOLEAN NOT NULL DEFAULT false,
    "urlNumerique" TEXT,
    "estRare" BOOLEAN NOT NULL DEFAULT false,
    "valeurAssurance" DOUBLE PRECISION,
    "notesCritiques" TEXT,
    "resumeAnalyse" TEXT,
    "dateAcquisition" TIMESTAMP(3),
    "prixAchat" DOUBLE PRECISION,
    "sourceAcquisition" TEXT,
    "repertoireId" TEXT NOT NULL,
    "collectionId" TEXT,

    CONSTRAINT "ouvrages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exemplaires" (
    "id" TEXT NOT NULL,
    "codeBarre" TEXT NOT NULL,
    "codeRFID" TEXT,
    "numeroInventaire" TEXT,
    "etat" "EtatExemplaire" NOT NULL DEFAULT 'DISPONIBLE',
    "etatConservation" "EtatConservation" NOT NULL DEFAULT 'BON',
    "dateAcquisition" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateDernierControle" TIMESTAMP(3),
    "dateProchainControle" TIMESTAMP(3),
    "valeurAssurance" DOUBLE PRECISION,
    "notes" TEXT,
    "estEmpruntable" BOOLEAN NOT NULL DEFAULT true,
    "localisation" TEXT,
    "ouvrageId" TEXT NOT NULL,

    CONSTRAINT "exemplaires_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historique_maintenance" (
    "id" TEXT NOT NULL,
    "exemplaireId" TEXT NOT NULL,
    "typeIntervention" "TypeIntervention" NOT NULL,
    "dateIntervention" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "cout" DOUBLE PRECISION,
    "technicien" TEXT,
    "prochaineIntervention" TIMESTAMP(3),

    CONSTRAINT "historique_maintenance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emprunts" (
    "id" TEXT NOT NULL,
    "dateEmprunt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateRetourPrevue" TIMESTAMP(3) NOT NULL,
    "dateRetourEffectif" TIMESTAMP(3),
    "statut" "StatutEmprunt" NOT NULL DEFAULT 'EN_COURS',
    "notes" TEXT,
    "estEligible" BOOLEAN NOT NULL DEFAULT true,
    "raisonRefus" TEXT,
    "utilisateurId" TEXT NOT NULL,
    "exemplaireId" TEXT NOT NULL,
    "bibliothecaireId" TEXT NOT NULL,

    CONSTRAINT "emprunts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservations" (
    "id" TEXT NOT NULL,
    "dateReservation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateExpiration" TIMESTAMP(3) NOT NULL,
    "dateNotification" TIMESTAMP(3),
    "statut" "StatutReservation" NOT NULL DEFAULT 'ACTIVE',
    "priorite" INTEGER NOT NULL DEFAULT 1,
    "utilisateurId" TEXT NOT NULL,
    "ouvrageId" TEXT NOT NULL,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fiches_lecture" (
    "id" TEXT NOT NULL,
    "dateConsultation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "heureDebut" TIMESTAMP(3) NOT NULL,
    "heureFin" TIMESTAMP(3),
    "dureeMinutes" INTEGER,
    "notes" TEXT,
    "utilisateurId" TEXT NOT NULL,
    "exemplaireId" TEXT NOT NULL,
    "bibliothecaireId" TEXT NOT NULL,

    CONSTRAINT "fiches_lecture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penalites" (
    "id" TEXT NOT NULL,
    "type" "TypePenalite" NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "montantInitial" DOUBLE PRECISION NOT NULL,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "datePaiement" TIMESTAMP(3),
    "dateEcheance" TIMESTAMP(3),
    "statut" "StatutPenalite" NOT NULL DEFAULT 'EN_ATTENTE',
    "raison" TEXT,
    "justificatif" TEXT,
    "remisePourcentage" DOUBLE PRECISION DEFAULT 0,
    "motifRemise" TEXT,
    "utilisateurId" TEXT NOT NULL,
    "empruntId" TEXT,
    "validateurId" TEXT,

    CONSTRAINT "penalites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paiements" (
    "id" TEXT NOT NULL,
    "penaliteId" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "datePaiement" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modePaiement" "ModePaiement" NOT NULL,
    "reference" TEXT,
    "notes" TEXT,

    CONSTRAINT "paiements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "suggestions_achat" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "auteur" TEXT,
    "editeur" TEXT,
    "isbn" TEXT,
    "raison" TEXT NOT NULL,
    "urgence" "UrgenceAchat" NOT NULL DEFAULT 'NORMAL',
    "statut" "StatutSuggestion" NOT NULL DEFAULT 'EN_ATTENTE',
    "dateSuggestion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateTraitement" TIMESTAMP(3),
    "motifRejet" TEXT,
    "utilisateurId" TEXT NOT NULL,
    "validateurId" TEXT,
    "ouvrageId" TEXT,
    "ouvrageLieId" TEXT,

    CONSTRAINT "suggestions_achat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fournisseurs" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "contact" TEXT,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "siteWeb" TEXT,
    "notes" TEXT,
    "estActif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "fournisseurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commandes" (
    "id" TEXT NOT NULL,
    "numeroCommande" TEXT NOT NULL,
    "dateCommande" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "montantTotal" DOUBLE PRECISION NOT NULL,
    "statut" "StatutCommande" NOT NULL DEFAULT 'EN_ATTENTE',
    "dateReceptionPrevue" TIMESTAMP(3),
    "notes" TEXT,
    "ligneBudget" TEXT,
    "numeroFacture" TEXT,
    "dateFacture" TIMESTAMP(3),
    "fournisseurId" TEXT NOT NULL,
    "validateurId" TEXT,

    CONSTRAINT "commandes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lignes_commande" (
    "id" TEXT NOT NULL,
    "commandeId" TEXT NOT NULL,
    "ouvrageId" TEXT,
    "titre" TEXT NOT NULL,
    "auteur" TEXT,
    "isbn" TEXT,
    "quantite" INTEGER NOT NULL DEFAULT 1,
    "prixUnitaire" DOUBLE PRECISION NOT NULL,
    "statut" "StatutLigneCommande" NOT NULL DEFAULT 'COMMANDEE',

    CONSTRAINT "lignes_commande_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "abonnements" (
    "id" TEXT NOT NULL,
    "titrePeriodique" TEXT NOT NULL,
    "issn" TEXT,
    "editeur" TEXT NOT NULL,
    "frequence" "FrequencePeriodique" NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFin" TIMESTAMP(3) NOT NULL,
    "prix" DOUBLE PRECISION NOT NULL,
    "statut" "StatutAbonnement" NOT NULL DEFAULT 'ACTIF',
    "dateRenouvellement" TIMESTAMP(3),
    "estAutoRenouvellement" BOOLEAN NOT NULL DEFAULT false,
    "repertoireId" TEXT,
    "collectionId" TEXT,

    CONSTRAINT "abonnements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "numeros_periodiques" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "datePublication" TIMESTAMP(3) NOT NULL,
    "dateReception" TIMESTAMP(3),
    "statut" "StatutNumero" NOT NULL DEFAULT 'ATTENDU',
    "notes" TEXT,
    "abonnementId" TEXT NOT NULL,

    CONSTRAINT "numeros_periodiques_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "statistiques_usage" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" "TypeStatistique" NOT NULL,
    "valeur" INTEGER NOT NULL,
    "details" JSONB,

    CONSTRAINT "statistiques_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logs_audit" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "utilisateurId" TEXT,
    "action" TEXT NOT NULL,
    "tableConcernee" TEXT,
    "enregistrementId" TEXT,
    "anciennesValeures" JSONB,
    "nouvellesValeures" JSONB,
    "adresseIP" TEXT,

    CONSTRAINT "logs_audit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateurs_email_key" ON "utilisateurs"("email");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateurs_matricule_key" ON "utilisateurs"("matricule");

-- CreateIndex
CREATE INDEX "utilisateurs_email_qualite_idx" ON "utilisateurs"("email", "qualite");

-- CreateIndex
CREATE INDEX "utilisateurs_matricule_idx" ON "utilisateurs"("matricule");

-- CreateIndex
CREATE INDEX "utilisateurs_dateInscription_idx" ON "utilisateurs"("dateInscription");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_jeton_key" ON "sessions"("jeton");

-- CreateIndex
CREATE INDEX "sessions_dateExpiration_idx" ON "sessions"("dateExpiration");

-- CreateIndex
CREATE INDEX "historique_connexions_dateConnexion_idx" ON "historique_connexions"("dateConnexion");

-- CreateIndex
CREATE INDEX "historique_connexions_utilisateurId_dateConnexion_idx" ON "historique_connexions"("utilisateurId", "dateConnexion");

-- CreateIndex
CREATE UNIQUE INDEX "preferences_usagers_utilisateurId_key" ON "preferences_usagers"("utilisateurId");

-- CreateIndex
CREATE UNIQUE INDEX "repertoires_code_key" ON "repertoires"("code");

-- CreateIndex
CREATE INDEX "repertoires_chemin_idx" ON "repertoires"("chemin");

-- CreateIndex
CREATE INDEX "repertoires_parentId_idx" ON "repertoires"("parentId");

-- CreateIndex
CREATE UNIQUE INDEX "collections_code_key" ON "collections"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ouvrages_isbn_key" ON "ouvrages"("isbn");

-- CreateIndex
CREATE INDEX "ouvrages_titre_idx" ON "ouvrages"("titre");

-- CreateIndex
CREATE INDEX "ouvrages_auteur_idx" ON "ouvrages"("auteur");

-- CreateIndex
CREATE INDEX "ouvrages_motsCles_idx" ON "ouvrages"("motsCles");

-- CreateIndex
CREATE INDEX "ouvrages_domaine_idx" ON "ouvrages"("domaine");

-- CreateIndex
CREATE INDEX "ouvrages_anneePublication_idx" ON "ouvrages"("anneePublication");

-- CreateIndex
CREATE INDEX "ouvrages_isbn_idx" ON "ouvrages"("isbn");

-- CreateIndex
CREATE INDEX "ouvrages_dateAcquisition_idx" ON "ouvrages"("dateAcquisition");

-- CreateIndex
CREATE UNIQUE INDEX "exemplaires_codeBarre_key" ON "exemplaires"("codeBarre");

-- CreateIndex
CREATE UNIQUE INDEX "exemplaires_codeRFID_key" ON "exemplaires"("codeRFID");

-- CreateIndex
CREATE UNIQUE INDEX "exemplaires_numeroInventaire_key" ON "exemplaires"("numeroInventaire");

-- CreateIndex
CREATE INDEX "exemplaires_codeBarre_idx" ON "exemplaires"("codeBarre");

-- CreateIndex
CREATE INDEX "exemplaires_etat_idx" ON "exemplaires"("etat");

-- CreateIndex
CREATE INDEX "exemplaires_etatConservation_idx" ON "exemplaires"("etatConservation");

-- CreateIndex
CREATE INDEX "exemplaires_dateProchainControle_idx" ON "exemplaires"("dateProchainControle");

-- CreateIndex
CREATE INDEX "historique_maintenance_exemplaireId_dateIntervention_idx" ON "historique_maintenance"("exemplaireId", "dateIntervention");

-- CreateIndex
CREATE INDEX "emprunts_dateRetourPrevue_idx" ON "emprunts"("dateRetourPrevue");

-- CreateIndex
CREATE INDEX "emprunts_utilisateurId_statut_idx" ON "emprunts"("utilisateurId", "statut");

-- CreateIndex
CREATE INDEX "emprunts_exemplaireId_dateEmprunt_idx" ON "emprunts"("exemplaireId", "dateEmprunt");

-- CreateIndex
CREATE INDEX "emprunts_statut_dateRetourPrevue_idx" ON "emprunts"("statut", "dateRetourPrevue");

-- CreateIndex
CREATE INDEX "reservations_dateExpiration_idx" ON "reservations"("dateExpiration");

-- CreateIndex
CREATE INDEX "reservations_ouvrageId_statut_idx" ON "reservations"("ouvrageId", "statut");

-- CreateIndex
CREATE INDEX "reservations_utilisateurId_dateReservation_idx" ON "reservations"("utilisateurId", "dateReservation");

-- CreateIndex
CREATE INDEX "reservations_statut_priorite_idx" ON "reservations"("statut", "priorite");

-- CreateIndex
CREATE INDEX "fiches_lecture_dateConsultation_idx" ON "fiches_lecture"("dateConsultation");

-- CreateIndex
CREATE INDEX "fiches_lecture_utilisateurId_dateConsultation_idx" ON "fiches_lecture"("utilisateurId", "dateConsultation");

-- CreateIndex
CREATE INDEX "penalites_utilisateurId_statut_idx" ON "penalites"("utilisateurId", "statut");

-- CreateIndex
CREATE INDEX "penalites_dateCreation_idx" ON "penalites"("dateCreation");

-- CreateIndex
CREATE INDEX "penalites_dateEcheance_idx" ON "penalites"("dateEcheance");

-- CreateIndex
CREATE INDEX "paiements_datePaiement_idx" ON "paiements"("datePaiement");

-- CreateIndex
CREATE INDEX "suggestions_achat_statut_dateSuggestion_idx" ON "suggestions_achat"("statut", "dateSuggestion");

-- CreateIndex
CREATE INDEX "fournisseurs_nom_idx" ON "fournisseurs"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "commandes_numeroCommande_key" ON "commandes"("numeroCommande");

-- CreateIndex
CREATE INDEX "commandes_numeroCommande_idx" ON "commandes"("numeroCommande");

-- CreateIndex
CREATE INDEX "commandes_dateCommande_idx" ON "commandes"("dateCommande");

-- CreateIndex
CREATE INDEX "commandes_statut_idx" ON "commandes"("statut");

-- CreateIndex
CREATE INDEX "lignes_commande_commandeId_idx" ON "lignes_commande"("commandeId");

-- CreateIndex
CREATE INDEX "abonnements_titrePeriodique_idx" ON "abonnements"("titrePeriodique");

-- CreateIndex
CREATE INDEX "abonnements_dateFin_idx" ON "abonnements"("dateFin");

-- CreateIndex
CREATE INDEX "abonnements_statut_idx" ON "abonnements"("statut");

-- CreateIndex
CREATE INDEX "numeros_periodiques_abonnementId_datePublication_idx" ON "numeros_periodiques"("abonnementId", "datePublication");

-- CreateIndex
CREATE INDEX "numeros_periodiques_statut_idx" ON "numeros_periodiques"("statut");

-- CreateIndex
CREATE INDEX "statistiques_usage_date_type_idx" ON "statistiques_usage"("date", "type");

-- CreateIndex
CREATE INDEX "logs_audit_date_idx" ON "logs_audit"("date");

-- CreateIndex
CREATE INDEX "logs_audit_utilisateurId_date_idx" ON "logs_audit"("utilisateurId", "date");

-- CreateIndex
CREATE INDEX "logs_audit_action_idx" ON "logs_audit"("action");

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique_connexions" ADD CONSTRAINT "historique_connexions_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preferences_usagers" ADD CONSTRAINT "preferences_usagers_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repertoires" ADD CONSTRAINT "repertoires_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "repertoires"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_repertoireId_fkey" FOREIGN KEY ("repertoireId") REFERENCES "repertoires"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ouvrages" ADD CONSTRAINT "ouvrages_repertoireId_fkey" FOREIGN KEY ("repertoireId") REFERENCES "repertoires"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ouvrages" ADD CONSTRAINT "ouvrages_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exemplaires" ADD CONSTRAINT "exemplaires_ouvrageId_fkey" FOREIGN KEY ("ouvrageId") REFERENCES "ouvrages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique_maintenance" ADD CONSTRAINT "historique_maintenance_exemplaireId_fkey" FOREIGN KEY ("exemplaireId") REFERENCES "exemplaires"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emprunts" ADD CONSTRAINT "emprunts_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emprunts" ADD CONSTRAINT "emprunts_exemplaireId_fkey" FOREIGN KEY ("exemplaireId") REFERENCES "exemplaires"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emprunts" ADD CONSTRAINT "emprunts_bibliothecaireId_fkey" FOREIGN KEY ("bibliothecaireId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_ouvrageId_fkey" FOREIGN KEY ("ouvrageId") REFERENCES "ouvrages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiches_lecture" ADD CONSTRAINT "fiches_lecture_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiches_lecture" ADD CONSTRAINT "fiches_lecture_exemplaireId_fkey" FOREIGN KEY ("exemplaireId") REFERENCES "exemplaires"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiches_lecture" ADD CONSTRAINT "fiches_lecture_bibliothecaireId_fkey" FOREIGN KEY ("bibliothecaireId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalites" ADD CONSTRAINT "penalites_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalites" ADD CONSTRAINT "penalites_empruntId_fkey" FOREIGN KEY ("empruntId") REFERENCES "emprunts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalites" ADD CONSTRAINT "penalites_validateurId_fkey" FOREIGN KEY ("validateurId") REFERENCES "utilisateurs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_penaliteId_fkey" FOREIGN KEY ("penaliteId") REFERENCES "penalites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suggestions_achat" ADD CONSTRAINT "suggestions_achat_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suggestions_achat" ADD CONSTRAINT "suggestions_achat_validateurId_fkey" FOREIGN KEY ("validateurId") REFERENCES "utilisateurs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suggestions_achat" ADD CONSTRAINT "suggestions_achat_ouvrageId_fkey" FOREIGN KEY ("ouvrageId") REFERENCES "ouvrages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suggestions_achat" ADD CONSTRAINT "suggestions_achat_ouvrageLieId_fkey" FOREIGN KEY ("ouvrageLieId") REFERENCES "ouvrages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commandes" ADD CONSTRAINT "commandes_fournisseurId_fkey" FOREIGN KEY ("fournisseurId") REFERENCES "fournisseurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commandes" ADD CONSTRAINT "commandes_validateurId_fkey" FOREIGN KEY ("validateurId") REFERENCES "utilisateurs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lignes_commande" ADD CONSTRAINT "lignes_commande_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "commandes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lignes_commande" ADD CONSTRAINT "lignes_commande_ouvrageId_fkey" FOREIGN KEY ("ouvrageId") REFERENCES "ouvrages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abonnements" ADD CONSTRAINT "abonnements_repertoireId_fkey" FOREIGN KEY ("repertoireId") REFERENCES "repertoires"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abonnements" ADD CONSTRAINT "abonnements_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "numeros_periodiques" ADD CONSTRAINT "numeros_periodiques_abonnementId_fkey" FOREIGN KEY ("abonnementId") REFERENCES "abonnements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logs_audit" ADD CONSTRAINT "logs_audit_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "utilisateurs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
