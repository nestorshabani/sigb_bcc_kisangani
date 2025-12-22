// src/components/bibliotheque/collections/CollectionCard.tsx

"use client";

import {
  BookOpen,
  Shield,
  Monitor,
  Newspaper,
  FolderOpen,
  MoreVertical,
  Eye,
  Edit,
  Archive,
  ArrowRight,
  TrendingUp,
  Clock,
  AlertTriangle,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// Types
import type { Collection } from "@/types/collections";

interface CollectionCardProps {
  collection: Collection;
  onView?: (collection: Collection) => void;
  onEdit?: (collection: Collection) => void;
  onArchive?: (collection: Collection) => void;
  onTransfer?: (collection: Collection) => void;
  showActions?: boolean;
  compact?: boolean;
}

// Configuration des types de collection
const TYPE_CONFIG = {
  GENERAL: {
    label: "Générale",
    icon: BookOpen,
    color: "text-blue-600 bg-blue-100 border-blue-200",
    bgColor: "bg-blue-50",
  },
  SPECIALISEE: {
    label: "Spécialisée",
    icon: Shield,
    color: "text-purple-600 bg-purple-100 border-purple-200",
    bgColor: "bg-purple-50",
  },
  NUMERIQUE: {
    label: "Numérique",
    icon: Monitor,
    color: "text-green-600 bg-green-100 border-green-200",
    bgColor: "bg-green-50",
  },
  PERIODIQUES: {
    label: "Périodiques",
    icon: Newspaper,
    color: "text-amber-600 bg-amber-100 border-amber-200",
    bgColor: "bg-amber-50",
  },
};

export default function CollectionCard({
  collection,
  onView,
  onEdit,
  onArchive,
  onTransfer,
  showActions = true,
  compact = false,
}: CollectionCardProps) {
  // Détermine le type de collection
  const collectionType = collection.estSpecialisee ? "SPECIALISEE" : "GENERAL";
  const typeConfig = TYPE_CONFIG[collectionType];
  const TypeIcon = typeConfig.icon;

  // Calcul des statistiques
  const stats = {
    totalOuvrages: collection.ouvrages?.length || 0,
    ouvragesRares: collection.ouvrages?.filter((o) => o.estRare).length || 0,
    ouvragesNumeriques:
      collection.ouvrages?.filter((o) => o.estNumerique).length || 0,
    abonnementsActifs:
      collection.abonnements?.filter((a) => a.statut === "ACTIF").length || 0,
    tauxOccupation: Math.min(
      100,
      Math.round(((collection.ouvrages?.length || 0) / 100) * 100)
    ), // Exemple
  };

  // Formatage de la date de création
  const formatDate = (date?: Date) => {
    if (!date) return "Date inconnue";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleView = () => {
    onView?.(collection);
  };

  const handleEdit = () => {
    onEdit?.(collection);
  };

  const handleArchive = () => {
    onArchive?.(collection);
  };

  const handleTransfer = () => {
    onTransfer?.(collection);
  };

  // Version compacte
  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow duration-200 border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className={cn("p-2 rounded-lg", typeConfig.bgColor)}>
                <TypeIcon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {collection.nom}
                  </h3>
                  <Badge className={cn("text-xs", typeConfig.color)}>
                    {typeConfig.label}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {collection.description || "Aucune description"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-2">
              <Badge variant="outline" className="text-xs">
                {stats.totalOuvrages} ouvrages
              </Badge>
              {showActions && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleView}>
                      <Eye className="w-4 h-4 mr-2" />
                      Voir les détails
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleEdit}>
                      <Edit className="w-4 h-4 mr-2" />
                      Modifier
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleTransfer}>
                      <ArrowRight className="w-4 h-4 mr-2" />
                      Transférer
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={handleArchive}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      Archiver
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Version normale
  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-gray-200 hover:border-blue-200 group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={cn("p-3 rounded-xl", typeConfig.bgColor)}>
              <TypeIcon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900 truncate">
                  {collection.nom}
                </h3>
                <Badge className={cn("font-medium", typeConfig.color)}>
                  {typeConfig.label}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {collection.description || "Aucune description fournie"}
              </p>
            </div>
          </div>

          {showActions && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleView}>
                  <Eye className="w-4 h-4 mr-2" />
                  Voir les détails
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleTransfer}>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Transférer
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleArchive}
                  className="text-red-600 focus:text-red-600"
                >
                  <Archive className="w-4 h-4 mr-2" />
                  Archiver
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Code et répertoire */}
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-1">
            <FolderOpen className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-mono text-gray-700">
              {collection.code}
            </span>
          </div>
          <Separator orientation="vertical" className="h-4" />
          <div className="text-sm text-gray-600">
            Répertoire:{" "}
            <span className="font-medium">
              {collection.repertoire?.nom || "Non spécifié"}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-gray-600">Ouvrages</span>
            </div>
            <div className="text-xl font-bold text-gray-900">
              {stats.totalOuvrages}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4 text-purple-500" />
              <span className="text-sm text-gray-600">Rares</span>
            </div>
            <div className="text-xl font-bold text-purple-700">
              {stats.ouvragesRares}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <Monitor className="w-4 h-4 text-green-500" />
              <span className="text-sm text-gray-600">Numériques</span>
            </div>
            <div className="text-xl font-bold text-green-700">
              {stats.ouvragesNumeriques}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <Newspaper className="w-4 h-4 text-amber-500" />
              <span className="text-sm text-gray-600">Abonnements</span>
            </div>
            <div className="text-xl font-bold text-amber-700">
              {stats.abonnementsActifs}
            </div>
          </div>
        </div>

        {/* Barre de progression */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Taux d&apos;occupation</span>
            <span className="font-medium">{stats.tauxOccupation}%</span>
          </div>
          <Progress value={stats.tauxOccupation} className="h-2" />
        </div>

        {/* Alertes */}
        {stats.totalOuvrages === 0 && (
          <div className="mt-4 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="text-sm text-amber-800">
              Cette collection est vide. Ajoutez des ouvrages.
            </span>
          </div>
        )}

        {stats.tauxOccupation > 80 && (
          <div className="mt-4 flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-800">
              Collection presque pleine ({stats.tauxOccupation}%)
            </span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0">
        <div className="flex items-center justify-between w-full">
          <div className="text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Créée le {formatDate(collection.createdAt)}</span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleView}
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            Voir les détails
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
