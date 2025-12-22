// src/app/(dashboard)/components/CarteStatistique.tsx
"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  LucideIcon,
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle,
  ArrowRight,
  Target,
  Users,
  BookOpen,
  DollarSign,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type StatCardVariant =
  | "default"
  | "blue"
  | "green"
  | "red"
  | "amber"
  | "purple"
  | "indigo";

export type TrendType = "up" | "down" | "stable";

export interface StatCardProps {
  /** Titre principal */
  title: string;

  /** Valeur principale */
  value: string | number;

  /** Icône */
  icon: LucideIcon;

  /** Description ou sous-titre */
  description?: string;

  /** Variante de style */
  variant?: StatCardVariant;

  /** Tendance */
  trend?: {
    value: number;
    type: TrendType;
    label?: string;
    period?: string;
  };

  /** Badge d'état */
  badge?: {
    text: string;
    variant?: "info" | "warning" | "danger" | "success";
  };

  /** Action */
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };

  /** Chargement */
  isLoading?: boolean;

  /** Vide */
  isEmpty?: boolean;

  /** Message vide */
  emptyMessage?: string;

  /** Footer */
  footer?: React.ReactNode;

  /** ClassName */
  className?: string;

  /** Désactivé */
  disabled?: boolean;

  /** Animation */
  animate?: boolean;
}

// Configuration des variants
const variantConfig: Record<
  StatCardVariant,
  {
    bg: string;
    iconBg: string;
    iconColor: string;
    text: string;
    border: string;
    trendUp: string;
    trendDown: string;
    glow: string;
  }
> = {
  default: {
    bg: "bg-white",
    iconBg: "bg-gray-100",
    iconColor: "text-gray-600",
    text: "text-gray-900",
    border: "border-gray-200",
    trendUp: "text-green-600",
    trendDown: "text-red-600",
    glow: "",
  },
  blue: {
    bg: "bg-gradient-to-br from-blue-50 to-blue-100/50",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    text: "text-blue-900",
    border: "border-blue-200",
    trendUp: "text-blue-700",
    trendDown: "text-blue-400",
    glow: "shadow-blue-100",
  },
  green: {
    bg: "bg-gradient-to-br from-green-50 to-green-100/50",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    text: "text-green-900",
    border: "border-green-200",
    trendUp: "text-green-700",
    trendDown: "text-green-400",
    glow: "shadow-green-100",
  },
  red: {
    bg: "bg-gradient-to-br from-red-50 to-red-100/50",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    text: "text-red-900",
    border: "border-red-200",
    trendUp: "text-red-700",
    trendDown: "text-red-400",
    glow: "shadow-red-100",
  },
  amber: {
    bg: "bg-gradient-to-br from-amber-50 to-amber-100/50",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    text: "text-amber-900",
    border: "border-amber-200",
    trendUp: "text-amber-700",
    trendDown: "text-amber-400",
    glow: "shadow-amber-100",
  },
  purple: {
    bg: "bg-gradient-to-br from-purple-50 to-purple-100/50",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    text: "text-purple-900",
    border: "border-purple-200",
    trendUp: "text-purple-700",
    trendDown: "text-purple-400",
    glow: "shadow-purple-100",
  },
  indigo: {
    bg: "bg-gradient-to-br from-indigo-50 to-indigo-100/50",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    text: "text-indigo-900",
    border: "border-indigo-200",
    trendUp: "text-indigo-700",
    trendDown: "text-indigo-400",
    glow: "shadow-indigo-100",
  },
};

// Configuration des badges
const badgeConfig: Record<
  "info" | "warning" | "danger" | "success",
  {
    bg: string;
    text: string;
    icon: LucideIcon;
    glow: string;
  }
> = {
  info: {
    bg: "bg-blue-100",
    text: "text-blue-700",
    icon: Info,
    glow: "shadow-blue-100",
  },
  warning: {
    bg: "bg-amber-100",
    text: "text-amber-700",
    icon: AlertTriangle,
    glow: "shadow-amber-100",
  },
  danger: {
    bg: "bg-red-100",
    text: "text-red-700",
    icon: AlertCircle,
    glow: "shadow-red-100",
  },
  success: {
    bg: "bg-green-100",
    text: "text-green-700",
    icon: CheckCircle,
    glow: "shadow-green-100",
  },
};

// Skeleton
const StatCardSkeleton = () => (
  <div className="animate-pulse">
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-4 flex-1">
          <div className="h-4 bg-gray-200 rounded w-24"></div>
          <div className="h-10 bg-gray-200 rounded w-32"></div>
          <div className="h-3 bg-gray-200 rounded w-40"></div>
        </div>
        <div className="w-14 h-14 bg-gray-200 rounded-xl"></div>
      </div>
    </div>
  </div>
);

// État vide
const StatCardEmpty = ({ message }: { message?: string }) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-6">
    <div className="flex items-center justify-center h-40">
      <div className="text-center">
        <Info className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-400 text-sm">
          {message || "Données en cours de collecte"}
        </p>
      </div>
    </div>
  </div>
);

// Composant principal
export default function CarteStatistique({
  title,
  value,
  icon: Icon,
  description,
  variant = "default",
  trend,
  badge,
  action,
  isLoading = false,
  isEmpty = false,
  emptyMessage,
  footer,
  className,
  disabled = false,
  animate = true,
}: StatCardProps) {
  const config = variantConfig[variant];

  if (isLoading) return <StatCardSkeleton />;
  if (isEmpty) return <StatCardEmpty message={emptyMessage} />;

  const formattedValue =
    typeof value === "number"
      ? new Intl.NumberFormat("fr-FR").format(value)
      : value;

  // Rendu tendance
  const renderTrend = () => {
    if (!trend) return null;

    const TrendIcon =
      trend.type === "up"
        ? TrendingUp
        : trend.type === "down"
        ? TrendingDown
        : Minus;

    const trendColor =
      trend.type === "up"
        ? config.trendUp
        : trend.type === "down"
        ? config.trendDown
        : "text-gray-500";

    const trendValue = Math.abs(trend.value).toFixed(1);

    return (
      <div className="flex items-center gap-2 mt-3">
        <div
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-lg",
            trend.type === "up"
              ? "bg-green-50"
              : trend.type === "down"
              ? "bg-red-50"
              : "bg-gray-100"
          )}
        >
          <TrendIcon className={cn("w-3.5 h-3.5", trendColor)} />
          <span className={cn("text-xs font-semibold", trendColor)}>
            {trendValue}%
          </span>
        </div>
        {trend.period && (
          <span className="text-xs text-gray-500">{trend.period}</span>
        )}
      </div>
    );
  };

  // Rendu badge
  const renderBadge = () => {
    if (!badge) return null;

    const badgeStyle = badgeConfig[badge.variant || "info"];
    const BadgeIcon = badgeStyle.icon;

    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold",
          badgeStyle.bg,
          badgeStyle.text,
          badgeStyle.glow,
          "mt-3"
        )}
      >
        <BadgeIcon className="w-3.5 h-3.5" />
        {badge.text}
      </div>
    );
  };

  // Rendu action
  const renderAction = () => {
    if (!action) return null;

    const Component = action.href ? "a" : "button";

    return (
      <Component
        className={cn(
          "mt-4 flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-lg transition-all duration-200",
          "hover:shadow-sm hover:scale-[1.02]",
          variant === "default"
            ? "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            : "text-gray-700 hover:text-gray-900 hover:bg-white/80",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={action.onClick}
        href={action.href}
        disabled={disabled}
      >
        {action.label}
        <ArrowRight className="w-3.5 h-3.5" />
      </Component>
    );
  };

  return (
    <div
      className={cn(
        "group relative rounded-2xl border p-6 transition-all duration-300",
        config.bg,
        config.border,
        animate && "hover:shadow-xl hover:-translate-y-1",
        config.glow && "hover:shadow-lg",
        disabled && "opacity-70 cursor-not-allowed",
        className
      )}
    >
      {/* Élément décoratif */}
      <div
        className={cn(
          "absolute top-0 right-0 w-20 h-20 rounded-full opacity-10",
          variant === "blue"
            ? "bg-blue-400"
            : variant === "green"
            ? "bg-green-400"
            : variant === "red"
            ? "bg-red-400"
            : variant === "amber"
            ? "bg-amber-400"
            : variant === "purple"
            ? "bg-purple-400"
            : variant === "indigo"
            ? "bg-indigo-400"
            : "bg-gray-400"
        )}
      />

      <div className="relative">
        {/* En-tête */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3
                className={cn(
                  "text-sm font-semibold tracking-wide uppercase",
                  config.text
                )}
              >
                {title}
              </h3>

              {badge && !badge.text.includes(" ") && (
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-bold",
                    badgeConfig[badge.variant || "info"].bg,
                    badgeConfig[badge.variant || "info"].text
                  )}
                >
                  {badge.text}
                </span>
              )}
            </div>

            {/* Valeur */}
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  "text-3xl lg:text-4xl font-bold tracking-tight",
                  config.text
                )}
              >
                {formattedValue}
              </span>
            </div>
          </div>

          {/* Icône */}
          <div
            className={cn(
              "relative p-3 rounded-xl shadow-sm",
              config.iconBg,
              config.iconColor,
              "group-hover:scale-110 transition-transform duration-300"
            )}
          >
            <Icon className="w-7 h-7" />
          </div>
        </div>

        {/* Description */}
        {description && (
          <p
            className={cn(
              "text-sm mb-4",
              variant === "default"
                ? "text-gray-600"
                : config.text.replace("900", "700")
            )}
          >
            {description}
          </p>
        )}

        {/* Tendances et badges */}
        <div className="space-y-2">
          {renderTrend()}
          {renderBadge()}
        </div>

        {/* Action */}
        {renderAction()}

        {/* Footer */}
        {footer && (
          <div
            className={cn(
              "mt-6 pt-5 border-t",
              config.border.replace("200", "100")
            )}
          >
            {footer}
          </div>
        )}

        {/* Barre de progression pour tendance */}
        {trend && (
          <div className="mt-4">
            <div className="w-full bg-gray-200/50 rounded-full h-1.5 overflow-hidden">
              <div
                className={cn(
                  "h-1.5 rounded-full transition-all duration-700",
                  trend.type === "up"
                    ? "bg-green-500"
                    : trend.type === "down"
                    ? "bg-red-500"
                    : "bg-gray-400"
                )}
                style={{
                  width: `${Math.min(Math.abs(trend.value), 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// CARTES SPÉCIALISÉES
// ============================================

// Carte KPI pour le directeur
export function CarteKPI({
  title,
  value,
  target,
  unit = "",
  status = "on-track",
  icon,
}: {
  title: string;
  value: number;
  target: number;
  unit?: string;
  status?: "on-track" | "at-risk" | "off-track" | "exceeded";
  icon?: LucideIcon;
}) {
  const percentage = Math.round((value / target) * 100);

  const statusConfig = {
    "on-track": {
      variant: "green" as StatCardVariant,
      icon: icon || Target,
      label: "Sur la cible",
      badge: "Atteint",
    },
    "at-risk": {
      variant: "amber" as StatCardVariant,
      icon: icon || AlertTriangle,
      label: "À surveiller",
      badge: "Vigilance",
    },
    "off-track": {
      variant: "red" as StatCardVariant,
      icon: icon || AlertCircle,
      label: "Hors cible",
      badge: "Attention",
    },
    exceeded: {
      variant: "indigo" as StatCardVariant,
      icon: icon || TrendingUp,
      label: "Dépassé",
      badge: "Excellent",
    },
  };

  const config = statusConfig[status];
  const difference = value - target;
  const trendType: TrendType = difference >= 0 ? "up" : "down";

  return (
    <CarteStatistique
      title={title}
      value={`${value.toLocaleString()}${unit}`}
      icon={config.icon}
      variant={config.variant}
      description={`${config.label} • Cible: ${target.toLocaleString()}${unit}`}
      trend={{
        value: Math.abs((difference / target) * 100),
        type: trendType,
        period: "vs cible",
      }}
      badge={{
        text: config.badge,
        variant:
          status === "on-track"
            ? "success"
            : status === "at-risk"
            ? "warning"
            : status === "off-track"
            ? "danger"
            : "info",
      }}
      footer={
        <div className="text-xs">
          <div className="flex justify-between mb-2">
            <span className="text-gray-500">Réalisation</span>
            <span className="font-bold">{percentage}%</span>
          </div>
          <div className="w-full bg-gray-200/50 rounded-full h-1.5">
            <div
              className={cn(
                "h-1.5 rounded-full transition-all duration-700",
                status === "on-track"
                  ? "bg-green-500"
                  : status === "at-risk"
                  ? "bg-amber-500"
                  : status === "off-track"
                  ? "bg-red-500"
                  : "bg-indigo-500"
              )}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
        </div>
      }
    />
  );
}

// Carte Budget
export function CarteBudget({
  title,
  budget,
  depense,
  icon = DollarSign,
}: {
  title: string;
  budget: number;
  depense: number;
  icon?: LucideIcon;
}) {
  const reste = budget - depense;
  const tauxUtilisation = Math.round((depense / budget) * 100);
  const pourcentageReste = Math.round((reste / budget) * 100);

  const getVariant = (): StatCardVariant => {
    if (tauxUtilisation >= 90) return "red";
    if (tauxUtilisation >= 75) return "amber";
    if (tauxUtilisation >= 50) return "blue";
    return "green";
  };

  const getBadge = () => {
    if (tauxUtilisation >= 90)
      return { text: "Critique", variant: "danger" as const };
    if (tauxUtilisation >= 75)
      return { text: "Vigilance", variant: "warning" as const };
    if (tauxUtilisation >= 50)
      return { text: "Modéré", variant: "info" as const };
    return { text: "Sain", variant: "success" as const };
  };

  const badge = getBadge();

  return (
    <CarteStatistique
      title={title}
      value={`${reste.toLocaleString()} $`}
      icon={icon}
      variant={getVariant()}
      description={`${tauxUtilisation}% du budget utilisé`}
      trend={{
        value: pourcentageReste,
        type: pourcentageReste > 25 ? "up" : "down",
        period: "reste disponible",
      }}
      badge={badge}
      footer={
        <div className="text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-500">Budget total</span>
            <span className="font-semibold">{budget.toLocaleString()} $</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Dépensé</span>
            <span className="font-semibold">{depense.toLocaleString()} $</span>
          </div>
        </div>
      }
    />
  );
}

// Carte Performance
export function CartePerformance({
  title,
  valeur,
  metrique,
  objectif,
  icon = Activity,
}: {
  title: string;
  valeur: number;
  metrique: string;
  objectif: number;
  icon?: LucideIcon;
}) {
  const performance = Math.round((valeur / objectif) * 100);
  const statut =
    performance >= 100
      ? "exceeded"
      : performance >= 80
      ? "on-track"
      : "at-risk";

  return (
    <CarteKPI
      title={title}
      value={valeur}
      target={objectif}
      unit={metrique}
      status={statut}
      icon={icon}
    />
  );
}

// Carte Statistique Utilisateurs
export function CarteUtilisateurs({
  total,
  nouveaux,
  actifs,
}: {
  total: number;
  nouveaux: number;
  actifs: number;
}) {
  const tauxActifs = Math.round((actifs / total) * 100);

  return (
    <CarteStatistique
      title="Utilisateurs Actifs"
      value={total.toLocaleString()}
      icon={Users}
      variant="indigo"
      description={`${actifs} actifs • ${nouveaux} nouveaux ce mois`}
      trend={{
        value: tauxActifs,
        type: tauxActifs > 70 ? "up" : tauxActifs > 50 ? "stable" : "down",
        period: "taux d'activité",
      }}
      badge={{
        text: tauxActifs > 70 ? "Élevé" : tauxActifs > 50 ? "Moyen" : "Faible",
        variant:
          tauxActifs > 70 ? "success" : tauxActifs > 50 ? "info" : "warning",
      }}
      footer={
        <div className="text-xs">
          <div className="flex justify-between mb-1">
            <span className="text-gray-500">Taux d&apos;activité</span>
            <span className="font-bold">{tauxActifs}%</span>
          </div>
          <div className="w-full bg-gray-200/50 rounded-full h-1.5">
            <div
              className={cn(
                "h-1.5 rounded-full",
                tauxActifs > 70
                  ? "bg-green-500"
                  : tauxActifs > 50
                  ? "bg-blue-500"
                  : "bg-amber-500"
              )}
              style={{ width: `${tauxActifs}%` }}
            />
          </div>
        </div>
      }
    />
  );
}

// Carte Rotations Ouvrages
export function CarteRotations({
  titre,
  rotations,
  moyenne,
  top,
}: {
  titre: string;
  rotations: number;
  moyenne: number;
  top: number;
}) {
  const pourcentage = Math.round((rotations / top) * 100);
  const statut =
    pourcentage >= 80 ? "exceeded" : pourcentage >= 60 ? "on-track" : "at-risk";

  return (
    <CarteKPI
      title={titre}
      value={rotations}
      target={moyenne}
      unit=" prêts/an"
      status={statut}
      icon={BookOpen}
    />
  );
}
