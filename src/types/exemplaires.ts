import {
  EtatExemplaire,
  EtatConservation,
  TypeIntervention,
} from "@prisma/client";

// ============== TYPES DE BASE ==============

export interface Exemplaire {
  id: string;
  codeBarre: string;
  codeRFID?: string | null;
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
  ouvrage?: OuvrageBase;
  emprunts?: EmpruntBase[];
  historiqueMaintenance?: HistoriqueMaintenance[];

  // Métadonnées système
  createdAt: Date;
  updatedAt: Date;
}

export interface OuvrageBase {
  id: string;
  titre: string;
  auteur: string;
  isbn?: string;
  editeur: string;
  anneePublication: number;
  langue: string;
  cote?: string;
  format?: string;
  estRare: boolean;
  estNumerique: boolean;
}

export interface EmpruntBase {
  id: string;
  dateEmprunt: Date;
  dateRetourPrevue: Date;
  dateRetourEffectif?: Date;
  statut: string;
  utilisateurId: string;
  utilisateur?: UtilisateurBase;
}

export interface UtilisateurBase {
  id: string;
  nom: string;
  prenom?: string;
  email: string;
  qualite: string;
}

export interface HistoriqueMaintenance {
  id: string;
  typeIntervention: TypeIntervention;
  dateIntervention: Date;
  description: string;
  cout?: number;
  technicien?: string;
  prochaineIntervention?: Date;
  exemplaireId: string;
}

// ============== TYPES POUR FORMULAIRES ==============

export interface ExemplaireFormData {
  codeBarre: string;
  codeRFID?: string | null;
  numeroInventaire?: string;
  etat: EtatExemplaire;
  etatConservation: EtatConservation;
  localisation?: string;
  valeurAssurance?: number;
  notes?: string;
  estEmpruntable: boolean;
  dateAcquisition?: Date;
  dateDernierControle?: Date;
  dateProchainControle?: Date;
  ouvrageId: string;
}

export interface MaintenanceFormData {
  typeIntervention: TypeIntervention;
  description: string;
  cout?: number;
  technicien?: string;
  prochaineIntervention?: Date;
}

// ============== TYPES POUR RECHERCHE ET FILTRES ==============

export interface ExemplaireFiltres {
  search?: string;
  etat?: EtatExemplaire | EtatExemplaire[];
  etatConservation?: EtatConservation | EtatConservation[];
  ouvrageId?: string;
  collectionId?: string;
  repertoireId?: string;
  estEmpruntable?: boolean;
  besoinControle?: boolean; // dateProchainControle <= aujourd'hui + 30j
  besoinMaintenance?: boolean; // etatConservation === MAUVAIS ou HORS_SERVICE
  localisation?: string;
  dateAcquisitionDebut?: Date;
  dateAcquisitionFin?: Date;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: keyof Exemplaire;
  sortOrder?: "asc" | "desc";
}

export interface ExemplairesResponse {
  exemplaires: Exemplaire[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

// ============== TYPES POUR STATISTIQUES ==============

export interface StatistiquesExemplaires {
  total: number;
  parEtat: Record<EtatExemplaire, number>;
  parEtatConservation: Record<EtatConservation, number>;
  tauxEmpruntables: number;
  valeurTotaleAssurance: number;
  exemplairesEnRetard: number;
  exemplairesBesoinMaintenance: number;
  contrôlesProchains: number; // Dans les 30 prochains jours
  tauxRotationMoyen: number; // Prêts par exemplaire par an
  parLocalisation: Array<{ localisation: string; count: number }>;
}

export interface RapportControles {
  periode: { debut: Date; fin: Date };
  totalControles: number;
  exemplairesControles: number;
  anomaliesDetectees: number;
  coutMaintenanceTotal: number;
  parTypeIntervention: Array<{ type: TypeIntervention; count: number }>;
  tendances: Array<{ mois: string; controles: number; maintenances: number }>;
}

// ============== CONSTANTES ==============

export const ETATS_EXEMPLAIRE: Record<
  EtatExemplaire,
  { label: string; color: string; icon: string }
> = {
  DISPONIBLE: {
    label: "Disponible",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: "CheckCircle",
  },
  EMPRUNTE: {
    label: "Emprunté",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: "Book",
  },
  EN_RETARD: {
    label: "En retard",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: "AlertTriangle",
  },
  PERDU: {
    label: "Perdu",
    color: "bg-gray-100 text-gray-800 border-gray-200",
    icon: "XCircle",
  },
  EN_RESTAURATION: {
    label: "En restauration",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    icon: "Wrench",
  },
  HORS_PRET: {
    label: "Hors prêt",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    icon: "Shield",
  },
  RETIRE: {
    label: "Retiré",
    color: "bg-gray-100 text-gray-800 border-gray-200",
    icon: "Archive",
  },
};

export const ETATS_CONSERVATION: Record<
  EtatConservation,
  { label: string; color: string; description: string }
> = {
  EXCELLENT: {
    label: "Excellent",
    color: "bg-emerald-100 text-emerald-800",
    description: "État neuf, pas de défaut",
  },
  BON: {
    label: "Bon",
    color: "bg-green-100 text-green-800",
    description: "Légères traces d'usage",
  },
  MOYEN: {
    label: "Moyen",
    color: "bg-yellow-100 text-yellow-800",
    description: "Usure modérée, nécessite surveillance",
  },
  MAUVAIS: {
    label: "Mauvais",
    color: "bg-orange-100 text-orange-800",
    description: "Dégradations importantes, maintenance urgente",
  },
  HORS_SERVICE: {
    label: "Hors service",
    color: "bg-red-100 text-red-800",
    description: "Irréparable, à retirer du fonds",
  },
};

export const TYPES_INTERVENTION: Record<
  TypeIntervention,
  { label: string; color: string; icone: string }
> = {
  CONTROLE: {
    label: "Contrôle périodique",
    color: "bg-blue-100 text-blue-800",
    icone: "Eye",
  },
  RESTAURATION: {
    label: "Restauration",
    color: "bg-amber-100 text-amber-800",
    icone: "RefreshCw",
  },
  NETTOYAGE: {
    label: "Nettoyage",
    color: "bg-green-100 text-green-800",
    icone: "Sparkles",
  },
  RELIURE: {
    label: "Reliure",
    color: "bg-purple-100 text-purple-800",
    icone: "BookOpen",
  },
  NUMERISATION: {
    label: "Numérisation",
    color: "bg-indigo-100 text-indigo-800",
    icone: "Scan",
  },
};

// ============== TYPES PORK SCANNER/RFID ==============

export interface ScanResult {
  success: boolean;
  code: string; // codeBarre ou RFID
  type: "CODE_BARRE" | "RFID";
  exemplaire?: Exemplaire;
  message?: string;
  actionRecommandee?: "EMPRUNT" | "RETOUR" | "CONTROLE" | "MAINTENANCE";
}

export interface ScannerConfig {
  sonActif: boolean;
  vibrationActif: boolean;
  scanAuto: boolean;
  delaiScanMs: number;
}

// ============== TYPES PORK WORKFLOW ==============

export interface WorkflowExemplaire {
  etatInitial: EtatExemplaire;
  etatCible: EtatExemplaire;
  actionsRequises: Array<{
    type: "VALIDATION" | "SCAN" | "DOCUMENT" | "PAIEMENT";
    role: string[];
    description: string;
  }>;
  validations: Array<{
    par: string; // QUALITE utilisateur
    date?: Date;
    statut: "EN_ATTENTE" | "APPROUVÉ" | "REJETÉ";
  }>;
}

// ============== UTILITAIRES ==============

export type ExemplaireAvecRelations = Exemplaire & {
  ouvrage: OuvrageBase;
  historiqueMaintenance: HistoriqueMaintenance[];
  emprunts: Array<EmpruntBase & { utilisateur: UtilisateurBase }>;
};

export interface AlertesExemplaires {
  contrôlesUrgents: Exemplaire[]; // dateProchainControle <= aujourd'hui + 7j
  maintenanceUrgente: Exemplaire[]; // etatConservation === MAUVAIS ou HORS_SERVICE
  exemplairesEnRetard: Exemplaire[];
  exemplairesPerdus: Exemplaire[];
}
