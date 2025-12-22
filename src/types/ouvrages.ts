//src/types/ouvrages.ts

import {
  FormatLivre,
  TypeDocument,
  EtatConservation,
  EtatExemplaire,
} from "@prisma/client";

// ============== TYPES DE BASE ==============

export interface Ouvrage {
  id: string;
  isbn?: string;
  titre: string;
  titreOriginal?: string;
  auteur: string;
  collaborateurs: string[];
  editeur: string;
  lieuPublication?: string;
  anneePublication: number;
  edition?: string;

  // Description physique
  langue: string;
  langueOriginale?: string;
  description?: string;
  motsCles: string[];
  sujetRameau: string[];
  domaine?: string;
  cote?: string;
  nomCollection?: string;
  nombrePages?: number;
  format?: FormatLivre;
  typeDocument?: TypeDocument;
  dimensions?: string;

  // Métadonnées techniques BCC
  imageCouverture?: string;
  estNumerique: boolean;
  urlNumerique?: string;
  estRare: boolean;
  valeurAssurance?: number;
  notesCritiques?: string;
  resumeAnalyse?: string;

  // Gestion acquisition
  dateAcquisition?: Date;
  prixAchat?: number;
  sourceAcquisition?: string;

  // Localisation
  repertoireId: string;
  collectionId?: string;

  // Relations (optionnelles selon le besoin)
  exemplaires?: Exemplaire[];
  repertoire?: Repertoire;
  collection?: Collection;

  // Métadonnées système
  createdAt: Date;
  updatedAt: Date;
}

export interface Exemplaire {
  id: string;
  codeBarre: string;
  codeRFID?: string;
  numeroInventaire?: string;
  etat: EtatExemplaire;
  etatConservation: EtatConservation;

  // Dates importantes
  dateAcquisition: Date;
  dateDernierControle?: Date;
  dateProchainControle?: Date;

  // Suivi patrimonial
  valeurAssurance?: number;
  notes?: string;
  estEmpruntable: boolean;
  localisation?: string;

  // Relations
  ouvrageId: string;
  ouvrage?: Ouvrage;
  emprunts?: Emprunt[];

  // Métadonnées système
  createdAt: Date;
  updatedAt: Date;
}

export interface Collection {
  id: string;
  nom: string;
  description?: string;
  code: string;
  repertoireId: string;
  estSpecialisee: boolean;

  repertoire?: Repertoire;
  ouvrages?: Ouvrage[];
}

export interface Repertoire {
  id: string;
  nom: string;
  description?: string;
  code: string;
  parentId?: string;
  chemin: string;
  niveau: number;
  estVisible: boolean;

  parent?: Repertoire;
  enfants?: Repertoire[];
  ouvrages?: Ouvrage[];
}

export interface Emprunt {
  id: string;
  dateEmprunt: Date;
  dateRetourPrevue: Date;
  dateRetourEffectif?: Date;
  statut: string;
  notes?: string;

  utilisateurId: string;
  exemplaireId: string;
  bibliothecaireId: string;
}

// ============== TYPES POUR REQUÊTES ==============

export interface OuvrageFiltres {
  search?: string;
  auteur?: string;
  collectionId?: string;
  repertoireId?: string;
  anneeMin?: number;
  anneeMax?: number;
  format?: FormatLivre;
  typeDocument?: TypeDocument;
  estRare?: boolean;
  estNumerique?: boolean;
  disponibilite?: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: keyof Ouvrage;
  sortOrder?: "asc" | "desc";
}

export interface OuvragesResponse {
  ouvrages: Ouvrage[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export interface StatistiquesOuvrages {
  total: number;
  parFormat: Record<FormatLivre, number>;
  parTypeDocument: Record<TypeDocument, number>;
  parAnnee: Record<number, number>;
  parCollection: Array<{ collection: string; count: number }>;
  tauxDisponibilite: number;
  nouveauxCeMois: number;
}

// ============== TYPES POUR FORMULAIRES ==============

export interface OuvrageFormData {
  titre: string;
  auteur: string;
  isbn?: string;
  editeur: string;
  anneePublication: number;
  langue: string;
  format?: FormatLivre;
  typeDocument?: TypeDocument;
  description?: string;
  motsCles: string[];
  sujetRameau: string[];
  domaine?: string;
  nombrePages?: number;
  imageCouverture?: string;
  estNumerique: boolean;
  estRare: boolean;
  valeurAssurance?: number;
  prixAchat?: number;
  repertoireId: string;
  collectionId?: string;
}

export interface ExemplaireFormData {
  codeBarre: string;
  etat: EtatExemplaire;
  etatConservation: EtatConservation;
  localisation?: string;
  valeurAssurance?: number;
  notes?: string;
  estEmpruntable: boolean;
}

// ============== TYPES POUR RAPPORTS ==============

export interface RapportAcquisitions {
  periode: { debut: Date; fin: Date };
  totalOuvrages: number;
  totalExemplaires: number;
  coutTotal: number;
  moyennePrix: number;
  parFournisseur: Array<{ nom: string; count: number; montant: number }>;
  parFormat: Array<{ format: string; count: number }>;
  tendances: Array<{ mois: string; count: number }>;
}

// ============== CONSTANTES ==============

export const FORMATS_LIVRE: Record<FormatLivre, string> = {
  POCHE: "Poche",
  BROCHÉ: "Broché",
  RELIÉ: "Relié",
  NUMÉRIQUE: "Numérique",
  AUDIO: "Audio",
};

export const TYPES_DOCUMENT: Record<TypeDocument, string> = {
  LIVRE: "Livre",
  THÈSE: "Thèse",
  RAPPORT: "Rapport",
  ACTES_COLLOQUE: "Actes de colloque",
  DOCUMENT_OFFICIEL: "Document officiel",
  REVUE: "Revue",
  JOURNAL: "Journal",
  CARTE: "Carte",
  MANUSCRIT: "Manuscrit",
};

export const ETATS_EXEMPLAIRE: Record<
  EtatExemplaire,
  { label: string; color: string }
> = {
  DISPONIBLE: { label: "Disponible", color: "bg-green-100 text-green-800" },
  EMPRUNTE: { label: "Emprunté", color: "bg-blue-100 text-blue-800" },
  EN_RETARD: { label: "En retard", color: "bg-red-100 text-red-800" },
  PERDU: { label: "Perdu", color: "bg-gray-100 text-gray-800" },
  EN_RESTAURATION: {
    label: "En restauration",
    color: "bg-amber-100 text-amber-800",
  },
  HORS_PRET: { label: "Hors prêt", color: "bg-gray-100 text-gray-800" },
  RETIRE: { label: "Retiré", color: "bg-gray-100 text-gray-800" },
};

export const ETATS_CONSERVATION: Record<
  EtatConservation,
  { label: string; color: string }
> = {
  EXCELLENT: { label: "Excellent", color: "bg-emerald-100 text-emerald-800" },
  BON: { label: "Bon", color: "bg-green-100 text-green-800" },
  MOYEN: { label: "Moyen", color: "bg-yellow-100 text-yellow-800" },
  MAUVAIS: { label: "Mauvais", color: "bg-orange-100 text-orange-800" },
  HORS_SERVICE: { label: "Hors service", color: "bg-red-100 text-red-800" },
};

// ============== UTILITAIRES ==============

export type WithRelations<T, R extends keyof T> = T & Required<Pick<T, R>>;
