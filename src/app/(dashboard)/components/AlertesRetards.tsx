// src/app/(dashboard)/components/AlertsRetards.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  Clock,
  User,
  BookOpen,
  Calendar,
  Bell,
  CheckCircle,
  XCircle,
  MoreVertical,
  Eye,
  ChevronRight,
  RefreshCw,
  TrendingUp,
  DollarSign,
} from "lucide-react";
import { cn, formatRelativeTime, formatDate } from "@/lib/utils";
import type { EmpruntType } from "@/types/bibliotheque";
import type { PenaliteType } from "@/types/bibliotheque";
import { QualiteUtilisateur } from "@prisma/client";

type AlertType =
  | "RETARD"
  | "PENALITE"
  | "RESERVATION"
  | "MAINTENANCE"
  | "BUDGET"
  | "SECURITE";
type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type AlertStatus = "UNREAD" | "READ" | "RESOLVED" | "ARCHIVED";

interface AlertItem {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  relatedId?: string; // ID de l'emprunt, pénalité, etc.
  relatedType?:
    | "EMPRUNT"
    | "PENALITE"
    | "RESERVATION"
    | "COMMANDE"
    | "ABONNEMENT";
  userId?: string;
  userName?: string;
  userQualite?: QualiteUtilisateur;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  actions?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "secondary" | "danger";
  }[];
}

interface AlertsRetardsProps {
  /** Alerts personnalisées (optionnel) */
  alerts?: AlertItem[];

  /** Emprunts en retard (optionnel) */
  empruntsEnRetard?: EmpruntType[];

  /** Pénalités impayées (optionnel) */
  penalitesImpayees?: PenaliteType[];

  /** Filtre par type d'alerte */
  filterByType?: AlertType | "ALL";

  /** Filtre par sévérité */
  filterBySeverity?: AlertSeverity | "ALL";

  /** Limite d'affichage */
  limit?: number;

  /** Qualité de l'utilisateur pour les permissions */
  userQualite?: QualiteUtilisateur;

  /** Indicateur de chargement */
  isLoading?: boolean;

  /** Fonction de rafraîchissement */
  onRefresh?: () => void;

  /** Fonction de clic sur une alerte */
  onAlertClick?: (alert: AlertItem) => void;

  /** Fonction de résolution d'alerte */
  onResolveAlert?: (alertId: string) => Promise<void>;

  /** Afficher les statistiques */
  showStats?: boolean;

  /** Titre personnalisé */
  title?: string;

  /** ClassName personnalisé */
  className?: string;

  /** Mode compact */
  compact?: boolean;
}

// Données mockées pour le développement
const MOCK_ALERTS: AlertItem[] = [
  {
    id: "alert-001",
    type: "RETARD",
    severity: "HIGH",
    status: "UNREAD",
    title: "Emprunt en retard critique",
    description:
      "L'ouvrage 'Économie Monétaire et Bancaire' n'a pas été retourné depuis 15 jours",
    relatedId: "emp-002",
    relatedType: "EMPRUNT",
    userId: "usr-002",
    userName: "Paul Martin",
    userQualite: QualiteUtilisateur.ETUDIANT,
    dueDate: new Date("2025-12-19"),
    createdAt: new Date("2025-12-20T09:00:00"),
    updatedAt: new Date("2025-12-20T09:00:00"),
    actions: [
      {
        label: "Voir détails",
        onClick: () => console.log("Voir détails alert-001"),
        variant: "primary",
      },
      {
        label: "Envoyer rappel",
        onClick: () => console.log("Envoyer rappel alert-001"),
        variant: "secondary",
      },
    ],
  },
  {
    id: "alert-002",
    type: "PENALITE",
    severity: "MEDIUM",
    status: "UNREAD",
    title: "Pénalité impayée",
    description:
      "Pénalité de retard de 7.5 USD en attente de paiement depuis 10 jours",
    relatedId: "pen-001",
    relatedType: "PENALITE",
    userId: "usr-003",
    userName: "Services Entreprise Conseil",
    userQualite: QualiteUtilisateur.EMPLOYEUR,
    dueDate: new Date("2025-12-15"),
    createdAt: new Date("2025-12-16T14:30:00"),
    updatedAt: new Date("2025-12-16T14:30:00"),
    actions: [
      {
        label: "Voir pénalité",
        onClick: () => console.log("Voir pénalité alert-002"),
        variant: "primary",
      },
      {
        label: "Envoyer facture",
        onClick: () => console.log("Envoyer facture alert-002"),
        variant: "secondary",
      },
    ],
  },
  {
    id: "alert-003",
    type: "RESERVATION",
    severity: "LOW",
    status: "READ",
    title: "Réservation expirant bientôt",
    description:
      "La réservation pour 'La Gestion des Risques Bancaires' expire dans 24h",
    relatedId: "res-001",
    relatedType: "RESERVATION",
    userId: "usr-001",
    userName: "Jean Dupont",
    userQualite: QualiteUtilisateur.AGENT_BCC,
    dueDate: new Date("2025-12-22T09:30:00"),
    createdAt: new Date("2025-12-20T16:45:00"),
    updatedAt: new Date("2025-12-20T16:45:00"),
    actions: [
      {
        label: "Prolonger",
        onClick: () => console.log("Prolonger réservation alert-003"),
        variant: "primary",
      },
    ],
  },
  {
    id: "alert-004",
    type: "BUDGET",
    severity: "CRITICAL",
    status: "UNREAD",
    title: "Seuil budgétaire atteint",
    description:
      "La ligne 'Acquisitions monographies' a atteint 92% du budget alloué",
    relatedId: "bud-001",
    relatedType: "COMMANDE",
    createdAt: new Date("2025-12-21T10:15:00"),
    updatedAt: new Date("2025-12-21T10:15:00"),
    actions: [
      {
        label: "Voir budget",
        onClick: () => console.log("Voir budget alert-004"),
        variant: "primary",
      },
      {
        label: "Alerter direction",
        onClick: () => console.log("Alerter direction alert-004"),
        variant: "danger",
      },
    ],
  },
  {
    id: "alert-005",
    type: "MAINTENANCE",
    severity: "MEDIUM",
    status: "READ",
    title: "Contrôle de conservation requis",
    description:
      "5 exemplaires nécessitent un contrôle de conservation cette semaine",
    createdAt: new Date("2025-12-19T11:20:00"),
    updatedAt: new Date("2025-12-19T11:20:00"),
    actions: [
      {
        label: "Planifier contrôle",
        onClick: () => console.log("Planifier contrôle alert-005"),
        variant: "primary",
      },
    ],
  },
];

// Configuration des types d'alertes
const ALERT_TYPE_CONFIG: Record<
  AlertType,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    bgColor: string;
  }
> = {
  RETARD: {
    label: "Retard",
    icon: Clock,
    color: "text-red-600",
    bgColor: "bg-red-100",
  },
  PENALITE: {
    label: "Pénalité",
    icon: DollarSign,
    color: "text-amber-600",
    bgColor: "bg-amber-100",
  },
  RESERVATION: {
    label: "Réservation",
    icon: Calendar,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
  },
  MAINTENANCE: {
    label: "Maintenance",
    icon: BookOpen,
    color: "text-purple-600",
    bgColor: "bg-purple-100",
  },
  BUDGET: {
    label: "Budget",
    icon: TrendingUp,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
  },
  SECURITE: {
    label: "Sécurité",
    icon: AlertTriangle,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
  },
};

// Configuration des sévérités
const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    label: string;
    color: string;
    bgColor: string;
    priority: number;
  }
> = {
  LOW: {
    label: "Basse",
    color: "text-gray-600",
    bgColor: "bg-gray-100",
    priority: 1,
  },
  MEDIUM: {
    label: "Moyenne",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    priority: 2,
  },
  HIGH: {
    label: "Haute",
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    priority: 3,
  },
  CRITICAL: {
    label: "Critique",
    color: "text-red-600",
    bgColor: "bg-red-100",
    priority: 4,
  },
};

// Configuration des statuts
const STATUS_CONFIG: Record<
  AlertStatus,
  {
    label: string;
    color: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  UNREAD: {
    label: "Non lu",
    color: "text-blue-600",
    icon: Bell,
  },
  READ: {
    label: "Lu",
    color: "text-gray-600",
    icon: Eye,
  },
  RESOLVED: {
    label: "Résolu",
    color: "text-green-600",
    icon: CheckCircle,
  },
  ARCHIVED: {
    label: "Archivé",
    color: "text-gray-400",
    icon: XCircle,
  },
};

// Composant Skeleton
const AlertsSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="flex items-center space-x-3 p-3 bg-white rounded-xl border border-gray-200 animate-pulse"
      >
        <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
      </div>
    ))}
  </div>
);

// Composant vide
const EmptyState = () => (
  <div className="text-center py-8">
    <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-3" />
    <h3 className="text-gray-500 font-medium mb-1">Aucune alerte</h3>
    <p className="text-gray-400 text-sm">Toutes les opérations sont à jour</p>
  </div>
);

// Composant de statistiques
const AlertStats = ({ alerts }: { alerts: AlertItem[] }) => {
  const stats = {
    total: alerts.length,
    unread: alerts.filter((a) => a.status === "UNREAD").length,
    highSeverity: alerts.filter(
      (a) => a.severity === "HIGH" || a.severity === "CRITICAL"
    ).length,
    retards: alerts.filter((a) => a.type === "RETARD").length,
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <div className="bg-white p-3 rounded-xl border border-gray-200">
        <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        <div className="text-xs text-gray-500">Total alertes</div>
      </div>
      <div className="bg-blue-50 p-3 rounded-xl border border-blue-200">
        <div className="text-2xl font-bold text-blue-700">{stats.unread}</div>
        <div className="text-xs text-blue-600">Non lues</div>
      </div>
      <div className="bg-red-50 p-3 rounded-xl border border-red-200">
        <div className="text-2xl font-bold text-red-700">
          {stats.highSeverity}
        </div>
        <div className="text-xs text-red-600">Prioritaires</div>
      </div>
      <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
        <div className="text-2xl font-bold text-amber-700">{stats.retards}</div>
        <div className="text-xs text-amber-600">Retards</div>
      </div>
    </div>
  );
};

export default function AlertsRetards({
  alerts = MOCK_ALERTS,
  empruntsEnRetard = [],
  filterByType = "ALL",
  filterBySeverity = "ALL",
  limit = 10,
  isLoading = false,
  onRefresh,
  onResolveAlert,
  showStats = true,
  title = "Alertes & Retards",
  className,
  compact = false,
}: AlertsRetardsProps) {
  const [activeFilter, setActiveFilter] = useState<AlertType | "ALL">(
    filterByType
  );
  const [activeSeverity, setActiveSeverity] = useState<AlertSeverity | "ALL">(
    filterBySeverity
  );
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);
  const [selectedAlerts, setSelectedAlerts] = useState<Set<string>>(new Set());

  // CORRECTION ICI : Utiliser une fonction pour Date.now()
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    // Pour mettre à jour l'heure toutes les minutes si nécessaire
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Mettre à jour toutes les minutes

    return () => clearInterval(interval);
  }, []);

  // Fusionner les données
  const allAlerts = React.useMemo(() => {
    const merged = [...alerts];

    // Ajouter les emprunts en retard comme alertes (avec gardes pour champs optionnels)
    empruntsEnRetard.forEach((emprunt, index) => {
      const dateRetour = emprunt.dateRetourPrevue ?? new Date();

      // CORRECTION : Utilisation de currentTime au lieu de Date.now()
      const daysOverdue = Math.floor(
        (currentTime - dateRetour.getTime()) / (1000 * 60 * 60 * 24)
      );

      const user = emprunt.utilisateur ?? null;
      const userName = user
        ? `${user.prenom ?? ""} ${user.nom ?? ""}`.trim() || "—"
        : "—";
      const userQualite = user?.qualite ?? undefined;

      const exemplaire = emprunt.exemplaire ?? null;
      const ouvrage = exemplaire?.ouvrage ?? null;
      const titre = ouvrage?.titre ?? "—";

      merged.push({
        id: `auto-retard-${index}`,
        type: "RETARD" as const,
        severity:
          daysOverdue > 7 ? "CRITICAL" : daysOverdue > 3 ? "HIGH" : "MEDIUM",
        status: "UNREAD" as const,
        title: `Emprunt en retard de ${daysOverdue} jour${
          daysOverdue > 1 ? "s" : ""
        }`,
        description: `${titre} - ${userName}`,
        relatedId: emprunt.id,
        relatedType: "EMPRUNT",
        userId: emprunt.utilisateurId,
        userName,
        userQualite: userQualite as QualiteUtilisateur | undefined,
        dueDate: emprunt.dateRetourPrevue,
        createdAt: new Date(),
        updatedAt: new Date(),
        actions: [
          {
            label: "Voir emprunt",
            onClick: () => console.log(`Voir emprunt ${emprunt.id}`),
            variant: "primary" as const,
          },
        ],
      });
    });

    return merged;
  }, [alerts, empruntsEnRetard, currentTime]);

  // Filtrer les alertes
  const filteredAlerts = React.useMemo(() => {
    let filtered = [...allAlerts];

    // Filtrer par type
    if (activeFilter !== "ALL") {
      filtered = filtered.filter((alert) => alert.type === activeFilter);
    }

    // Filtrer par sévérité
    if (activeSeverity !== "ALL") {
      filtered = filtered.filter((alert) => alert.severity === activeSeverity);
    }

    // Trier par priorité et date
    filtered.sort((a, b) => {
      const priorityDiff =
        SEVERITY_CONFIG[b.severity].priority -
        SEVERITY_CONFIG[a.severity].priority;
      if (priorityDiff !== 0) return priorityDiff;

      const statusDiff =
        a.status === "UNREAD" ? -1 : b.status === "UNREAD" ? 1 : 0;
      if (statusDiff !== 0) return statusDiff;

      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    // Limiter
    return filtered.slice(0, limit);
  }, [allAlerts, activeFilter, activeSeverity, limit]);

  // Toggle sélection alerte
  const toggleAlertSelection = (alertId: string) => {
    const newSelected = new Set(selectedAlerts);
    if (newSelected.has(alertId)) {
      newSelected.delete(alertId);
    } else {
      newSelected.add(alertId);
    }
    setSelectedAlerts(newSelected);
  };

  // Toggle détails alerte
  const toggleAlertDetails = (alertId: string) => {
    setExpandedAlert(expandedAlert === alertId ? null : alertId);
  };

  // Marquer comme lu
  const markAsRead = (alertId: string) => {
    // Ici, appeler API pour mettre à jour le statut
    console.log(`Marquer comme lu: ${alertId}`);
    if (onResolveAlert) {
      onResolveAlert(alertId);
    }
  };

  // Résoudre plusieurs alertes
  const resolveSelected = () => {
    selectedAlerts.forEach((alertId) => {
      markAsRead(alertId);
    });
    setSelectedAlerts(new Set());
  };

  // Statistiques
  const stats = React.useMemo(() => {
    const total = allAlerts.length;
    const unread = allAlerts.filter((a) => a.status === "UNREAD").length;
    const highPriority = allAlerts.filter(
      (a) => a.severity === "HIGH" || a.severity === "CRITICAL"
    ).length;
    const retards = allAlerts.filter((a) => a.type === "RETARD").length;

    return { total, unread, highPriority, retards };
  }, [allAlerts]);

  // État de chargement
  if (isLoading) {
    return (
      <div
        className={cn(
          "bg-white rounded-2xl border border-gray-200 p-6",
          className
        )}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <div className="h-8 w-20 bg-gray-200 rounded"></div>
        </div>
        <AlertsSkeleton />
      </div>
    );
  }

  // État vide
  if (filteredAlerts.length === 0) {
    return (
      <div
        className={cn(
          "bg-white rounded-2xl border border-gray-200 p-6",
          className
        )}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              Rafraîchir
            </button>
          )}
        </div>
        {showStats && <AlertStats alerts={allAlerts} />}
        <EmptyState />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-gray-200 p-6",
        className
      )}
    >
      {/* En-tête avec actions */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
            <span
              className={cn(
                "px-2 py-0.5 rounded-full",
                stats.unread > 0
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-600"
              )}
            >
              {stats.unread} non lu{stats.unread > 1 ? "s" : ""}
            </span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full",
                stats.highPriority > 0
                  ? "bg-red-100 text-red-700"
                  : "bg-gray-100 text-gray-600"
              )}
            >
              {stats.highPriority} prioritaire
              {stats.highPriority > 1 ? "s" : ""}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Actions groupées */}
          {selectedAlerts.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {selectedAlerts.size} sélectionné
                {selectedAlerts.size > 1 ? "s" : ""}
              </span>
              <button
                onClick={resolveSelected}
                className="px-3 py-1.5 text-sm bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition-colors flex items-center gap-1"
              >
                <CheckCircle className="w-4 h-4" />
                Résoudre
              </button>
            </div>
          )}

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Rafraîchir"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Statistiques */}
      {showStats && !compact && <AlertStats alerts={allAlerts} />}

      {/* Filtres */}
      {!compact && (
        <div className="mb-6">
          <div className="flex flex-wrap gap-2 mb-3 overflow-hidden">
            {/* Filtres par type - LIMITÉ À 4 BOUTONS VISIBLES */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 flex-wrap max-w-full">
              <button
                onClick={() => setActiveFilter("ALL")}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap",
                  activeFilter === "ALL"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                Tous
              </button>
              {Object.entries(ALERT_TYPE_CONFIG)
                .filter(([type]) => {
                  // Filtrer pour ne montrer que les types qui ont des alertes
                  const count = allAlerts.filter((a) => a.type === type).length;
                  return count > 0;
                })
                .slice(0, 4) // Limiter à 4 boutons maximum (Tous + 3 types)
                .map(([type, config]) => {
                  const count = allAlerts.filter((a) => a.type === type).length;

                  return (
                    <button
                      key={type}
                      onClick={() => setActiveFilter(type as AlertType)}
                      className={cn(
                        "px-3 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1 whitespace-nowrap",
                        activeFilter === type
                          ? "bg-white text-gray-900 shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      )}
                    >
                      <config.icon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{config.label}</span>
                      <span
                        className={cn(
                          "text-xs px-1 rounded shrink-0",
                          activeFilter === type ? "bg-gray-100" : "bg-gray-200"
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Filtres par sévérité - TOUJOURS AFFICHÉS */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 flex-wrap">
              <button
                onClick={() => setActiveSeverity("ALL")}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap",
                  activeSeverity === "ALL"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                Toutes
              </button>
              {Object.entries(SEVERITY_CONFIG).map(([severity, config]) => {
                const count = allAlerts.filter(
                  (a) => a.severity === severity
                ).length;
                if (count === 0) return null;

                return (
                  <button
                    key={severity}
                    onClick={() => setActiveSeverity(severity as AlertSeverity)}
                    className={cn(
                      "px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap",
                      activeSeverity === severity
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    )}
                  >
                    {config.label}
                    <span
                      className={cn(
                        "text-xs px-1 rounded ml-1",
                        activeSeverity === severity
                          ? "bg-gray-100"
                          : "bg-gray-200"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Liste des alertes */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const typeConfig = ALERT_TYPE_CONFIG[alert.type];
          const severityConfig = SEVERITY_CONFIG[alert.severity];
          const statusConfig = STATUS_CONFIG[alert.status];
          const TypeIcon = typeConfig.icon;
          const StatusIcon = statusConfig.icon;
          const isExpanded = expandedAlert === alert.id;
          const isSelected = selectedAlerts.has(alert.id);
          const isOverdue =
            alert.dueDate && currentTime > alert.dueDate.getTime(); // CORRECTION : Utilisation de currentTime

          return (
            <div
              key={alert.id}
              className={cn(
                "group cursor-pointer transition-all duration-200",
                "border rounded-xl hover:border-gray-300 hover:shadow-sm",
                alert.status === "UNREAD"
                  ? "border-blue-200 bg-blue-50/30"
                  : "border-gray-200",
                alert.severity === "CRITICAL"
                  ? "border-red-300 bg-red-50/50"
                  : "",
                alert.severity === "HIGH"
                  ? "border-amber-200 bg-amber-50/30"
                  : "",
                isSelected && "border-blue-300 bg-blue-50",
                isExpanded && "border-blue-300 bg-blue-50/50"
              )}
            >
              {/* Ligne principale */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {/* Sélection */}
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleAlertSelection(alert.id);
                    }}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    onClick={(e) => e.stopPropagation()}
                  />

                  {/* Icône type */}
                  <div
                    className={cn(
                      "p-2 rounded-lg",
                      typeConfig.bgColor,
                      typeConfig.color,
                      "shrink-0"
                    )}
                  >
                    <TypeIcon className="w-4 h-4" />
                  </div>

                  {/* Informations principales */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-900 truncate">
                        {alert.title}
                      </h4>
                      <div className="flex items-center gap-1">
                        <span
                          className={cn(
                            "text-xs px-1.5 py-0.5 rounded",
                            severityConfig.bgColor,
                            severityConfig.color
                          )}
                        >
                          {severityConfig.label}
                        </span>
                        <StatusIcon
                          className={cn("w-3 h-3", statusConfig.color)}
                        />
                      </div>
                    </div>

                    <div className="text-sm text-gray-600 truncate mt-1">
                      {alert.description}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      {alert.userName && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {alert.userName}
                          {alert.userQualite && (
                            <span className="text-gray-400">
                              ({alert.userQualite.replace(/_/g, " ")})
                            </span>
                          )}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatRelativeTime(alert.createdAt)}
                      </span>
                      {alert.dueDate && (
                        <span
                          className={cn(
                            "flex items-center gap-1",
                            isOverdue
                              ? "text-red-600 font-medium"
                              : "text-gray-500"
                          )}
                        >
                          <Clock className="w-3 h-3" />
                          {isOverdue
                            ? "Échéance dépassée"
                            : `Échéance: ${formatDate(alert.dueDate, {
                                day: "numeric",
                                month: "short",
                              })}`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions rapides */}
                <div className="flex items-center gap-2 ml-3">
                  {alert.status === "UNREAD" && (
                    <button
                      className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(alert.id);
                      }}
                      title="Marquer comme lu"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAlertDetails(alert.id);
                    }}
                    title="Détails"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Détails dépliants */}
              {isExpanded && (
                <div className="px-3 pb-3 border-t border-gray-200 pt-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                    <div>
                      <div className="text-gray-600 mb-1">Type</div>
                      <div className="font-medium flex items-center gap-2">
                        <div className={cn("p-1 rounded", typeConfig.bgColor)}>
                          <TypeIcon
                            className={cn("w-3 h-3", typeConfig.color)}
                          />
                        </div>
                        {typeConfig.label}
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-600 mb-1">Sévérité</div>
                      <div className="font-medium">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded text-xs",
                            severityConfig.bgColor,
                            severityConfig.color
                          )}
                        >
                          {severityConfig.label}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-600 mb-1">Statut</div>
                      <div className="font-medium flex items-center gap-2">
                        <StatusIcon
                          className={cn("w-3 h-3", statusConfig.color)}
                        />
                        {statusConfig.label}
                      </div>
                    </div>

                    <div>
                      <div className="text-gray-600 mb-1">Date de création</div>
                      <div className="font-medium">
                        {formatDate(alert.createdAt, {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions disponibles */}
                  {alert.actions && alert.actions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-gray-200">
                      {alert.actions.map((action, index) => (
                        <button
                          key={index}
                          onClick={(e) => {
                            e.stopPropagation();
                            action.onClick();
                          }}
                          className={cn(
                            "px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center gap-1",
                            action.variant === "danger"
                              ? "bg-red-100 text-red-700 hover:bg-red-200"
                              : action.variant === "secondary"
                              ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                              : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                          )}
                        >
                          {action.label}
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pied de liste */}
      {filteredAlerts.length < allAlerts.length && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Affichage de {filteredAlerts.length} sur {allAlerts.length} alerte
              {allAlerts.length > 1 ? "s" : ""}
            </div>

            <button
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              onClick={() => (window.location.href = "/alertes")}
            >
              Voir toutes les alertes
              <span>→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
