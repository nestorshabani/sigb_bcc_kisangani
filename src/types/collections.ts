
// ============== TYPES DE BASE ==============

export interface Collection {
  id: string;
  nom: string;
  description?: string | null;
  code: string;
  repertoireId: string;
  estSpecialisee: boolean;

  // Relations
  repertoire?: RepertoireBase;
  ouvrages?: OuvrageBase[];
  abonnements?: AbonnementBase[];

  // Métadonnées système
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RepertoireBase {
  id: string;
  nom: string;
  code: string;
  chemin: string;
  niveau: number;
}

export interface OuvrageBase {
  createdAt: number;
  createdAt: number;
  valeurAssurance: number;
  id: string;
  titre: string;
  auteur: string;
  isbn?: string | null;
  editeur: string;
  anneePublication: number;
  langue: string;
  cote?: string | null;
  format?: string | null;
  estRare: boolean;
  estNumerique: boolean;
}

export interface AbonnementBase {
  id: string;
  titrePeriodique: string;
  issn?: string | null;
  editeur: string;
  frequence: string;
  dateDebut: Date;
  dateFin: Date;
  prix: number;
  statut: string;
}

// ============== TYPES POUR FORMULAIRES ==============

export interface CollectionFormData {
  nom: string;
  description?: string;
  code: string;
  repertoireId: string;
  estSpecialisee: boolean;
}

// ============== TYPES POUR RECHERCHE ET FILTRES ==============

export interface CollectionFiltres {
  search?: string;
  repertoireId?: string;
  estSpecialisee?: boolean;
  withOuvrages?: boolean;
  withAbonnements?: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: keyof Collection;
  sortOrder?: "asc" | "desc";
}

export interface CollectionsResponse {
  collections: Collection[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

// ============== TYPES POUR STATISTIQUES ==============

export interface StatistiquesCollection {
  id: string;
  nom: string;
  totalOuvrages: number;
  ouvragesNumeriques: number;
  ouvragesRares: number;
  tauxOccupation: number; // % de la capacité utilisée
  valeurTotale: number;
  abonnementsActifs: number;
  derniereAcquisition?: Date;
  activiteMois: number; // Nombre d'emprunts/mois
}

export interface CollectionDetaillee extends Collection {
  statistiques: {
    totalOuvrages: number;
    ouvragesDisponibles: number;
    ouvragesEmpruntes: number;
    ouvragesRares: number;
    ouvragesNumeriques: number;
    valeurTotale: number;
    abonnementsActifs: number;
    tauxRotation: number;
  };
  tendances: Array<{
    mois: string;
    nouveauxOuvrages: number;
    emprunts: number;
    consultations: number;
  }>;
}

// ============== CONSTANTES ==============

export const TYPES_COLLECTION = {
  GENERAL: {
    label: "Collection générale",
    description: "Collections standards accessibles à tous les usagers",
    color: "bg-blue-100 text-blue-800",
    icon: "BookOpen",
  },
  SPECIALISEE: {
    label: "Collection spécialisée",
    description: "Fonds spéciaux, archives, documents rares",
    color: "bg-purple-100 text-purple-800",
    icon: "Shield",
  },
  NUMERIQUE: {
    label: "Collection numérique",
    description: "Ressources électroniques et documents numérisés",
    color: "bg-green-100 text-green-800",
    icon: "Monitor",
  },
  PERIODIQUES: {
    label: "Périodiques",
    description: "Revues, journaux, publications en série",
    color: "bg-amber-100 text-amber-800",
    icon: "Newspaper",
  },
};

// ============== TYPES PORK WORKFLOW ==============

export interface WorkflowCollection {
  etat: "ACTIVE" | "ARCHIVED" | "INACTIVE";
  actionsDisponibles: Array<{
    action: "ARCHIVER" | "REACTIVER" | "TRANSFERER" | "FUSIONNER";
    role: string[];
    description: string;
    conditions?: string[];
  }>;
}

// ============== UTILITAIRES ==============

export type CollectionAvecRelations = Collection & {
  repertoire: RepertoireBase;
  ouvrages: OuvrageBase[];
  abonnements: AbonnementBase[];
};

export interface AlertesCollections {
  collectionsVides: Collection[]; // Sans ouvrages ni abonnements
  collectionsSurchargees: Collection[]; // +80% de capacité
  collectionsAvecRares: Collection[];
  abonnementsExpirants: Array<{
    collection: Collection;
    abonnements: AbonnementBase[];
  }>;
}

// Options pour les sélecteurs
export interface CollectionOption {
  id: string;
  nom: string;
  code: string;
  repertoireId: string;
  label: string;
}
