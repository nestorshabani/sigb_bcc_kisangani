// src/components/bibliotheque/collections/CollectionStats.tsx
"use client";

import {
  BarChart3,
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  BookOpen,
  Shield,
  Monitor,
  Target,
  Award,
  Clock,
  AlertTriangle,
  CheckCircle,
  Download,
  ChevronDown,
  RefreshCw,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// Types
import type { CollectionDetaillee } from "@/types/collections";

interface CollectionStatsProps {
  collection: CollectionDetaillee;
  periode?: "7j" | "30j" | "90j" | "1an" | "tout";
  onPeriodeChange?: (periode: string) => void;
  onExport?: (format: "csv" | "excel" | "pdf") => void;
  onRefresh?: () => void;
  isLoading?: boolean;
}

// Données mock pour les graphiques (à remplacer par des données réelles)
const MOCK_TENDANCES = [
  { mois: "Jan", nouveauxOuvrages: 12, emprunts: 45, consultations: 120 },
  { mois: "Fév", nouveauxOuvrages: 8, emprunts: 52, consultations: 135 },
  { mois: "Mar", nouveauxOuvrages: 15, emprunts: 48, consultations: 142 },
  { mois: "Avr", nouveauxOuvrages: 10, emprunts: 55, consultations: 158 },
  { mois: "Mai", nouveauxOuvrages: 18, emprunts: 62, consultations: 175 },
  { mois: "Jun", nouveauxOuvrages: 14, emprunts: 58, consultations: 165 },
];

const MOCK_REPARTITION = [
  { format: "Broché", pourcentage: 45, couleur: "bg-blue-500" },
  { format: "Relié", pourcentage: 25, couleur: "bg-purple-500" },
  { format: "Numérique", pourcentage: 20, couleur: "bg-green-500" },
  { format: "Périodique", pourcentage: 10, couleur: "bg-amber-500" },
];

export default function CollectionStats({
  collection,
  periode = "30j",
  onPeriodeChange,
  onExport,
  onRefresh,
  isLoading = false,
}: CollectionStatsProps) {
  const { statistiques, tendances = MOCK_TENDANCES } = collection;

  // Options de période
  const periodeOptions = [
    { value: "7j", label: "7 derniers jours" },
    { value: "30j", label: "30 derniers jours" },
    { value: "90j", label: "90 derniers jours" },
    { value: "1an", label: "1 an" },
    { value: "tout", label: "Tout l'historique" },
  ];

  // Calcul des KPIs
  const kpis = {
    tauxRotation: statistiques.tauxRotation || 2.4,
    tauxDisponibilite:
      Math.round(
        (statistiques.ouvragesDisponibles / statistiques.totalOuvrages) * 100
      ) || 85,
    tauxSatisfaction: 92, // À calculer avec les données réelles
    croissance: 15, // % de croissance annuelle
    valeurMoyenneOuvrage:
      statistiques.totalOuvrages > 0
        ? Math.round(statistiques.valeurTotale / statistiques.totalOuvrages)
        : 0,
    dureeMoyenneConsultation: 45, // minutes
    tauxRetourPonctuel: 94, // %
  };

  // Indicateurs de performance
  const indicateurs = [
    {
      label: "Performance collection",
      value:
        kpis.tauxRotation >= 2
          ? "Excellent"
          : kpis.tauxRotation >= 1
          ? "Bon"
          : "À améliorer",
      couleur:
        kpis.tauxRotation >= 2
          ? "text-green-600"
          : kpis.tauxRotation >= 1
          ? "text-amber-600"
          : "text-red-600",
      icon: TrendingUp,
    },
    {
      label: "Disponibilité",
      value:
        kpis.tauxDisponibilite >= 80
          ? "Élevée"
          : kpis.tauxDisponibilite >= 60
          ? "Moyenne"
          : "Faible",
      couleur:
        kpis.tauxDisponibilite >= 80
          ? "text-green-600"
          : kpis.tauxDisponibilite >= 60
          ? "text-amber-600"
          : "text-red-600",
      icon: CheckCircle,
    },
    {
      label: "Valeur moyenne",
      value:
        kpis.valeurMoyenneOuvrage > 50
          ? "Élevée"
          : kpis.valeurMoyenneOuvrage > 20
          ? "Moyenne"
          : "Faible",
      couleur:
        kpis.valeurMoyenneOuvrage > 50
          ? "text-green-600"
          : kpis.valeurMoyenneOuvrage > 20
          ? "text-amber-600"
          : "text-red-600",
      icon: DollarSign,
    },
    {
      label: "Engagement usagers",
      value:
        kpis.tauxSatisfaction >= 90
          ? "Élevé"
          : kpis.tauxSatisfaction >= 75
          ? "Moyen"
          : "Faible",
      couleur:
        kpis.tauxSatisfaction >= 90
          ? "text-green-600"
          : kpis.tauxSatisfaction >= 75
          ? "text-amber-600"
          : "text-red-600",
      icon: Users,
    },
  ];

  // Alertes et recommandations
  const alertes = [
    ...(kpis.tauxDisponibilite < 70
      ? [
          {
            type: "warning",
            icon: AlertTriangle,
            message: "La disponibilité de la collection est faible",
            action: "Ajouter des exemplaires",
          },
        ]
      : []),
    ...(statistiques.ouvragesRares > 0 && statistiques.ouvragesRares < 3
      ? [
          {
            type: "info",
            icon: Shield,
            message: "Faible nombre d'ouvrages rares",
            action: "Enrichir le fonds rare",
          },
        ]
      : []),
    ...(statistiques.ouvragesNumeriques / statistiques.totalOuvrages < 0.2
      ? [
          {
            type: "info",
            icon: Monitor,
            message: "Taux de numérisation insuffisant",
            action: "Programmer des numérisations",
          },
        ]
      : []),
  ];

  // Handlers
  const handleExport = (format: "csv" | "excel" | "pdf") => {
    onExport?.(format);
  };

  const handleRefresh = () => {
    onRefresh?.();
  };

  const formatNombre = (nombre: number) => {
    return nombre.toLocaleString("fr-FR");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Statistiques</h2>
            <p className="text-gray-600">Chargement en cours...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec contrôles */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-xl">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Statistiques de la collection
              </h2>
              <p className="text-gray-600">
                {collection.nom} • Analyse des performances et indicateurs
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Période */}
          <Select value={periode} onValueChange={onPeriodeChange}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periodeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Actions */}
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualiser
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exporter
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                CSV (Excel)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("excel")}>
                Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("pdf")}>
                PDF Rapport
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Tabs principaux */}
      <Tabs defaultValue="kpis" className="space-y-6">
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="kpis">KPIs</TabsTrigger>
          <TabsTrigger value="analyse">Analyse détaillée</TabsTrigger>
          <TabsTrigger value="tendances">Tendances</TabsTrigger>
          <TabsTrigger value="recommandations">Recommandations</TabsTrigger>
        </TabsList>

        {/* TAB 1: KPIs */}
        <TabsContent value="kpis" className="space-y-6">
          {/* Cartes KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Taux de rotation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {kpis.tauxRotation.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  Prêts par ouvrage par an
                </div>
                <Progress
                  value={Math.min(100, kpis.tauxRotation * 40)}
                  className="mt-3 h-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Disponibilité
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {kpis.tauxDisponibilite}%
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  {statistiques.ouvragesDisponibles} sur{" "}
                  {statistiques.totalOuvrages} disponibles
                </div>
                <Progress value={kpis.tauxDisponibilite} className="mt-3 h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Valeur moyenne
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {formatNombre(kpis.valeurMoyenneOuvrage)} $
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  Valeur moyenne par ouvrage
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Total: {formatNombre(statistiques.valeurTotale)} $
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Satisfaction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {kpis.tauxSatisfaction}%
                </div>
                <div className="text-sm text-gray-600 mt-2">
                  Taux de satisfaction usagers
                </div>
                <Progress value={kpis.tauxSatisfaction} className="mt-3 h-2" />
              </CardContent>
            </Card>
          </div>

          {/* Indicateurs de performance */}
          <Card>
            <CardHeader>
              <CardTitle>Indicateurs de performance</CardTitle>
              <CardDescription>
                Évaluation globale de la collection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {indicateurs.map((indicateur, index) => {
                  const Icon = indicateur.icon;
                  return (
                    <div key={index} className="text-center">
                      <div
                        className={cn(
                          "text-2xl font-bold mb-2",
                          indicateur.couleur
                        )}
                      >
                        {indicateur.value}
                      </div>
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Icon className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {indicateur.label}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Basé sur les données{" "}
                        {periodeOptions
                          .find((p) => p.value === periode)
                          ?.label.toLowerCase()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Tableau de bord rapide */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Répartition du contenu</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {MOCK_REPARTITION.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className={cn("w-3 h-3 rounded", item.couleur)}
                          ></div>
                          <span>{item.format}</span>
                        </div>
                        <span className="font-medium">{item.pourcentage}%</span>
                      </div>
                      <Progress value={item.pourcentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activité récente</CardTitle>
                <CardDescription>Dernier mois</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Nouveaux ouvrages</span>
                    <span className="font-bold text-green-600">
                      +{tendances[tendances.length - 1]?.nouveauxOuvrages || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Emprunts</span>
                    <span className="font-bold text-blue-600">
                      {tendances[tendances.length - 1]?.emprunts || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Consultations</span>
                    <span className="font-bold text-purple-600">
                      {tendances[tendances.length - 1]?.consultations || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Taux de rotation</span>
                    <span className="font-bold text-amber-600">
                      {kpis.tauxRotation.toFixed(1)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: ANALYSE DÉTAILLÉE */}
        <TabsContent value="analyse" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Analyse quantitative */}
            <Card>
              <CardHeader>
                <CardTitle>Analyse quantitative</CardTitle>
                <CardDescription>
                  Chiffres clés de la collection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">
                        Ouvrages totaux
                      </div>
                      <div className="text-2xl font-bold text-gray-900">
                        {formatNombre(statistiques.totalOuvrages)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">
                        Ouvrages rares
                      </div>
                      <div className="text-2xl font-bold text-purple-700">
                        {formatNombre(statistiques.ouvragesRares)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">
                        Ouvrages numériques
                      </div>
                      <div className="text-2xl font-bold text-green-700">
                        {formatNombre(statistiques.ouvragesNumeriques)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">
                        Abonnements actifs
                      </div>
                      <div className="text-2xl font-bold text-amber-700">
                        {formatNombre(statistiques.abonnementsActifs)}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        Valeur totale assurance
                      </span>
                      <span className="font-bold">
                        {formatNombre(statistiques.valeurTotale)} $
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        Valeur moyenne/ouvrage
                      </span>
                      <span className="font-bold">
                        {formatNombre(kpis.valeurMoyenneOuvrage)} $
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        Taux de numérisation
                      </span>
                      <span className="font-bold">
                        {statistiques.totalOuvrages > 0
                          ? Math.round(
                              (statistiques.ouvragesNumeriques /
                                statistiques.totalOuvrages) *
                                100
                            )
                          : 0}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Analyse qualitative */}
            <Card>
              <CardHeader>
                <CardTitle>Analyse qualitative</CardTitle>
                <CardDescription>Indicateurs de qualité</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-blue-500" />
                        <span className="text-gray-700">
                          Pertinence thématique
                        </span>
                      </div>
                      <Badge className="bg-green-100 text-green-700">
                        Élevée
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-purple-500" />
                        <span className="text-gray-700">
                          Qualité des ouvrages
                        </span>
                      </div>
                      <Badge className="bg-green-100 text-green-700">
                        Excellente
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span className="text-gray-700">
                          Actualité du fonds
                        </span>
                      </div>
                      <Badge className="bg-amber-100 text-amber-700">
                        Moyenne
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-green-500" />
                        <span className="text-gray-700">
                          Adéquation usagers
                        </span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700">Bonne</Badge>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="text-sm font-medium text-gray-900">
                      Points forts
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1 list-disc pl-4">
                      <li>Fonds spécialisé de haute qualité</li>
                      <li>Bonne couverture thématique</li>
                      <li>Ouvrages rares bien conservés</li>
                      <li>Abonnements pertinents maintenus</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Analyse comparative */}
          <Card>
            <CardHeader>
              <CardTitle>Analyse comparative</CardTitle>
              <CardDescription>
                Comparaison avec les collections similaires
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 font-medium text-gray-700">
                        Indicateur
                      </th>
                      <th className="text-center py-3 font-medium text-gray-700">
                        Cette collection
                      </th>
                      <th className="text-center py-3 font-medium text-gray-700">
                        Moyenne collections
                      </th>
                      <th className="text-center py-3 font-medium text-gray-700">
                        Performance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-3 text-gray-700">Taux de rotation</td>
                      <td className="py-3 text-center font-medium">
                        {kpis.tauxRotation.toFixed(1)}
                      </td>
                      <td className="py-3 text-center text-gray-600">1.8</td>
                      <td className="py-3 text-center">
                        <Badge className="bg-green-100 text-green-700">
                          +
                          {(((kpis.tauxRotation - 1.8) / 1.8) * 100).toFixed(0)}
                          %
                        </Badge>
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-3 text-gray-700">Disponibilité</td>
                      <td className="py-3 text-center font-medium">
                        {kpis.tauxDisponibilite}%
                      </td>
                      <td className="py-3 text-center text-gray-600">78%</td>
                      <td className="py-3 text-center">
                        <Badge className="bg-green-100 text-green-700">
                          +{kpis.tauxDisponibilite - 78}%
                        </Badge>
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-3 text-gray-700">Valeur moyenne</td>
                      <td className="py-3 text-center font-medium">
                        {formatNombre(kpis.valeurMoyenneOuvrage)} $
                      </td>
                      <td className="py-3 text-center text-gray-600">35 $</td>
                      <td className="py-3 text-center">
                        <Badge className="bg-green-100 text-green-700">
                          +
                          {(
                            ((kpis.valeurMoyenneOuvrage - 35) / 35) *
                            100
                          ).toFixed(0)}
                          %
                        </Badge>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-700">Satisfaction</td>
                      <td className="py-3 text-center font-medium">
                        {kpis.tauxSatisfaction}%
                      </td>
                      <td className="py-3 text-center text-gray-600">88%</td>
                      <td className="py-3 text-center">
                        <Badge className="bg-green-100 text-green-700">
                          +{kpis.tauxSatisfaction - 88}%
                        </Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: TENDANCES */}
        <TabsContent value="tendances" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Évolution mensuelle</CardTitle>
                <CardDescription>
                  Activité sur les 6 derniers mois
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {tendances.map((tendance, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{tendance.mois}</span>
                        <div className="flex gap-4">
                          <span className="text-green-600">
                            +{tendance.nouveauxOuvrages} nouv.
                          </span>
                          <span className="text-blue-600">
                            {tendance.emprunts} empr.
                          </span>
                          <span className="text-purple-600">
                            {tendance.consultations} cons.
                          </span>
                        </div>
                      </div>
                      <div className="flex h-4 gap-1">
                        <div
                          className="bg-green-500 rounded-l"
                          style={{
                            width: `${(tendance.nouveauxOuvrages / 20) * 100}%`,
                          }}
                        ></div>
                        <div
                          className="bg-blue-500"
                          style={{
                            width: `${(tendance.emprunts / 80) * 100}%`,
                          }}
                        ></div>
                        <div
                          className="bg-purple-500 rounded-r"
                          style={{
                            width: `${(tendance.consultations / 200) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projections</CardTitle>
                <CardDescription>
                  Prévisions pour les 3 prochains mois
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Nouveaux ouvrages</span>
                      <span className="font-bold text-green-600">
                        +12 à +18
                      </span>
                    </div>
                    <Progress value={65} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Emprunts prévus</span>
                      <span className="font-bold text-blue-600">
                        55 à 65/mois
                      </span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Consultations</span>
                      <span className="font-bold text-purple-600">
                        160 à 180/mois
                      </span>
                    </div>
                    <Progress value={80} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Croissance valeur</span>
                      <span className="font-bold text-amber-600">
                        +10 à +15%
                      </span>
                    </div>
                    <Progress value={70} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Saisonnalité */}
          <Card>
            <CardHeader>
              <CardTitle>Saisonnalité</CardTitle>
              <CardDescription>
                Variations d&apos;activité selon les périodes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {[
                  { mois: "Janvier", niveau: 85, couleur: "bg-blue-500" },
                  { mois: "Février", niveau: 80, couleur: "bg-blue-400" },
                  { mois: "Mars", niveau: 90, couleur: "bg-green-500" },
                  { mois: "Avril", niveau: 95, couleur: "bg-green-600" },
                  { mois: "Mai", niveau: 85, couleur: "bg-green-500" },
                  { mois: "Juin", niveau: 75, couleur: "bg-amber-500" },
                  { mois: "Juillet", niveau: 60, couleur: "bg-red-500" },
                  { mois: "Août", niveau: 50, couleur: "bg-red-600" },
                  { mois: "Septembre", niveau: 85, couleur: "bg-green-500" },
                  { mois: "Octobre", niveau: 95, couleur: "bg-green-600" },
                  { mois: "Novembre", niveau: 90, couleur: "bg-green-500" },
                  { mois: "Décembre", niveau: 70, couleur: "bg-amber-500" },
                ].map((saison, index) => (
                  <div key={index} className="text-center">
                    <div className="text-xs text-gray-600 mb-1">
                      {saison.mois.substring(0, 3)}
                    </div>
                    <div className="relative h-24">
                      <div
                        className={cn(
                          "absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 rounded-t",
                          saison.couleur
                        )}
                        style={{ height: `${saison.niveau}%` }}
                      ></div>
                    </div>
                    <div className="text-xs font-medium mt-1">
                      {saison.niveau}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: RECOMMANDATIONS */}
        <TabsContent value="recommandations" className="space-y-6">
          {/* Alertes */}
          {alertes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Alertes et points d&apos;attention</CardTitle>
                <CardDescription>Actions recommandées</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {alertes.map((alerte, index) => {
                    const Icon = alerte.icon;
                    return (
                      <div
                        key={index}
                        className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                      >
                        <div
                          className={cn(
                            "p-2 rounded-lg",
                            alerte.type === "warning"
                              ? "bg-amber-100 text-amber-600"
                              : "bg-blue-100 text-blue-600"
                          )}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {alerte.message}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            Action recommandée: {alerte.action}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          Planifier
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommandations stratégiques */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recommandations d&apos;acquisition</CardTitle>
                <CardDescription>Pour enrichir la collection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-blue-900">
                        Priorité haute
                      </span>
                    </div>
                    <ul className="text-sm text-blue-800 space-y-1 list-disc pl-4">
                      <li>
                        Ajouter 3-5 ouvrages rares sur la thématique principale
                      </li>
                      <li>Compléter les séries incomplètes</li>
                      <li>Acquérir les dernières éditions de référence</li>
                    </ul>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Monitor className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-green-900">
                        Numérisation
                      </span>
                    </div>
                    <ul className="text-sm text-green-800 space-y-1 list-disc pl-4">
                      <li>Numériser 15% des ouvrages anciens</li>
                      <li>Mettre en place un accès numérique sécurisé</li>
                      <li>Créer une version numérique des périodiques</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimisation de gestion</CardTitle>
                <CardDescription>Amélioration des processus</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      <span className="font-medium text-purple-900">
                        Accessibilité
                      </span>
                    </div>
                    <ul className="text-sm text-purple-800 space-y-1 list-disc pl-4">
                      <li>Améliorer la signalétique dans les rayonnages</li>
                      <li>Créer des guides thématiques pour les usagers</li>
                      <li>Mettre en place des visites guidées</li>
                    </ul>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-amber-600" />
                      <span className="font-medium text-amber-900">
                        Conservation
                      </span>
                    </div>
                    <ul className="text-sm text-amber-800 space-y-1 list-disc pl-4">
                      <li>
                        Programmer une inspection complète des ouvrages rares
                      </li>
                      <li>Mettre à jour les conditions de conservation</li>
                      <li>
                        Former le personnel aux techniques de conservation
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Plan d'action */}
          <Card>
            <CardHeader>
              <CardTitle>Plan d&lsquo;action recommandé</CardTitle>
              <CardDescription>
                Feuille de route pour les 6 prochains mois
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    mois: "Mois 1-2",
                    actions: [
                      "Audit complet",
                      "Plan d'acquisition",
                      "Budget prévisionnel",
                    ],
                  },
                  {
                    mois: "Mois 3-4",
                    actions: [
                      "Acquisitions prioritaires",
                      "Début numérisation",
                      "Formation personnel",
                    ],
                  },
                  {
                    mois: "Mois 5-6",
                    actions: [
                      "Évaluation mi-parcours",
                      "Ajustements",
                      "Préparation rapport",
                    ],
                  },
                ].map((etape, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 border rounded-lg"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <div className="text-lg font-bold text-blue-600">
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">
                        {etape.mois}
                      </h4>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {etape.actions.map((action, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="bg-gray-50"
                          >
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Badge
                      className={cn(
                        index === 0
                          ? "bg-green-100 text-green-700"
                          : index === 1
                          ? "bg-blue-100 text-blue-700"
                          : "bg-purple-100 text-purple-700"
                      )}
                    >
                      {index === 0
                        ? "En cours"
                        : index === 1
                        ? "Planifié"
                        : "À venir"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Résumé final */}
      <Card className="border-blue-100 bg-blue-50/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <h4 className="font-bold text-blue-900">
                Synthèse des statistiques
              </h4>
              <p className="text-blue-800">
                Collection{" "}
                <span className="font-semibold">{collection.nom}</span> •
                Performance globale:{" "}
                <span className="font-semibold">Bonne</span> • Recommandations:{" "}
                <span className="font-semibold">
                  {alertes.length} point(s) d&apos;attention
                </span>
              </p>
            </div>
            <Button
              variant="outline"
              className="border-blue-200 text-blue-700 hover:bg-blue-100"
            >
              <Download className="w-4 h-4 mr-2" />
              Télécharger le rapport complet
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
