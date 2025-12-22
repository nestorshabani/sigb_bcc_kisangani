// src/app/(dashboard)/components/GrilleStatsRapides.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  Download,
  Filter,
  BarChart3,
  Calendar,
  Users,
  BookOpen,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  MoreVertical,
  ChevronRight,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import { QualiteUtilisateur } from "@prisma/client";

export type StatItem = {
  /** Identifiant unique */
  id: string;

  /** Titre de la statistique */
  title: string;

  /** Valeur actuelle */
  value: number | string;

  /** Valeur précédente (pour calculer la variation) */
  previousValue?: number;

  /** Unité de mesure */
  unit?: string;

  /** Icône représentative */
  icon: React.ComponentType<{ className?: string }>;

  /** Couleur de la carte */
  color:
    | "blue"
    | "green"
    | "red"
    | "yellow"
    | "purple"
    | "indigo"
    | "pink"
    | "gray";

  /** Indicateur de tendance */
  trend?: {
    /** Valeur de la variation (pourcentage) */
    value: number;
    /** Type de tendance */
    type: "up" | "down" | "stable";
    /** Période de comparaison */
    period: "day" | "week" | "month" | "year" | "quarter";
    /** Label personnalisé */
    label?: string;
  };

  /** URL pour plus de détails */
  detailUrl?: string;

  /** Actions disponibles */
  actions?: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ComponentType<{ className?: string }>;
  }>;

  /** Indicateur de chargement */
  isLoading?: boolean;

  /** Indicateur d'erreur */
  error?: string;

  /** Date de dernière mise à jour */
  lastUpdated?: Date;

  /** Cible à atteindre (pour les KPI) */
  target?: number;

  /** Seuil d'alerte */
  alertThreshold?: {
    min?: number;
    max?: number;
    type: "warning" | "error" | "info";
    message: string;
  };

  /** Priorité d'affichage */
  priority?: "high" | "medium" | "low";

  /** Catégorie pour le filtrage */
  category?: string;
};

export type QuickStatsGridProps = {
  /** Tableau de statistiques */
  stats?: StatItem[];

  /** Mode d'affichage */
  mode?: "grid" | "list" | "compact" | "dashboard";

  /** Nombre de colonnes en mode grid */
  columns?: 2 | 3 | 4 | "auto";

  /** Indicateur de chargement global */
  isLoading?: boolean;

  /** Fonction de rafraîchissement */
  onRefresh?: () => Promise<void>;

  /** Fonction d'export */
  onExport?: (format: "csv" | "json" | "pdf") => void;

  /** Filtre par catégorie */
  categoryFilter?: string[];

  /** Qualité de l'utilisateur pour adapter l'affichage */
  userQualite?: QualiteUtilisateur;

  /** Intervalle de rafraîchissement automatique (en ms) */
  autoRefreshInterval?: number;

  /** Afficher les actions */
  showActions?: boolean;

  /** Titre de la section */
  title?: string;

  /** Description */
  description?: string;

  /** ClassName personnalisé */
  className?: string;

  /** Hauteur fixe */
  fixedHeight?: boolean;

  /** Variante de design */
  variant?: "default" | "modern" | "minimal" | "executive";

  /** Permettre la sélection multiple */
  selectable?: boolean;

  /** Événement de sélection */
  onSelectionChange?: (selectedIds: string[]) => void;
};

// Configuration des couleurs modernisées
const COLOR_CONFIG = {
  blue: {
    bg: "bg-gradient-to-br from-blue-50 to-blue-100/50",
    icon: "text-blue-600",
    text: "text-blue-900",
    border: "border-blue-200",
    trendUp: "text-blue-700",
    trendDown: "text-blue-400",
    gradient: "from-blue-500 to-blue-600",
    badge: "bg-blue-100 text-blue-800",
  },
  green: {
    bg: "bg-gradient-to-br from-green-50 to-emerald-100/50",
    icon: "text-green-600",
    text: "text-green-900",
    border: "border-green-200",
    trendUp: "text-green-700",
    trendDown: "text-green-400",
    gradient: "from-green-500 to-emerald-600",
    badge: "bg-green-100 text-green-800",
  },
  red: {
    bg: "bg-gradient-to-br from-red-50 to-rose-100/50",
    icon: "text-red-600",
    text: "text-red-900",
    border: "border-red-200",
    trendUp: "text-red-700",
    trendDown: "text-red-400",
    gradient: "from-red-500 to-rose-600",
    badge: "bg-red-100 text-red-800",
  },
  yellow: {
    bg: "bg-gradient-to-br from-amber-50 to-yellow-100/50",
    icon: "text-amber-600",
    text: "text-amber-900",
    border: "border-amber-200",
    trendUp: "text-amber-700",
    trendDown: "text-amber-400",
    gradient: "from-amber-500 to-yellow-600",
    badge: "bg-amber-100 text-amber-800",
  },
  purple: {
    bg: "bg-gradient-to-br from-purple-50 to-violet-100/50",
    icon: "text-purple-600",
    text: "text-purple-900",
    border: "border-purple-200",
    trendUp: "text-purple-700",
    trendDown: "text-purple-400",
    gradient: "from-purple-500 to-violet-600",
    badge: "bg-purple-100 text-purple-800",
  },
  indigo: {
    bg: "bg-gradient-to-br from-indigo-50 to-indigo-100/50",
    icon: "text-indigo-600",
    text: "text-indigo-900",
    border: "border-indigo-200",
    trendUp: "text-indigo-700",
    trendDown: "text-indigo-400",
    gradient: "from-indigo-500 to-indigo-600",
    badge: "bg-indigo-100 text-indigo-800",
  },
  pink: {
    bg: "bg-gradient-to-br from-pink-50 to-rose-100/50",
    icon: "text-pink-600",
    text: "text-pink-900",
    border: "border-pink-200",
    trendUp: "text-pink-700",
    trendDown: "text-pink-400",
    gradient: "from-pink-500 to-rose-600",
    badge: "bg-pink-100 text-pink-800",
  },
  gray: {
    bg: "bg-gradient-to-br from-gray-50 to-gray-100/50",
    icon: "text-gray-600",
    text: "text-gray-900",
    border: "border-gray-200",
    trendUp: "text-gray-700",
    trendDown: "text-gray-400",
    gradient: "from-gray-500 to-gray-600",
    badge: "bg-gray-100 text-gray-800",
  },
};

// Statistiques mockées modernisées selon le CDC BCC
const DEFAULT_STATS: StatItem[] = [
  {
    id: "stat-1",
    title: "Emprunts du mois",
    value: 347,
    previousValue: 298,
    unit: "prêts",
    icon: BookOpen,
    color: "blue",
    trend: {
      value: 16.4,
      type: "up",
      period: "month",
      label: "+49 vs mois dernier",
    },
    detailUrl: "/statistiques/emprunts",
    lastUpdated: new Date("2025-12-18T10:30:00"),
    priority: "high",
    category: "circulation",
  },
  {
    id: "stat-2",
    title: "Disponibilité",
    value: 94.3,
    previousValue: 92.1,
    unit: "%",
    icon: CheckCircle,
    color: "green",
    trend: {
      value: 2.4,
      type: "up",
      period: "month",
      label: "+2.2% vs mois dernier",
    },
    target: 95,
    alertThreshold: {
      min: 90,
      type: "warning",
      message: "Proche de l'objectif de 95%",
    },
    detailUrl: "/patrimoine/disponibilite",
    lastUpdated: new Date("2025-12-18T09:15:00"),
    priority: "high",
    category: "patrimoine",
  },
  {
    id: "stat-3",
    title: "Usagers actifs",
    value: 128,
    previousValue: 115,
    unit: "personnes",
    icon: Users,
    color: "purple",
    trend: {
      value: 11.3,
      type: "up",
      period: "month",
      label: "+13 vs mois dernier",
    },
    detailUrl: "/usagers",
    lastUpdated: new Date("2025-12-18T11:45:00"),
    priority: "medium",
    category: "usagers",
  },
  {
    id: "stat-4",
    title: "Retards actifs",
    value: 8,
    previousValue: 12,
    unit: "emprunts",
    icon: AlertTriangle,
    color: "red",
    trend: {
      value: -33.3,
      type: "down",
      period: "month",
      label: "-4 vs mois dernier",
    },
    detailUrl: "/circulation/retards",
    lastUpdated: new Date("2025-12-18T14:20:00"),
    priority: "high",
    category: "circulation",
  },
  {
    id: "stat-5",
    title: "Budget dépensé",
    value: 87450,
    previousValue: 79800,
    unit: "USD",
    icon: DollarSign,
    color: "indigo",
    trend: {
      value: 9.6,
      type: "up",
      period: "month",
      label: "+7,650 USD vs mois dernier",
    },
    alertThreshold: {
      max: 95000,
      type: "warning",
      message: "92% du budget utilisé",
    },
    detailUrl: "/budget",
    lastUpdated: new Date("2025-12-18T16:30:00"),
    priority: "medium",
    category: "finances",
  },
  {
    id: "stat-6",
    title: "Réservations",
    value: 23,
    previousValue: 19,
    unit: "en attente",
    icon: Calendar,
    color: "yellow",
    trend: {
      value: 21.1,
      type: "up",
      period: "week",
      label: "+4 vs semaine dernière",
    },
    detailUrl: "/circulation/reservations",
    lastUpdated: new Date("2025-12-18T08:45:00"),
    priority: "medium",
    category: "circulation",
  },
  {
    id: "stat-7",
    title: "Taux de rotation",
    value: 2.8,
    previousValue: 2.5,
    unit: "x",
    icon: TrendingUp,
    color: "green",
    trend: {
      value: 12.0,
      type: "up",
      period: "year",
      label: "+0.3 vs l'année dernière",
    },
    target: 2.5,
    detailUrl: "/statistiques/performance",
    lastUpdated: new Date("2025-12-17T15:20:00"),
    priority: "high",
    category: "performance",
  },
  {
    id: "stat-8",
    title: "Temps réponse",
    value: 1.2,
    previousValue: 1.4,
    unit: "secondes",
    icon: Clock,
    color: "blue",
    trend: {
      value: -14.3,
      type: "down",
      period: "month",
      label: "-0.2s vs mois dernier",
    },
    target: 1.5,
    detailUrl: "/systeme/performance",
    lastUpdated: new Date("2025-12-18T13:10:00"),
    priority: "medium",
    category: "performance",
  },
];

// Skeleton moderne
const StatSkeleton = () => (
  <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 p-5 animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <div className="h-4 bg-linear-to-r from-gray-200 to-gray-300 rounded w-2/5"></div>
      <div className="h-10 w-10 bg-gray-200 rounded-xl"></div>
    </div>
    <div className="h-8 bg-linear-to-r from-gray-200 to-gray-300 rounded w-3/5 mb-3"></div>
    <div className="h-3 bg-gray-200 rounded w-4/5"></div>
  </div>
);

// Badge de priorité
const PriorityBadge = ({ priority }: { priority: StatItem["priority"] }) => {
  const config = {
    high: { label: "Élevée", className: "bg-red-100 text-red-700" },
    medium: { label: "Moyenne", className: "bg-amber-100 text-amber-700" },
    low: { label: "Basse", className: "bg-blue-100 text-blue-700" },
  };

  const { label, className } = config[priority || "medium"];

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
};

// Composant de carte de statistique moderne
const StatCard = ({
  stat,
  mode = "grid",
  onClick,
  variant = "modern",
  isSelected = false,
  onSelect,
}: {
  stat: StatItem;
  mode: "grid" | "list" | "compact" | "dashboard";
  onClick?: () => void;
  variant?: QuickStatsGridProps["variant"];
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}) => {
  const colors = COLOR_CONFIG[stat.color];
  const Icon = stat.icon;
  const value =
    typeof stat.value === "number" ? formatNumber(stat.value) : stat.value;

  // Calculer la variation
  const getVariation = () => {
    if (!stat.previousValue || typeof stat.value !== "number") return null;

    const variation =
      ((parseFloat(stat.value.toString()) - stat.previousValue) /
        stat.previousValue) *
      100;
    return {
      value: Math.abs(variation).toFixed(1),
      type: variation > 0 ? "up" : variation < 0 ? "down" : "stable",
      isPositive: variation > 0,
      raw: variation,
    };
  };

  const variation = getVariation();
  const hasAlert =
    stat.alertThreshold &&
    typeof stat.value === "number" &&
    ((stat.alertThreshold.min !== undefined &&
      stat.value < stat.alertThreshold.min) ||
      (stat.alertThreshold.max !== undefined &&
        stat.value > stat.alertThreshold.max));

  // Formater la date
  const formatLastUpdated = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));

    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes}min`;
    if (minutes < 1440) return `Il y a ${Math.floor(minutes / 60)}h`;
    return `Le ${date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    })}`;
  };

  if (stat.isLoading) {
    return <StatSkeleton />;
  }

  return (
    <div
      className={cn(
        "group relative cursor-pointer transition-all duration-300",
        "rounded-2xl border backdrop-blur-sm",
        colors.bg,
        colors.border,
        mode === "compact" ? "p-3" : "p-5",
        hasAlert
          ? "border-2 border-red-300 shadow-lg shadow-red-100/50"
          : "border",
        isSelected && "ring-2 ring-blue-500 ring-offset-2",
        variant === "modern" && "shadow-sm hover:shadow-xl",
        variant === "minimal" && "shadow-none hover:shadow-md",
        variant === "executive" &&
          "border-t-4 border-t-opacity-50 hover:border-t-opacity-100",
        "hover:-translate-y-1 hover:scale-[1.01]",
        "overflow-hidden",
        "before:absolute before:inset-0 before:bg-linear-to-br before:from-white/30 before:via-transparent before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-500"
      )}
      onClick={onClick}
    >
      {/* Sélection */}
      {onSelect && (
        <div className="absolute left-3 top-3 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(stat.id);
            }}
            className={cn(
              "w-5 h-5 rounded border-2 transition-all",
              isSelected
                ? "bg-blue-500 border-blue-500"
                : "bg-white/80 border-gray-300 hover:border-blue-400"
            )}
          >
            {isSelected && (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-sm" />
              </div>
            )}
          </button>
        </div>
      )}

      {/* Badge d'alerte */}
      {hasAlert && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="bg-linear-to-r from-red-500 to-rose-600 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
            <AlertTriangle className="w-3 h-3" />
            Alerte
          </div>
        </div>
      )}

      {/* Indicateur de priorité */}
      {stat.priority && mode !== "compact" && (
        <div className="absolute top-3 right-3 z-10">
          <PriorityBadge priority={stat.priority} />
        </div>
      )}

      {/* En-tête */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0 pr-8">
          <h3
            className={cn(
              "font-semibold truncate",
              mode === "compact" ? "text-sm" : "text-base",
              colors.text,
              "flex items-center gap-2"
            )}
          >
            {stat.title}
            {stat.priority === "high" && mode !== "compact" && (
              <Sparkles className="w-3 h-3 text-amber-500" />
            )}
          </h3>

          {mode !== "compact" && stat.lastUpdated && (
            <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              MAJ: {formatLastUpdated(stat.lastUpdated)}
            </div>
          )}
        </div>

        <div
          className={cn(
            "p-3 rounded-xl",
            mode === "compact" ? "p-2" : "p-3",
            "bg-white/80 border backdrop-blur-sm",
            colors.border,
            "shadow-sm group-hover:shadow-md transition-shadow"
          )}
        >
          <Icon
            className={cn(
              colors.icon,
              mode === "compact" ? "w-4 h-4" : "w-5 h-5",
              "group-hover:scale-110 transition-transform"
            )}
          />
        </div>
      </div>

      {/* Valeur principale */}
      <div className="mb-4">
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "font-bold tracking-tight",
              mode === "compact" ? "text-xl" : "text-3xl",
              colors.text,
              "drop-shadow-sm"
            )}
          >
            {value}
          </span>
          {stat.unit && (
            <span
              className={cn(
                "font-medium",
                mode === "compact" ? "text-sm" : "text-base",
                "text-gray-600"
              )}
            >
              {stat.unit}
            </span>
          )}
        </div>

        {/* Barre de progression pour les cibles */}
        {stat.target && mode !== "compact" && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-600 mb-2">
              <span className="flex items-center gap-1">
                <Target className="w-3 h-3" />
                Objectif: {formatNumber(stat.target)}
                {stat.unit}
              </span>
              <span className="font-semibold">
                {typeof stat.value === "number"
                  ? `${Math.round((stat.value / stat.target) * 100)}%`
                  : "-"}
              </span>
            </div>
            <div className="w-full bg-gray-200/50 rounded-full h-2 overflow-hidden">
              <div
                className={cn(
                  "h-2 rounded-full transition-all duration-700",
                  "bg-linear-to-r",
                  typeof stat.value === "number" && stat.value >= stat.target
                    ? "from-green-500 to-emerald-600"
                    : "from-amber-500 to-yellow-600"
                )}
                style={{
                  width:
                    typeof stat.value === "number"
                      ? `${Math.min((stat.value / stat.target) * 100, 100)}%`
                      : "0%",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Tendances et informations */}
      {mode !== "compact" && (
        <div className="space-y-3">
          {/* Variation avec indicateur visuel */}
          {variation && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "p-1.5 rounded-lg",
                    variation.isPositive
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  )}
                >
                  {variation.type === "up" ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : variation.type === "down" ? (
                    <TrendingDown className="w-4 h-4" />
                  ) : (
                    <Minus className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <span
                    className={cn(
                      "text-sm font-bold",
                      variation.isPositive ? "text-green-700" : "text-red-700"
                    )}
                  >
                    {variation.type === "up"
                      ? "+"
                      : variation.type === "down"
                      ? "-"
                      : ""}
                    {variation.value}%
                  </span>
                  <div className="text-xs text-gray-500">
                    vs{" "}
                    {stat.trend?.period === "day"
                      ? "hier"
                      : stat.trend?.period === "week"
                      ? "sem. dernière"
                      : stat.trend?.period === "month"
                      ? "mois dernier"
                      : stat.trend?.period === "quarter"
                      ? "trim. dernier"
                      : "année dernière"}
                  </div>
                </div>
              </div>

              {Math.abs(variation.raw) > 20 && (
                <div className="flex items-center gap-1 text-amber-600 text-xs">
                  <Zap className="w-3 h-3" />
                  Significatif
                </div>
              )}
            </div>
          )}

          {/* Message d'alerte amélioré */}
          {hasAlert && stat.alertThreshold && (
            <div className="text-sm bg-linear-to-r from-red-50 to-rose-50 text-red-800 px-3 py-2 rounded-lg border border-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="flex-1">{stat.alertThreshold.message}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          )}

          {/* Actions rapides améliorées */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-200/50">
            <div className="flex items-center gap-3">
              {stat.detailUrl && (
                <button
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-2 font-medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(stat.detailUrl, "_blank");
                  }}
                >
                  <Eye className="w-4 h-4" />
                  Détails
                </button>
              )}

              {stat.category && (
                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                  {stat.category}
                </span>
              )}
            </div>

            {stat.actions && stat.actions.length > 0 && (
              <div className="flex items-center gap-1">
                {stat.actions.slice(0, 2).map((action, idx) => (
                  <button
                    key={idx}
                    className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      action.onClick();
                    }}
                    title={action.label}
                  >
                    {action.icon ? (
                      <action.icon className="w-4 h-4" />
                    ) : (
                      action.label.charAt(0)
                    )}
                  </button>
                ))}
                {stat.actions.length > 2 && (
                  <button className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Composant principal modernisé
export default function QuickStatsGrid({
  stats = DEFAULT_STATS,
  mode = "grid",
  columns = 4,
  isLoading = false,
  onRefresh,
  onExport,
  categoryFilter,
  autoRefreshInterval = 300000,
  showActions = true,
  title = "Tableau de Bord Exécutif",
  description = "Indicateurs de performance clés - BCC Kisangani",
  className,
  fixedHeight = false,
  variant = "modern",
  selectable = false,
  onSelectionChange,
}: QuickStatsGridProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filteredStats, setFilteredStats] = useState<StatItem[]>(stats);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filtrer les statistiques
  useEffect(() => {
    if (categoryFilter && categoryFilter.length > 0) {
      setFilteredStats(
        stats.filter((stat) =>
          categoryFilter.some(
            (filter) =>
              stat.title.toLowerCase().includes(filter.toLowerCase()) ||
              stat.category?.toLowerCase().includes(filter.toLowerCase())
          )
        )
      );
    } else {
      setFilteredStats(stats);
    }
  }, [stats, categoryFilter]);

  // Gérer le rafraîchissement
  const handleRefresh = useCallback(async () => {
    if (!onRefresh || isRefreshing) return;

    setIsRefreshing(true);
    try {
      await onRefresh();
      setLastRefresh(new Date());
    } catch (error) {
      console.error("Erreur lors du rafraîchissement:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh, isRefreshing]);

  // Rafraîchissement automatique
  useEffect(() => {
    if (autoRefreshInterval <= 0 || !onRefresh) return;

    const interval = setInterval(async () => {
      await handleRefresh();
    }, autoRefreshInterval);

    return () => clearInterval(interval);
  }, [autoRefreshInterval, onRefresh, handleRefresh]);

  // Gérer la sélection
  const handleSelect = (id: string) => {
    if (!selectable) return;

    const newSelectedIds = selectedIds.includes(id)
      ? selectedIds.filter((selectedId) => selectedId !== id)
      : [...selectedIds, id];

    setSelectedIds(newSelectedIds);
    onSelectionChange?.(newSelectedIds);
  };

  // Gérer l'export
  const handleExport = (format: "csv" | "json" | "pdf") => {
    if (onExport) {
      onExport(format);
    } else {
      const data = selectable
        ? stats.filter((stat) => selectedIds.includes(stat.id))
        : stats;
      console.log(`Export ${format}:`, data);
    }
  };

  // Déterminer la grille
  const gridClasses = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    auto: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
  };

  if (isLoading) {
    const skeletonCount = columns === "auto" ? 5 : columns * 2;

    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          </div>
          <div className="h-10 w-32 bg-linear-to-r from-gray-200 to-gray-300 rounded-xl"></div>
        </div>
        <div className={cn("grid gap-6", gridClasses[columns])}>
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* En-tête moderne avec actions */}
      {showActions && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 bg-linear-to-r from-white to-gray-50/50 rounded-2xl border border-gray-200/50 backdrop-blur-sm">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-xl">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                {description && (
                  <p className="text-sm text-gray-600 mt-1">{description}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <RefreshCw className="w-4 h-4" />
                MAJ:{" "}
                {lastRefresh.toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {filteredStats.length} indicateurs
              </span>
              {selectedIds.length > 0 && (
                <span className="flex items-center gap-1 text-blue-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  {selectedIds.length} sélectionnés
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Boutons d'affichage */}
            <div className="flex items-center bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "px-3 py-1.5 rounded-lg transition-all",
                  viewMode === "grid"
                    ? "bg-white shadow-sm text-gray-900"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                Grille
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "px-3 py-1.5 rounded-lg transition-all",
                  viewMode === "list"
                    ? "bg-white shadow-sm text-gray-900"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                Liste
              </button>
            </div>

            {/* Bouton rafraîchir */}
            {onRefresh && (
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={cn(
                  "px-4 py-2 rounded-xl transition-all",
                  "text-gray-700 hover:text-gray-900",
                  "bg-white border border-gray-300 hover:border-gray-400",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "flex items-center gap-2"
                )}
                title="Rafraîchir les données"
              >
                <RefreshCw
                  className={cn("w-4 h-4", isRefreshing && "animate-spin")}
                />
                Rafraîchir
              </button>
            )}

            {/* Bouton exporter */}
            {onExport && (
              <div className="relative group">
                <button
                  className="px-4 py-2 bg-linear-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
                  title="Exporter les données"
                >
                  <Download className="w-4 h-4" />
                  Exporter
                </button>
                <div className="absolute right-0 top-full mt-2 hidden group-hover:block z-20 animate-fade-in">
                  <div className="bg-white rounded-xl shadow-2xl border border-gray-200 py-2 min-w-40">
                    <div className="px-3 py-2 text-xs text-gray-500 border-b border-gray-100">
                      Format d&apos;export
                    </div>
                    <button
                      onClick={() => handleExport("csv")}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center gap-2"
                    >
                      📊 CSV
                    </button>
                    <button
                      onClick={() => handleExport("json")}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center gap-2"
                    >
                      📈 JSON
                    </button>
                    <button
                      onClick={() => handleExport("pdf")}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center gap-2"
                    >
                      📄 PDF
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bouton filtre */}
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:text-gray-900 transition-all flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filtres
            </button>
          </div>
        </div>
      )}

      {/* Grille des statistiques */}
      <div
        className={cn(
          viewMode === "grid" ? "grid gap-6" : "space-y-4",
          viewMode === "grid" && gridClasses[columns],
          fixedHeight && "max-h-[calc(100vh-400px)] overflow-y-auto pr-2",
          "scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent"
        )}
      >
        {filteredStats.map((stat) => (
          <StatCard
            key={stat.id}
            stat={stat}
            mode={viewMode === "list" ? "list" : mode}
            variant={variant}
            isSelected={selectedIds.includes(stat.id)}
            onSelect={selectable ? handleSelect : undefined}
            onClick={() => {
              if (stat.detailUrl) {
                window.open(stat.detailUrl, "_blank");
              }
            }}
          />
        ))}
      </div>

      {/* Informations supplémentaires */}
      {filteredStats.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-2xl bg-linear-to-b from-gray-50/50 to-transparent">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-500 mb-2">
            Aucune statistique disponible
          </h3>
          <p className="text-gray-400 max-w-md mx-auto">
            Aucune donnée ne correspond aux filtres sélectionnés. Essayez de
            modifier vos critères de recherche.
          </p>
        </div>
      ) : (
        <div className="pt-6 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
            <div className="text-gray-600">
              <span className="font-medium">{filteredStats.length}</span>{" "}
              indicateur{filteredStats.length > 1 ? "s" : ""} affiché
              {filteredStats.length > 1 ? "s" : ""}
              {selectedIds.length > 0 && (
                <span className="text-blue-600 ml-2">
                  • {selectedIds.length} sélectionné
                  {selectedIds.length > 1 ? "s" : ""}
                </span>
              )}
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Performance positive</span>
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-gray-600">À surveiller</span>
                </span>
                <span className="flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-500" />
                  <span className="text-gray-600">Alerte</span>
                </span>
              </div>

              {selectable && selectedIds.length > 0 && (
                <button className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors font-medium">
                  Actions sur {selectedIds.length} élément
                  {selectedIds.length > 1 ? "s" : ""}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
