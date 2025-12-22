// src/components/bibliotheque/collections/FicheCollection.tsx
"use client";

import { useState, useMemo } from "react";
import {
  BookOpen,
  Shield,
  Monitor,
  Newspaper,
  FolderOpen,
  Eye,
  Edit,
  Archive,
  Move,
  Printer,
  Download,
  Share2,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Clock,
  ChevronDown,
  Plus,
  Scan,
  Wrench,
  Book,
  FileText,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Types
import type { Collection } from "@/types/collections";

interface FicheCollectionProps {
  collection: Collection;
  onEdit?: (collection: Collection) => void;
  onArchive?: (collectionId: string) => void;
  onTransfer?: (collection: Collection) => void;
  onPrint?: (collection: Collection) => void;
  onExport?: (collection: Collection) => void;
  onClose?: () => void;
  onAddOuvrage?: () => void;
  onAddAbonnement?: () => void;
}

// Configuration des types
const TYPE_CONFIG = {
  GENERAL: {
    label: "Collection générale",
    icon: BookOpen,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    bgColor: "bg-blue-50",
  },
  SPECIALISEE: {
    label: "Collection spécialisée",
    icon: Shield,
    color: "bg-purple-100 text-purple-700 border-purple-200",
    bgColor: "bg-purple-50",
  },
  NUMERIQUE: {
    label: "Collection numérique",
    icon: Monitor,
    color: "bg-green-100 text-green-700 border-green-200",
    bgColor: "bg-green-50",
  },
  PERIODIQUES: {
    label: "Périodiques",
    icon: Newspaper,
    color: "bg-amber-100 text-amber-700 border-amber-200",
    bgColor: "bg-amber-50",
  },
};

export default function FicheCollection({
  collection,
  onEdit,
  onArchive,
  onTransfer,
  onPrint,
  onExport,
  onClose,
  onAddOuvrage,
  onAddAbonnement,
}: FicheCollectionProps) {
  const [activeTab, setActiveTab] = useState("overview");

  // Calcul des statistiques
  const stats = useMemo(() => {
    const ouvrages = collection.ouvrages || [];
    const abonnements = collection.abonnements || [];
    
    return {
      totalOuvrages: ouvrages.length,
      ouvragesRares: ouvrages.filter(o => o.estRare).length,
      ouvragesNumeriques: ouvrages.filter(o => o.estNumerique).length,
      abonnementsActifs: abonnements.filter(a => a.statut === "ACTIF").length,
      abonnementsExpirants: abonnements.filter(a => {
        const dateFin = new Date(a.dateFin);
        const trenteJours = new Date();
        trenteJours.setDate(trenteJours.getDate() + 30);
        return dateFin <= trenteJours && dateFin > new Date();
      }).length,
      valeurTotale: ouvrages.reduce((sum, o) => sum + (o.valeurAssurance || 0), 0),
      derniereAcquisition: ouvrages.length > 0 
        ? new Date(Math.max(...ouvrages.map(o => new Date(o.createdAt || 0).getTime())))
        : null,
      tauxOccupation: Math.min(100, Math.round((ouvrages.length / 200) * 100)), // Exemple: capacité de 200
      tauxNumérisation: ouvrages.length > 0 
        ? Math.round((ouvrages.filter(o => o.estNumerique).length / ouvrages.length) * 100)
        : 0,
    };
  }, [collection]);

  // Détermine le type
  const collectionType = collection.estSpecialisee ? "SPECIALISEE" : "GENERAL";
  const typeConfig = TYPE_CONFIG[collectionType];
  const TypeIcon = typeConfig.icon;

  // Formatage des dates
  const formatDate = (date?: Date | null) => {
    if (!date) return "Non spécifié";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date?: Date | null) => {
    if (!date) return "Non spécifié";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Handlers
  const handleEdit = () => {
    onEdit?.(collection);
  };

  const handleArchive = () => {
    if (onArchive) {
      onArchive(collection.id);
      toast.success("Collection archivée");
    }
  };

  const handleTransfer = () => {
    onTransfer?.(collection);
    toast.info("Transfert de collection");
  };

  const handlePrint = () => {
    onPrint?.(collection);
    toast.success("Impression lancée");
  };

  const handleExport = () => {
    onExport?.(collection);
    toast.success("Export lancé");
  };

  const handleAddOuvrage = () => {
    onAddOuvrage?.();
  };

  const handleAddAbonnement = () => {
    onAddAbonnement?.();
  };

  const handleShare = () => {
    toast.info("Fonctionnalité de partage à venir");
  };

  // Obtient les ouvrages récents (5 derniers)
  const recentOuvrages = useMemo(() => {
    return (collection.ouvrages || [])
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 5);
  }, [collection.ouvrages]);

  // Obtient les abonnements actifs
  const activeAbonnements = useMemo(() => {
    return (collection.abonnements || [])
      .filter(a => a.statut === "ACTIF")
      .sort((a, b) => new Date(a.dateFin).getTime() - new Date(b.dateFin).getTime());
  }, [collection.abonnements]);

  // Alertes
  const alertes = useMemo(() => {
    const alerts = [];
    
    if (stats.totalOuvrages === 0) {
      alerts.push({
        type: "warning",
        icon: AlertTriangle,
        title: "Collection vide",
        message: "Cette collection ne contient aucun ouvrage",
        color: "bg-amber-50 border-amber-200",
      });
    }
    
    if (stats.tauxOccupation > 80) {
      alerts.push({
        type: "info",
        icon: TrendingUp,
        title: "Collection presque pleine",
        message: `Taux d'occupation: ${stats.tauxOccupation}%`,
        color: "bg-blue-50 border-blue-200",
      });
    }
    
    if (stats.abonnementsExpirants > 0) {
      alerts.push({
        type: "warning",
        icon: Clock,
        title: "Abonnements expirants",
        message: `${stats.abonnementsExpirants} abonnement(s) expire(nt) dans moins de 30 jours`,
        color: "bg-red-50 border-red-200",
      });
    }
    
    return alerts;
  }, [stats]);

  return (
    <div className="space-y-6">
      {/* En-tête avec actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={cn("p-3 rounded-xl", typeConfig.bgColor)}>
            <TypeIcon className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-gray-900">{collection.nom}</h2>
              <Badge className={cn("text-sm px-3 py-1", typeConfig.color)}>
                <TypeIcon className="w-4 h-4 mr-2" />
                {typeConfig.label}
              </Badge>
            </div>
            <p className="text-gray-600 mt-1">
              {collection.description || "Aucune description"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <Button variant="outline" onClick={onClose}>
              Fermer
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Actions
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                <Edit className="w-4 h-4 mr-2" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleTransfer}>
                <Move className="w-4 h-4 mr-2" />
                Transférer
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                Imprimer la fiche
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Exporter les données
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Partager
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={handleArchive}
                className="text-red-600 focus:text-red-600"
              >
                <Archive className="w-4 h-4 mr-2" />
                Archiver la collection
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Alertes */}
      {alertes.length > 0 && (
        <div className="space-y-3">
          {alertes.map((alerte, index) => {
            const Icon = alerte.icon;
            return (
              <Card key={index} className={cn("border", alerte.color)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Icon className="w-5 h-5 mt-0.5" />
                    <div>
                      <h4 className="font-semibold">{alerte.title}</h4>
                      <p className="text-sm mt-1">{alerte.message}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Tabs principaux */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
          <TabsTrigger value="ouvrages">Ouvrages</TabsTrigger>
          <TabsTrigger value="abonnements">Abonnements</TabsTrigger>
          <TabsTrigger value="statistiques">Statistiques</TabsTrigger>
        </TabsList>

        {/* TAB 1: VUE D'ENSEMBLE */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Colonne gauche : Informations */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informations de la collection</CardTitle>
                  <CardDescription>
                    Détails et métadonnées
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Code de la collection
                      </label>
                      <div className="font-mono text-lg font-semibold bg-gray-50 px-3 py-2 rounded-lg border">
                        {collection.code}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 flex items-center">
                        <FolderOpen className="w-4 h-4 mr-2" />
                        Répertoire parent
                      </label>
                      <div className="font-medium">
                        {collection.repertoire?.nom || "Non spécifié"}
                      </div>
                      {collection.repertoire?.chemin && (
                        <div className="text-sm text-gray-600">
                          Chemin: {collection.repertoire.chemin}
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Description détaillée
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4 min-h-[100px]">
                      {collection.description ? (
                        <p className="text-gray-700">{collection.description}</p>
                      ) : (
                        <p className="text-gray-400 italic">Aucune description</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Date de création
                      </label>
                      <div className="font-medium">
                        {formatDate(collection.createdAt)}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Dernière modification
                      </label>
                      <div className="font-medium">
                        {formatDate(collection.updatedAt)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Indicateurs de performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Indicateurs de performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">Taux d&apos;occupation</div>
                          <div className="text-sm text-gray-600">Capacité utilisée de la collection</div>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {stats.tauxOccupation}%
                        </div>
                      </div>
                      <Progress value={stats.tauxOccupation} className="h-2" />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">Taux de numérisation</div>
                          <div className="text-sm text-gray-600">Ouvrages disponibles en version numérique</div>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {stats.tauxNumérisation}%
                        </div>
                      </div>
                      <Progress value={stats.tauxNumérisation} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{stats.totalOuvrages}</div>
                        <div className="text-sm text-gray-600">Ouvrages</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{stats.ouvragesRares}</div>
                        <div className="text-sm text-gray-600">Rares</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{stats.ouvragesNumeriques}</div>
                        <div className="text-sm text-gray-600">Numériques</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-amber-600">{stats.abonnementsActifs}</div>
                        <div className="text-sm text-gray-600">Abonnements actifs</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Colonne droite : Actions et valeurs */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleAddOuvrage}
                  >
                    <Plus className="w-4 h-4 mr-3" />
                    Ajouter un ouvrage
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleAddAbonnement}
                  >
                    <Plus className="w-4 h-4 mr-3" />
                    Ajouter un abonnement
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => toast.info("Scanner un ouvrage")}
                  >
                    <Scan className="w-4 h-4 mr-3" />
                    Scanner un ouvrage
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => toast.info("Maintenance programmée")}
                  >
                    <Wrench className="w-4 h-4 mr-3" />
                    Planifier maintenance
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Valeur patrimoniale</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-sm text-gray-600">Valeur assurance totale</div>
                      <div className="text-3xl font-bold text-gray-900">
                        {stats.valeurTotale.toLocaleString("fr-FR")} $
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Ouvrages standards</span>
                        <span className="font-medium">
                          {(stats.totalOuvrages - stats.ouvragesRares).toLocaleString("fr-FR")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Ouvrages rares</span>
                        <span className="font-medium text-purple-600">
                          {stats.ouvragesRares.toLocaleString("fr-FR")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Ouvrages numériques</span>
                        <span className="font-medium text-green-600">
                          {stats.ouvragesNumeriques.toLocaleString("fr-FR")}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Dernières acquisitions</CardTitle>
                </CardHeader>
                <CardContent>
                  {stats.derniereAcquisition ? (
                    <div className="space-y-3">
                      <div className="text-sm text-gray-600">
                        Dernier ouvrage ajouté:
                      </div>
                      <div className="font-medium">
                        {formatDate(stats.derniereAcquisition)}
                      </div>
                      {recentOuvrages.length > 0 && (
                        <div className="text-xs text-gray-500">
                          {recentOuvrages.length} ouvrage(s) ajouté(s) récemment
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <Book className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p>Aucun ouvrage dans cette collection</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: OUVRAGES */}
        <TabsContent value="ouvrages" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Ouvrages de la collection</h3>
              <p className="text-gray-600">
                {stats.totalOuvrages} ouvrage(s) • {stats.ouvragesRares} rare(s) • {stats.ouvragesNumeriques} numérique(s)
              </p>
            </div>
            <Button onClick={handleAddOuvrage}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un ouvrage
            </Button>
          </div>

          {stats.totalOuvrages === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="max-w-md mx-auto space-y-4">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                    <Book className="w-8 h-8 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Aucun ouvrage dans cette collection
                    </h3>
                    <p className="text-gray-600 mt-1">
                      Cette collection ne contient actuellement aucun ouvrage.
                    </p>
                  </div>
                  <div className="pt-4">
                    <Button onClick={handleAddOuvrage}>
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter le premier ouvrage
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentOuvrages.map((ouvrage) => (
                <Card key={ouvrage.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 line-clamp-2">
                            {ouvrage.titre}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            {ouvrage.auteur}
                          </p>
                        </div>
                        {ouvrage.estRare && (
                          <Badge className="bg-purple-100 text-purple-700">
                            <Shield className="w-3 h-3 mr-1" />
                            Rare
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="text-xs">
                          {ouvrage.anneePublication}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {ouvrage.format}
                        </Badge>
                        {ouvrage.estNumerique && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                            Numérique
                          </Badge>
                        )}
                      </div>

                      <div className="text-sm text-gray-500">
                        Cote: {ouvrage.cote || "Non attribuée"}
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span>ISBN: {ouvrage.isbn || "Non disponible"}</span>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 3: ABONNEMENTS */}
        <TabsContent value="abonnements" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Abonnements de la collection</h3>
              <p className="text-gray-600">
                {stats.abonnementsActifs} abonnement(s) actif(s) • {stats.abonnementsExpirants} expirant(s) bientôt
              </p>
            </div>
            <Button onClick={handleAddAbonnement}>
              <Plus className="w-4 h-4 mr-2" />
              Nouvel abonnement
            </Button>
          </div>

          {activeAbonnements.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="max-w-md mx-auto space-y-4">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                    <Newspaper className="w-8 h-8 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Aucun abonnement actif
                    </h3>
                    <p className="text-gray-600 mt-1">
                      Cette collection ne contient aucun abonnement en cours.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeAbonnements.map((abonnement) => {
                const joursRestants = Math.ceil(
                  (new Date(abonnement.dateFin).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                const estExpirant = joursRestants <= 30;

                return (
                  <Card key={abonnement.id} className={cn(
                    "border",
                    estExpirant ? "border-amber-200" : "border-gray-200"
                  )}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <Newspaper className="w-5 h-5 text-amber-600" />
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {abonnement.titrePeriodique}
                              </h4>
                              <p className="text-sm text-gray-600">
                                Éditeur: {abonnement.editeur}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <div className="text-sm text-gray-600">Fréquence</div>
                              <div className="font-medium">{abonnement.frequence}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Prix</div>
                              <div className="font-medium">
                                {abonnement.prix.toLocaleString("fr-FR")} $
                              </div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Date fin</div>
                              <div className={cn(
                                "font-medium",
                                estExpirant && "text-amber-600"
                              )}>
                                {formatDate(abonnement.dateFin)}
                              </div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Jours restants</div>
                              <div className={cn(
                                "font-medium",
                                estExpirant ? "text-amber-600" : "text-green-600"
                              )}>
                                {joursRestants} jours
                              </div>
                            </div>
                          </div>

                          {estExpirant && (
                            <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg">
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                              <span className="text-sm text-amber-800">
                                Cet abonnement expire bientôt. Pensez au renouvellement.
                              </span>
                            </div>
                          )}
                        </div>

                        <Badge className={cn(
                          estExpirant ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                        )}>
                          {estExpirant ? "Expire bientôt" : "Actif"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* TAB 4: STATISTIQUES */}
        <TabsContent value="statistiques" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Répartition par format</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-500" />
                      <span>Broché</span>
                    </div>
                    <div className="font-medium">45%</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-purple-500" />
                      <span>Relié</span>
                    </div>
                    <div className="font-medium">30%</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-green-500" />
                      <span>Numérique</span>
                    </div>
                    <div className="font-medium">15%</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-amber-500" />
                      <span>Périodiques</span>
                    </div>
                    <div className="font-medium">10%</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Évolution temporelle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Ouvrages ajoutés ce mois</span>
                    <span className="font-bold text-green-600">+12</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Consultations moyenne/mois</span>
                    <span className="font-bold text-blue-600">156</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Taux de rotation annuel</span>
                    <span className="font-bold text-purple-600">2.4</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Valeur ajoutée/mois</span>
                    <span className="font-bold text-amber-600">+450 $</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Indicateurs clés</CardTitle>
                <CardDescription>Performance de la collection sur les 12 derniers mois</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">85%</div>
                    <div className="text-sm text-gray-600">Taux de disponibilité</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">2.1</div>
                    <div className="text-sm text-gray-600">Rotations/an</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">92%</div>
                    <div className="text-sm text-gray-600">Taux de satisfaction</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-amber-600">15%</div>
                    <div className="text-sm text-gray-600">Croissance annuelle</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Pied de page */}
      <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-6">
        <div>
          <span className="font-medium">Identifiant unique:</span> {collection.id}
        </div>
        <div className="flex items-center gap-4">
          <div>
            Créée le {formatDateTime(collection.createdAt)}
          </div>
          <div>•</div>
          <div>
            Modifiée le {formatDateTime(collection.updatedAt)}
          </div>
        </div>
      </div>
    </div>
  );
}