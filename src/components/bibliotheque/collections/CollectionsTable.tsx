// src/components/bibliotheque/collections/CollectionsTable.tsx
"use client";

import { useState } from "react";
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
  Search,
  Filter,
  Download,
  ChevronDown,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

// Types
import type { Collection } from "@/types/collections";

interface CollectionsTableProps {
  collections: Collection[];
  selectedCollections?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  onCollectionView?: (collection: Collection) => void;
  onCollectionEdit?: (collection: Collection) => void;
  onCollectionArchive?: (collection: Collection) => void;
  onCollectionTransfer?: (collection: Collection) => void;
  onBulkAction?: (
    action: "archive" | "export" | "transfer",
    collectionIds: string[]
  ) => void;
  showActions?: boolean;
  showSelection?: boolean;
  isLoading?: boolean;
}

// Configuration des types de collection
const TYPE_CONFIG = {
  GENERAL: {
    label: "Générale",
    icon: BookOpen,
    color: "text-blue-600 bg-blue-100",
    borderColor: "border-blue-200",
  },
  SPECIALISEE: {
    label: "Spécialisée",
    icon: Shield,
    color: "text-purple-600 bg-purple-100",
    borderColor: "border-purple-200",
  },
  NUMERIQUE: {
    label: "Numérique",
    icon: Monitor,
    color: "text-green-600 bg-green-100",
    borderColor: "border-green-200",
  },
  PERIODIQUES: {
    label: "Périodiques",
    icon: Newspaper,
    color: "text-amber-600 bg-amber-100",
    borderColor: "border-amber-200",
  },
};

export default function CollectionsTable({
  collections,
  selectedCollections = [],
  onSelectionChange,
  onCollectionView,
  onCollectionEdit,
  onCollectionArchive,
  onCollectionTransfer,
  onBulkAction,
  showActions = true,
  showSelection = true,
  isLoading = false,
}: CollectionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRows, setSelectedRows] =
    useState<string[]>(selectedCollections);

  // Filtrage des collections
  const filteredCollections = collections.filter((collection) => {
    // Filtre par recherche
    const matchesSearch =
      collection.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collection.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collection.description
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      collection.repertoire?.nom
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    // Filtre par type
    const matchesType =
      typeFilter === "all" ||
      (typeFilter === "specialisee" && collection.estSpecialisee) ||
      (typeFilter === "generale" && !collection.estSpecialisee);

    // Filtre par statut (exemple)
    const matchesStatus = statusFilter === "all" || true; // À adapter selon les besoins

    return matchesSearch && matchesType && matchesStatus;
  });

  // Gestion de la sélection
  const handleSelectAll = (checked: boolean) => {
    const newSelected = checked ? filteredCollections.map((c) => c.id) : [];
    setSelectedRows(newSelected);
    onSelectionChange?.(newSelected);
  };

  const handleSelectRow = (collectionId: string, checked: boolean) => {
    const newSelected = checked
      ? [...selectedRows, collectionId]
      : selectedRows.filter((id) => id !== collectionId);

    setSelectedRows(newSelected);
    onSelectionChange?.(newSelected);
  };

  // Calcul des statistiques pour une collection
  const getCollectionStats = (collection: Collection) => {
    return {
      totalOuvrages: collection.ouvrages?.length || 0,
      ouvragesRares: collection.ouvrages?.filter((o) => o.estRare).length || 0,
      ouvragesNumeriques:
        collection.ouvrages?.filter((o) => o.estNumerique).length || 0,
      abonnementsActifs:
        collection.abonnements?.filter((a) => a.statut === "ACTIF").length || 0,
      tauxOccupation: Math.min(
        100,
        Math.round(((collection.ouvrages?.length || 0) / 100) * 100)
      ),
    };
  };

  // Formatage des dates
  const formatDate = (date?: Date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Gestion des actions
  const handleView = (collection: Collection) => {
    onCollectionView?.(collection);
  };

  const handleEdit = (collection: Collection) => {
    onCollectionEdit?.(collection);
  };

  const handleArchive = (collection: Collection) => {
    onCollectionArchive?.(collection);
  };

  const handleTransfer = (collection: Collection) => {
    onCollectionTransfer?.(collection);
  };

  // Actions groupées
  const handleBulkArchive = () => {
    if (selectedRows.length > 0 && onBulkAction) {
      onBulkAction("archive", selectedRows);
    }
  };

  const handleBulkExport = () => {
    if (selectedRows.length > 0 && onBulkAction) {
      onBulkAction("export", selectedRows);
    }
  };

  const handleBulkTransfer = () => {
    if (selectedRows.length > 0 && onBulkAction) {
      onBulkAction("transfer", selectedRows);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-12 bg-gray-200 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barre d'outils */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Recherche et filtres */}
            <div className="flex flex-col md:flex-row md:items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher une collection..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex items-center gap-2">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="generale">Générales</SelectItem>
                    <SelectItem value="specialisee">Spécialisées</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="active">Actives</SelectItem>
                    <SelectItem value="inactive">Inactives</SelectItem>
                    <SelectItem value="archived">Archivées</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Actions groupées */}
            {showSelection && selectedRows.length > 0 && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  {selectedRows.length} sélectionné(s)
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Actions groupées
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleBulkExport}>
                      <Download className="w-4 h-4 mr-2" />
                      Exporter la sélection
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleBulkTransfer}>
                      <ArrowRight className="w-4 h-4 mr-2" />
                      Transférer
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleBulkArchive}
                      className="text-red-600"
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      Archiver
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              {showSelection && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={
                      selectedRows.length === filteredCollections.length &&
                      filteredCollections.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                    aria-label="Sélectionner tout"
                  />
                </TableHead>
              )}
              <TableHead className="font-semibold">Collection</TableHead>
              <TableHead className="font-semibold">Type</TableHead>
              <TableHead className="font-semibold">Contenu</TableHead>
              <TableHead className="font-semibold">Répertoire</TableHead>
              <TableHead className="font-semibold">Création</TableHead>
              <TableHead className="font-semibold">Statut</TableHead>
              {showActions && (
                <TableHead className="font-semibold text-right">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCollections.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showActions ? 8 : 7}
                  className="h-32 text-center text-gray-500"
                >
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FolderOpen className="w-12 h-12 text-gray-300" />
                    <div>
                      <p className="font-medium">Aucune collection trouvée</p>
                      <p className="text-sm">
                        Essayez de modifier vos filtres de recherche
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredCollections.map((collection) => {
                const stats = getCollectionStats(collection);
                const typeConfig = collection.estSpecialisee
                  ? TYPE_CONFIG.SPECIALISEE
                  : TYPE_CONFIG.GENERAL;
                const TypeIcon = typeConfig.icon;

                return (
                  <TableRow
                    key={collection.id}
                    className="hover:bg-gray-50 group"
                  >
                    {showSelection && (
                      <TableCell>
                        <Checkbox
                          checked={selectedRows.includes(collection.id)}
                          onCheckedChange={(checked) =>
                            handleSelectRow(collection.id, checked === true)
                          }
                          aria-label={`Sélectionner ${collection.nom}`}
                        />
                      </TableCell>
                    )}

                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div
                            className={cn("p-1.5 rounded-lg", typeConfig.color)}
                          >
                            <TypeIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <div
                              className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                              onClick={() => handleView(collection)}
                            >
                              {collection.nom}
                            </div>
                            <div className="text-xs text-gray-500 font-mono">
                              {collection.code}
                            </div>
                          </div>
                        </div>
                        {collection.description && (
                          <p className="text-sm text-gray-600 line-clamp-1">
                            {collection.description}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge className={cn("font-normal", typeConfig.color)}>
                        {typeConfig.label}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-2">
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <BookOpen className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">
                              {stats.totalOuvrages}
                            </span>
                          </div>
                          {stats.ouvragesRares > 0 && (
                            <div className="flex items-center gap-1">
                              <Shield className="w-4 h-4 text-purple-400" />
                              <span className="text-purple-600">
                                {stats.ouvragesRares}
                              </span>
                            </div>
                          )}
                          {stats.abonnementsActifs > 0 && (
                            <div className="flex items-center gap-1">
                              <Newspaper className="w-4 h-4 text-amber-400" />
                              <span className="text-amber-600">
                                {stats.abonnementsActifs}
                              </span>
                            </div>
                          )}
                        </div>

                        {stats.totalOuvrages > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs text-gray-500">
                              <span>Occupation</span>
                              <span>{stats.tauxOccupation}%</span>
                            </div>
                            <Progress
                              value={stats.tauxOccupation}
                              className="h-1.5"
                            />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {collection.repertoire?.nom || "-"}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {collection.repertoire?.chemin || ""}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="text-sm text-gray-700">
                        {formatDate(collection.createdAt)}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        {stats.totalOuvrages === 0 ? (
                          <Badge
                            variant="outline"
                            className="border-gray-200 text-gray-600"
                          >
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Vide
                          </Badge>
                        ) : stats.tauxOccupation > 80 ? (
                          <Badge
                            variant="outline"
                            className="border-blue-200 text-blue-600"
                          >
                            <TrendingUp className="w-3 h-3 mr-1" />
                            Pleine
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-green-200 text-green-600"
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {showActions && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleView(collection)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleView(collection)}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                Voir les détails
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(collection)}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleTransfer(collection)}
                              >
                                <ArrowRight className="w-4 h-4 mr-2" />
                                Transférer
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleArchive(collection)}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Archive className="w-4 h-4 mr-2" />
                                Archiver
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Résumé */}
      {filteredCollections.length > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>
            Affichage de{" "}
            <span className="font-medium">{filteredCollections.length}</span>{" "}
            collection(s)
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-100 rounded"></div>
              <span>Collections générales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-100 rounded"></div>
              <span>Collections spécialisées</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
