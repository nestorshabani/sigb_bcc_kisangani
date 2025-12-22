"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Clock,
  Calendar,
  User,
  BookOpen,
  CheckCircle,
  XCircle,
  Bell,
  Mail,
  MessageSquare,
  MoreVertical,
  Eye,
  RefreshCw,
  Download,
  ChevronRight,
  Users,
  Star,
  Timer,
  Send,
} from "lucide-react";
import {
  cn,
  formatRelativeTime,
  formatDateTime,
} from "@/lib/utils";
import type { ReservationType } from "@/types/bibliotheque";
import { QualiteUtilisateur, StatutReservation } from "@prisma/client";

type ReservationViewMode =
  | "all"
  | "active"
  | "expiring"
  | "waiting"
  | "cancelled";
type NotificationChannel = "email" | "sms" | "dashboard";

interface UpcomingReservationsProps {
  /** Liste des réservations */
  reservations?: ReservationType[];

  /** Filtre actif */
  activeFilter?: ReservationViewMode;

  /** Recherche texte */
  searchQuery?: string;

  /** Filtre par utilisateur */
  userFilter?: string[];

  /** Filtre par priorité */
  priorityFilter?: number[];

  /** Indicateur de chargement */
  isLoading?: boolean;

  /** Fonction de rafraîchissement */
  onRefresh?: () => Promise<void>;

  /** Fonction de notification */
  onNotify?: (
    reservationId: string,
    channels: NotificationChannel[]
  ) => Promise<void>;

  /** Fonction d'annulation */
  onCancel?: (reservationId: string, reason?: string) => Promise<void>;

  /** Fonction de satisfaction */
  onSatisfy?: (reservationId: string) => Promise<void>;

  /** Fonction d'export */
  onExport?: () => void;

  /** Qualité de l'utilisateur */
  userQualite?: QualiteUtilisateur;

  /** Afficher les statistiques */
  showStats?: boolean;

  /** Afficher les actions groupées */
  showBulkActions?: boolean;

  /** Limite d'affichage */
  limit?: number;

  /** Titre personnalisé */
  title?: string;

  /** Description */
  description?: string;

  /** ClassName personnalisé */
  className?: string;
}

// Données mockées
const MOCK_RESERVATIONS: ReservationType[] = [
  {
    id: "res-001",
    dateReservation: new Date("2025-12-18T09:15:00"),
    dateExpiration: new Date("2025-12-20T09:15:00"),
    dateNotification: new Date("2025-12-18T10:30:00"),
    statut: "ACTIVE",
    priorite: 1,
    utilisateurId: "usr-001",
    ouvrageId: "ouv-001",
    utilisateur: {
      id: "usr-001",
      email: "jean.dupont@bcc.cd",
      nom: "Dupont",
      postNom: "Jean",
      prenom: "Jean",
      telephone: "+243 81 123 4567",
      qualite: QualiteUtilisateur.AGENT_BCC,
      departement: "Finances",
      matricule: "BCC-2023-001",
      estActif: true,
      estVerifie: true,
      dateDerniereConnexion: new Date(),
      dureeMaxEmprunt: 21,
      quotaEmprunts: 8,
      dateInscription: new Date("2023-01-15"),
      motDePasseHash: "",
      sexe: "MASCULIN",
      dateNaissance: null,
      adresse: null,
      dateVerification: null,
      codeVerification: null,
      nombreTentativesEchec: 0,
      derniereTentativeEchec: null,
      mfaSecret: null,
    },
    ouvrage: {
      id: "ouv-001",
      isbn: "978-2-07-036002-8",
      titre: "Économie Monétaire et Bancaire",
      auteur: "Pierre Marchand",
      editeur: "Éditions Economica",
      anneePublication: 2023,
      edition: "5e édition",
      langue: "français",
      domaine: "330",
      cote: "330.1 MAR",
      typeDocument: "LIVRE",
      format: "BROCHÉ",
      imageCouverture: null,
      titreOriginal: null,
      collaborateurs: [],
      lieuPublication: null,
      langueOriginale: null,
      description: null,
      motsCles: [],
      sujetRameau: [],
      nomCollection: null,
      nombrePages: null,
      dimensions: null,
      estNumerique: false,
      urlNumerique: null,
      estRare: false,
      valeurAssurance: null,
      notesCritiques: null,
      resumeAnalyse: null,
      dateAcquisition: null,
      prixAchat: null,
      sourceAcquisition: null,
      repertoireId: "",
      collectionId: null,
    },
  },
  {
    id: "res-002",
    dateReservation: new Date("2025-12-17T14:30:00"),
    dateExpiration: new Date("2025-12-19T14:30:00"),
    dateNotification: new Date("2025-12-17T15:45:00"),
    statut: "ACTIVE",
    priorite: 2,
    utilisateurId: "usr-002",
    ouvrageId: "ouv-002",
    utilisateur: {
      id: "usr-002",
      email: "paul.martin@univ-kis.cd",
      nom: "Martin",
      postNom: "Paul",
      prenom: "Paul",
      telephone: "+243 99 876 5432",
      qualite: QualiteUtilisateur.ETUDIANT,
      departement: "Économie",
      matricule: "ETU-2024-045",
      estActif: true,
      estVerifie: true,
      dateDerniereConnexion: new Date(),
      dureeMaxEmprunt: 14,
      quotaEmprunts: 5,
      dateInscription: new Date("2024-09-15"),
      motDePasseHash: "",
      sexe: "MASCULIN",
      dateNaissance: null,
      adresse: null,
      dateVerification: null,
      codeVerification: null,
      nombreTentativesEchec: 0,
      derniereTentativeEchec: null,
      mfaSecret: null,
    },
    ouvrage: {
      id: "ouv-002",
      isbn: "978-2-10-078758-4",
      titre: "La Gestion des Risques Bancaires",
      auteur: "Sophie Laurent",
      editeur: "Dunod",
      anneePublication: 2024,
      edition: "3e édition",
      langue: "français",
      domaine: "332.1",
      cote: "332.1 LAU",
      typeDocument: "LIVRE",
      format: "BROCHÉ",
      imageCouverture: null,
      titreOriginal: null,
      collaborateurs: [],
      lieuPublication: null,
      langueOriginale: null,
      description: null,
      motsCles: [],
      sujetRameau: [],
      nomCollection: null,
      nombrePages: null,
      dimensions: null,
      estNumerique: false,
      urlNumerique: null,
      estRare: false,
      valeurAssurance: null,
      notesCritiques: null,
      resumeAnalyse: null,
      dateAcquisition: null,
      prixAchat: null,
      sourceAcquisition: null,
      repertoireId: "",
      collectionId: null,
    },
  },
  {
    id: "res-003",
    dateReservation: new Date("2025-12-16T11:20:00"),
    dateExpiration: new Date("2025-12-18T11:20:00"),
    dateNotification: new Date("2025-12-16T12:15:00"),
    statut: "EN_ATTENTE",
    priorite: 1,
    utilisateurId: "usr-001",
    ouvrageId: "ouv-003",
    utilisateur: {
      id: "usr-001",
      email: "jean.dupont@bcc.cd",
      nom: "Dupont",
      postNom: "Jean",
      prenom: "Jean",
      telephone: "+243 81 123 4567",
      qualite: QualiteUtilisateur.AGENT_BCC,
      departement: "Finances",
      matricule: "BCC-2023-001",
      estActif: true,
      estVerifie: true,
      dateDerniereConnexion: new Date(),
      dureeMaxEmprunt: 21,
      quotaEmprunts: 8,
      dateInscription: new Date("2023-01-15"),
      motDePasseHash: "",
      sexe: "MASCULIN",
      dateNaissance: null,
      adresse: null,
      dateVerification: null,
      codeVerification: null,
      nombreTentativesEchec: 0,
      derniereTentativeEchec: null,
      mfaSecret: null,
    },
    ouvrage: {
      id: "ouv-003",
      isbn: "978-2-8041-5432-1",
      titre: "Comptabilité Analytique pour la Gestion",
      auteur: "Michel Bernard",
      editeur: "Vuibert",
      anneePublication: 2022,
      edition: "2e édition",
      langue: "français",
      domaine: "657",
      cote: "657 BER",
      typeDocument: "LIVRE",
      format: "BROCHÉ",
      imageCouverture: null,
      titreOriginal: null,
      collaborateurs: [],
      lieuPublication: null,
      langueOriginale: null,
      description: null,
      motsCles: [],
      sujetRameau: [],
      nomCollection: null,
      nombrePages: null,
      dimensions: null,
      estNumerique: false,
      urlNumerique: null,
      estRare: false,
      valeurAssurance: null,
      notesCritiques: null,
      resumeAnalyse: null,
      dateAcquisition: null,
      prixAchat: null,
      sourceAcquisition: null,
      repertoireId: "",
      collectionId: null,
    },
  },
  {
    id: "res-004",
    dateReservation: new Date("2025-12-15T16:45:00"),
    dateExpiration: new Date("2025-12-17T16:45:00"),
    dateNotification: new Date("2025-12-15T17:30:00"),
    statut: "EXPIREE",
    priorite: 3,
    utilisateurId: "usr-003",
    ouvrageId: "ouv-004",
    utilisateur: {
      id: "usr-003",
      email: "entreprise.conseil@example.cd",
      nom: "Conseil",
      postNom: "Entreprise",
      prenom: "Services",
      telephone: "+243 81 555 1234",
      qualite: QualiteUtilisateur.EMPLOYEUR,
      departement: "Consulting",
      matricule: "ENT-2023-007",
      estActif: true,
      estVerifie: true,
      dateDerniereConnexion: new Date(),
      dureeMaxEmprunt: 14,
      quotaEmprunts: 5,
      dateInscription: new Date("2023-06-20"),
      motDePasseHash: "",
      sexe: "MASCULIN",
      dateNaissance: null,
      adresse: null,
      dateVerification: null,
      codeVerification: null,
      nombreTentativesEchec: 0,
      derniereTentativeEchec: null,
      mfaSecret: null,
    },
    ouvrage: {
      id: "ouv-004",
      isbn: "978-2-08-070011-2",
      titre: "Histoire des Doctrines Économiques",
      auteur: "Charles Gide",
      editeur: "Sirey",
      anneePublication: 2020,
      edition: "7e édition",
      langue: "français",
      domaine: "330.1",
      cote: "330.1 GID",
      typeDocument: "LIVRE",
      format: "RELIÉ",
      imageCouverture: null,
      titreOriginal: null,
      collaborateurs: [],
      lieuPublication: null,
      langueOriginale: null,
      description: null,
      motsCles: [],
      sujetRameau: [],
      nomCollection: null,
      nombrePages: null,
      dimensions: null,
      estNumerique: false,
      urlNumerique: null,
      estRare: false,
      valeurAssurance: null,
      notesCritiques: null,
      resumeAnalyse: null,
      dateAcquisition: null,
      prixAchat: null,
      sourceAcquisition: null,
      repertoireId: "",
      collectionId: null,
    },
  },
  {
    id: "res-005",
    dateReservation: new Date("2025-12-19T10:00:00"),
    dateExpiration: new Date("2025-12-21T10:00:00"),
    dateNotification: null,
    statut: "ACTIVE",
    priorite: 1,
    utilisateurId: "usr-004",
    ouvrageId: "ouv-001",
    utilisateur: {
      id: "usr-004",
      email: "marie.ngoma@bcc.cd",
      nom: "Ngoma",
      postNom: "Marie",
      prenom: "Marie",
      telephone: "+243 82 333 4444",
      qualite: QualiteUtilisateur.BIBLIOTHECAIRE,
      departement: "Bibliothèque",
      matricule: "BIB-2022-002",
      estActif: true,
      estVerifie: true,
      dateDerniereConnexion: new Date(),
      dureeMaxEmprunt: 30,
      quotaEmprunts: 10,
      dateInscription: new Date("2022-05-15"),
      motDePasseHash: "",
      sexe: "MASCULIN",
      dateNaissance: null,
      adresse: null,
      dateVerification: null,
      codeVerification: null,
      nombreTentativesEchec: 0,
      derniereTentativeEchec: null,
      mfaSecret: null,
    },
    ouvrage: {
      id: "ouv-001",
      isbn: "978-2-07-036002-8",
      titre: "Économie Monétaire et Bancaire",
      auteur: "Pierre Marchand",
      editeur: "Éditions Economica",
      anneePublication: 2023,
      edition: "5e édition",
      langue: "français",
      domaine: "330",
      cote: "330.1 MAR",
      typeDocument: "LIVRE",
      format: "BROCHÉ",
      imageCouverture: null,
      titreOriginal: null,
      collaborateurs: [],
      lieuPublication: null,
      langueOriginale: null,
      description: null,
      motsCles: [],
      sujetRameau: [],
      nomCollection: null,
      nombrePages: null,
      dimensions: null,
      estNumerique: false,
      urlNumerique: null,
      estRare: false,
      valeurAssurance: null,
      notesCritiques: null,
      resumeAnalyse: null,
      dateAcquisition: null,
      prixAchat: null,
      sourceAcquisition: null,
      repertoireId: "",
      collectionId: null,
    },
  },
];

// Configuration des statuts
const STATUS_CONFIG: Record<
  StatutReservation,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    bgColor: string;
  }
> = {
  ACTIVE: {
    label: "Active",
    icon: CheckCircle,
    color: "text-green-600",
    bgColor: "bg-green-100",
  },
  EXPIREE: {
    label: "Expirée",
    icon: Clock,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
  },
  ANNULEE: {
    label: "Annulée",
    icon: XCircle,
    color: "text-red-600",
    bgColor: "bg-red-100",
  },
  SATISFAITE: {
    label: "Satisfaite",
    icon: CheckCircle,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
  },
  EN_ATTENTE: {
    label: "En attente",
    icon: Timer,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
  },
};

// Configuration des priorités
const PRIORITY_CONFIG = {
  1: { label: "Haute", color: "bg-red-100 text-red-700", icon: Star },
  2: { label: "Moyenne", color: "bg-yellow-100 text-yellow-700", icon: Users },
  3: { label: "Normale", color: "bg-blue-100 text-blue-700", icon: User },
};

// Configuration des filtres
const FILTER_CONFIG: Record<
  ReservationViewMode,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
  }
> = {
  all: {
    label: "Toutes",
    icon: BookOpen,
    description: "Toutes les réservations",
  },
  active: {
    label: "Actives",
    icon: CheckCircle,
    description: "Réservations en cours",
  },
  expiring: {
    label: "Expirant",
    icon: Clock,
    description: "Expirent dans 24h",
  },
  waiting: {
    label: "En attente",
    icon: Timer,
    description: "En file d'attente",
  },
  cancelled: {
    label: "Annulées",
    icon: XCircle,
    description: "Réservations annulées",
  },
};

// Composant de statistiques
const ReservationStats = ({
  reservations,
}: {
  reservations: ReservationType[];
}) => {
  const [now, setNow] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
    setNow(Date.now());

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    if (!isClient) {
      return { total: 0, active: 0, expiring: 0, waiting: 0, priority1: 0 };
    }

    const total = reservations.length;
    const active = reservations.filter((r) => r.statut === "ACTIVE").length;
    const expiring = reservations.filter((r) => {
      if (r.statut !== "ACTIVE") return false;
      const hoursLeft = (r.dateExpiration.getTime() - now) / (1000 * 60 * 60);
      return hoursLeft <= 24;
    }).length;
    const waiting = reservations.filter(
      (r) => r.statut === "EN_ATTENTE"
    ).length;
    const priority1 = reservations.filter((r) => r.priorite === 1).length;

    return { total, active, expiring, waiting, priority1 };
  }, [reservations, now, isClient]);

  return (
    <div className="bg-linear-to-r from-purple-50 to-indigo-50 rounded-2xl border border-purple-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-purple-900">
            Vue d&lsquo;ensemble des réservations
          </h3>
          <p className="text-sm text-purple-700">
            Système de file d&apos;attente intelligent • Priorités actives
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-2xl font-bold text-purple-900">
              {stats.total}
            </div>
            <div className="text-sm text-purple-700">Réservations</div>
          </div>
          <BookOpen className="w-8 h-8 text-purple-600" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white/80 rounded-xl p-4 border border-purple-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Actives</div>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-700 mt-2">
            {stats.active}
          </div>
          <div className="text-xs text-green-600 mt-1">
            En cours de validité
          </div>
        </div>

        <div className="bg-white/80 rounded-xl p-4 border border-amber-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Expirent bientôt</div>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2">
            {stats.expiring}
          </div>
          <div className="text-xs text-amber-600 mt-1">Dans les 24h</div>
        </div>

        <div className="bg-white/80 rounded-xl p-4 border border-blue-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">En attente</div>
            <Timer className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-700 mt-2">
            {stats.waiting}
          </div>
          <div className="text-xs text-blue-600 mt-1">File d&lsquo;attente</div>
        </div>

        <div className="bg-white/80 rounded-xl p-4 border border-red-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Prioritaires</div>
            <Star className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-red-700 mt-2">
            {stats.priority1}
          </div>
          <div className="text-xs text-red-600 mt-1">
            Agents BCC prioritaires
          </div>
        </div>

        <div className="bg-white/80 rounded-xl p-4 border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Taux satisfaction</div>
            <Users className="w-4 h-4 text-gray-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">92%</div>
          <div className="text-xs text-gray-600 mt-1">Objectif CDC: ≥90%</div>
        </div>
      </div>
    </div>
  );
};

// Skeleton
const ReservationSkeleton = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse"
      >
        <div className="flex items-center justify-between">
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
          <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    ))}
  </div>
);

export default function UpcomingReservations({
  reservations = MOCK_RESERVATIONS,
  activeFilter = "all",
  searchQuery = "",
  userFilter = [],
  priorityFilter = [],
  isLoading = false,
  onRefresh,
  onNotify,
  onCancel,
  onSatisfy,
  onExport,
  showStats = true,
  showBulkActions = true,
  limit = 10,
  title = "Réservations à Venir",
  description = "Gestion des réservations et file d'attente",
  className,
}: UpcomingReservationsProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [selectedReservations, setSelectedReservations] = useState<Set<string>>(
    new Set()
  );
  const [expandedReservation, setExpandedReservation] = useState<string | null>(
    null
  );
  const [notificationChannels, setNotificationChannels] = useState<
    NotificationChannel[]
  >(["dashboard"]);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
    setCurrentTime(Date.now());

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const getTimeRemaining = (expirationDate: Date) => {
    if (!isClient) {
      return { text: "Chargement...", color: "text-gray-600", urgent: false };
    }

    const diffMs = expirationDate.getTime() - currentTime;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffMs <= 0)
      return { text: "Expirée", color: "text-red-600", urgent: true };
    if (diffHours < 1)
      return { text: `${diffMinutes}min`, color: "text-red-600", urgent: true };
    if (diffHours < 24)
      return { text: `${diffHours}h`, color: "text-amber-600", urgent: true };
    return {
      text: `${Math.floor(diffHours / 24)}j`,
      color: "text-green-600",
      urgent: false,
    };
  };

  const filteredReservations = useMemo(() => {
    let filtered = [...reservations];

    if (activeFilter !== "all") {
      switch (activeFilter) {
        case "active":
          filtered = filtered.filter((r) => r.statut === "ACTIVE");
          break;
        case "expiring":
          filtered = filtered.filter((r) => {
            if (r.statut !== "ACTIVE") return false;
            const hoursLeft =
              (r.dateExpiration.getTime() - currentTime) / (1000 * 60 * 60);
            return hoursLeft <= 24;
          });
          break;
        case "waiting":
          filtered = filtered.filter((r) => r.statut === "EN_ATTENTE");
          break;
        case "cancelled":
          filtered = filtered.filter(
            (r) => r.statut === "ANNULEE" || r.statut === "EXPIREE"
          );
          break;
      }
    }

    if (localSearch) {
      const query = localSearch.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.ouvrage?.titre?.toLowerCase().includes(query) ||
          r.utilisateur?.prenom?.toLowerCase().includes(query) ||
          r.utilisateur?.nom?.toLowerCase().includes(query) ||
          r.utilisateur?.email?.toLowerCase().includes(query)
      );
    }

    if (userFilter.length > 0) {
      filtered = filtered.filter(
        (r) => r.utilisateur && userFilter.includes(r.utilisateur.id)
      );
    }

    if (priorityFilter.length > 0) {
      filtered = filtered.filter((r) => priorityFilter.includes(r.priorite));
    }

    filtered.sort((a, b) => {
      if (a.priorite !== b.priorite) {
        return a.priorite - b.priorite;
      }
      return a.dateExpiration.getTime() - b.dateExpiration.getTime();
    });

    return filtered.slice(0, limit);
  }, [
    reservations,
    activeFilter,
    localSearch,
    userFilter,
    priorityFilter,
    limit,
    currentTime,
  ]);

  const toggleSelection = (reservationId: string) => {
    const newSelected = new Set(selectedReservations);
    if (newSelected.has(reservationId)) {
      newSelected.delete(reservationId);
    } else {
      newSelected.add(reservationId);
    }
    setSelectedReservations(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedReservations.size === filteredReservations.length) {
      setSelectedReservations(new Set());
    } else {
      setSelectedReservations(new Set(filteredReservations.map((r) => r.id)));
    }
  };

  const toggleDetails = (reservationId: string) => {
    setExpandedReservation(
      expandedReservation === reservationId ? null : reservationId
    );
  };

  const handleNotify = async (reservationId: string) => {
    if (onNotify) {
      await onNotify(reservationId, notificationChannels);
    }
  };

  const handleCancel = async (reservationId: string) => {
    if (onCancel) {
      const reason = prompt("Raison de l'annulation :");
      if (reason !== null) {
        await onCancel(reservationId, reason);
      }
    }
  };

  const handleSatisfy = async (reservationId: string) => {
    if (onSatisfy) {
      await onSatisfy(reservationId);
    }
  };

  const handleBulkNotify = () => {
    selectedReservations.forEach((id) => handleNotify(id));
    setSelectedReservations(new Set());
  };

  const handleBulkCancel = () => {
    const reason = prompt("Raison de l'annulation groupée :");
    if (reason !== null) {
      selectedReservations.forEach((id) => {
        if (onCancel) onCancel(id, reason);
      });
      setSelectedReservations(new Set());
    }
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
          <div className="h-8 w-24 bg-gray-200 rounded"></div>
        </div>
        <ReservationSkeleton />
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-600">{description}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 lg:flex-none lg:w-64">
            <input
              type="text"
              placeholder="Rechercher réservation..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-4 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Rafraîchir"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            {onExport && (
              <button
                onClick={onExport}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Exporter"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {showStats && <ReservationStats reservations={reservations} />}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(FILTER_CONFIG).map(([key, config]) => {
            const Icon = config.icon;
            const isActive = activeFilter === key;

            return (
              <button
                key={key}
                onClick={() => {
                  /* Gérer changement filtre */
                }}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2",
                  isActive
                    ? "bg-purple-100 text-purple-700 border border-purple-200"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                )}
              >
                <Icon className="w-4 h-4" />
                {config.label}
              </button>
            );
          })}
        </div>

        {showBulkActions && selectedReservations.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              {selectedReservations.size} sélectionné
              {selectedReservations.size > 1 ? "s" : ""}
            </span>
            <button
              onClick={handleBulkNotify}
              className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              Notifier
            </button>
            <button
              onClick={handleBulkCancel}
              className="px-3 py-1.5 text-sm bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors flex items-center gap-2"
            >
              <XCircle className="w-4 h-4" />
              Annuler
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {filteredReservations.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-gray-500 font-medium mb-1">
              Aucune réservation trouvée
            </h3>
            <p className="text-gray-400 text-sm">
              Aucune réservation ne correspond aux critères de recherche
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-4 py-2 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={
                    selectedReservations.size === filteredReservations.length &&
                    filteredReservations.length > 0
                  }
                  onChange={toggleSelectAll}
                  className="h-4 w-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-600">
                  Sélectionner tout ({filteredReservations.length})
                </span>
              </div>
              <div className="text-sm text-gray-500">
                Tri: Priorité ↑ • Date expiration ↑
              </div>
            </div>

            {filteredReservations.map((reservation) => {
              const statusConfig = STATUS_CONFIG[reservation.statut];
              const priorityConfig =
                PRIORITY_CONFIG[
                  reservation.priorite as keyof typeof PRIORITY_CONFIG
                ] || PRIORITY_CONFIG[3];
              const timeRemaining = getTimeRemaining(
                reservation.dateExpiration
              );
              const StatusIcon = statusConfig.icon;
              const PriorityIcon = priorityConfig.icon;
              const isExpanded = expandedReservation === reservation.id;
              const isSelected = selectedReservations.has(reservation.id);

              return (
                <div
                  key={reservation.id}
                  className={cn(
                    "bg-white rounded-xl border transition-all duration-200",
                    "hover:shadow-sm hover:border-gray-300",
                    isSelected
                      ? "border-purple-300 bg-purple-50"
                      : "border-gray-200",
                    isExpanded && "border-purple-300 bg-purple-50/50",
                    timeRemaining.urgent && "border-red-200 bg-red-50/30"
                  )}
                >
                  <div className="flex items-start justify-between p-4">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelection(reservation.id)}
                        className="h-4 w-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500 mt-1"
                      />

                      <div
                        className={cn(
                          "p-2 rounded-lg shrink-0",
                          statusConfig.bgColor,
                          statusConfig.color
                        )}
                      >
                        <StatusIcon className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900 truncate">
                            {reservation.ouvrage?.titre ||
                              "Titre non disponible"}
                          </h3>
                          <div className="flex items-center gap-1">
                            <span
                              className={cn(
                                "text-xs px-2 py-0.5 rounded",
                                statusConfig.bgColor,
                                statusConfig.color
                              )}
                            >
                              {statusConfig.label}
                            </span>
                            <span
                              className={cn(
                                "text-xs px-2 py-0.5 rounded flex items-center gap-1",
                                priorityConfig.color
                              )}
                            >
                              <PriorityIcon className="w-3 h-3" />
                              {priorityConfig.label}
                            </span>
                            {timeRemaining.urgent && (
                              <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-700">
                                {timeRemaining.text}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-sm text-gray-600 mb-2">
                          {reservation.ouvrage?.auteur} • Réservé par{" "}
                          {reservation.utilisateur?.prenom}{" "}
                          {reservation.utilisateur?.nom}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Réservé:{" "}
                            {formatDateTime(reservation.dateReservation)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Expire: {formatDateTime(reservation.dateExpiration)}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {reservation.utilisateur?.qualite?.replace(
                              /_/g,
                              " "
                            )}
                          </span>
                          {reservation.dateNotification && (
                            <span className="flex items-center gap-1">
                              <Bell className="w-3 h-3" />
                              Notifié:{" "}
                              {formatRelativeTime(reservation.dateNotification)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-3">
                      {reservation.statut === "ACTIVE" &&
                        !timeRemaining.urgent && (
                          <button
                            className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNotify(reservation.id);
                            }}
                            title="Envoyer rappel"
                          >
                            <Bell className="w-4 h-4" />
                          </button>
                        )}
                      <button
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDetails(reservation.id);
                        }}
                        title="Détails"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-200 pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <div className="text-gray-600 mb-1">Ouvrage</div>
                          <div className="space-y-1">
                            <div className="font-medium">
                              ISBN:{" "}
                              {reservation.ouvrage?.isbn || "Non disponible"}
                            </div>
                            <div className="text-gray-700">
                              Édition:{" "}
                              {reservation.ouvrage?.edition || "Non spécifiée"}
                            </div>
                            <div className="text-gray-700">
                              Année: {reservation.ouvrage?.anneePublication}
                            </div>
                            <div className="text-gray-700">
                              Cote: {reservation.ouvrage?.cote || "Non classé"}
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="text-gray-600 mb-1">Utilisateur</div>
                          <div className="space-y-1">
                            <div className="font-medium">
                              {reservation.utilisateur?.email}
                            </div>
                            <div className="text-gray-700">
                              Téléphone:{" "}
                              {reservation.utilisateur?.telephone ||
                                "Non renseigné"}
                            </div>
                            <div className="text-gray-700">
                              Département:{" "}
                              {reservation.utilisateur?.departement ||
                                "Non spécifié"}
                            </div>
                            <div className="text-gray-700">
                              Matricule:{" "}
                              {reservation.utilisateur?.matricule ||
                                "Non attribué"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="text-gray-600 mb-2">
                          Canaux de notification
                        </div>
                        <div className="flex items-center gap-3">
                          {(
                            [
                              "email",
                              "sms",
                              "dashboard",
                            ] as NotificationChannel[]
                          ).map((channel) => {
                            const isActive =
                              notificationChannels.includes(channel);
                            const icons = {
                              email: Mail,
                              sms: MessageSquare,
                              dashboard: Bell,
                            };
                            const Icon = icons[channel];

                            return (
                              <button
                                key={channel}
                                onClick={() => {
                                  const newChannels = isActive
                                    ? notificationChannels.filter(
                                        (c) => c !== channel
                                      )
                                    : [...notificationChannels, channel];
                                  setNotificationChannels(newChannels);
                                }}
                                className={cn(
                                  "px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center gap-2",
                                  isActive
                                    ? "bg-purple-100 text-purple-700 border border-purple-200"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                )}
                              >
                                <Icon className="w-4 h-4" />
                                {channel === "email" && "Email"}
                                {channel === "sms" && "SMS"}
                                {channel === "dashboard" && "Dashboard"}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {reservation.statut === "ACTIVE" && (
                          <>
                            <button
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition-colors"
                              onClick={() => handleSatisfy(reservation.id)}
                            >
                              <CheckCircle className="w-4 h-4" />
                              Marquer comme satisfaite
                            </button>

                            <button
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors"
                              onClick={() => handleNotify(reservation.id)}
                            >
                              <Send className="w-4 h-4" />
                              Envoyer notification
                            </button>
                          </>
                        )}

                        {reservation.statut !== "ANNULEE" &&
                          reservation.statut !== "EXPIREE" && (
                            <button
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                              onClick={() => handleCancel(reservation.id)}
                            >
                              <XCircle className="w-4 h-4" />
                              Annuler la réservation
                            </button>
                          )}

                        <button
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                          onClick={() =>
                            window.open(
                              `/reservations/${reservation.id}`,
                              "_blank"
                            )
                          }
                        >
                          <Eye className="w-4 h-4" />
                          Voir fiche complète
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      {filteredReservations.length > 0 && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            Affichage de {filteredReservations.length} réservation
            {filteredReservations.length > 1 ? "s" : ""}
            {reservations.length > limit && ` sur ${reservations.length}`}
          </div>

          <button
            className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
            onClick={() => (window.location.href = "/reservations")}
          >
            Voir toutes les réservations
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
