// src/components/bibliotheque/collections/CollectionsManager.tsx
"use client";

import { useState, useMemo } from "react";
import {
  Grid,
  List,
  Plus,
  Filter,
  Download,
  RefreshCw,
  Archive,
  Move,
  Shield,
  BookOpen,
  Search,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

// Composants Collections
import CollectionCard from "./CollectionCard";
import CollectionsTable from "./CollectionsTable";

// Types
import type { 
  Collection, 
  CollectionFormData,
  RepertoireBase} from "@/types/collections";

interface CollectionsManagerProps {
  collections: Collection[];
  repertoires: RepertoireBase[];
  onCollectionCreate?: (data: CollectionFormData) => Promise<void>;
  onCollectionUpdate?: (id: string, data: CollectionFormData) => Promise<void>;
  onCollectionDelete?: (id: string) => Promise<void>;
  onCollectionArchive?: (id: string) => Promise<void>;
  onCollectionTransfer?: (id: string, targetRepertoireId: string) => Promise<void>;
  onCollectionView?: (collection: Collection) => void;
  onCollectionEdit?: (collection: Collection) => void;
  onExport?: (format: "csv" | "excel" | "pdf", collectionIds?: string[]) => void;
  onImport?: () => void;
  userQualite: string;
  isLoading?: boolean;
}

type ViewMode = "grid" | "list" | "table";
type SortOption = "name" | "code" | "created" | "updated" | "size";

export default function CollectionsManager({
  collections,
  repertoires,
  onCollectionArchive,
  onCollectionView,
  onCollectionEdit,
  onExport,
  userQualite,
  isLoading = false,
}: CollectionsManagerProps) {
  // États UI
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedRepertoire, setSelectedRepertoire] = useState<string>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Calcul des statistiques
  const stats = useMemo(() => {
    const total = collections.length;
    const specialisees = collections.filter(c => c.estSpecialisee).length;
    const avecOuvrages = collections.filter(c => (c.ouvrages?.length || 0) > 0).length;
    const collectionsVides = collections.filter(c => (c.ouvrages?.length || 0) === 0).length;
    
    // Valeur totale approximative (à calculer avec les ouvrages)
    const valeurTotale = collections.reduce((sum, collection) => {
      const valeurCollection = collection.ouvrages?.reduce((ouvrageSum, ouvrage) => 
        ouvrageSum + (ouvrage.valeurAssurance || 0), 0) || 0;
      return sum + valeurCollection;
    }, 0);

    return {
      total,
      specialisees,
      avecOuvrages,
      collectionsVides,
      valeurTotale,
      tauxOccupation: total > 0 ? Math.round((avecOuvrages / total) * 100) : 0,
    };
  }, [collections]);

  // Options de répertoire pour le filtre
  const repertoireOptions = useMemo(() => [
    { id: "all", nom: "Tous les répertoires" },
    ...repertoires.map(r => ({ id: r.id, nom: r.nom }))
  ], [repertoires]);

  // Filtrage et tri des collections
  const filteredCollections = useMemo(() => {
    const filtered = collections.filter(collection => {
      // Filtre par recherche
      const matchesSearch = 
        collection.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collection.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collection.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        false;

      // Filtre par type
      const matchesType = 
        selectedType === "all" || 
        (selectedType === "specialisee" && collection.estSpecialisee) ||
        (selectedType === "generale" && !collection.estSpecialisee);

      // Filtre par répertoire
      const matchesRepertoire = 
        selectedRepertoire === "all" || 
        collection.repertoireId === selectedRepertoire;

      // Filtre par statut (archivé/non archivé)
      const matchesStatus = showArchived || true; // À adapter si on a un champ "estArchive"

      return matchesSearch && matchesType && matchesRepertoire && matchesStatus;
    });

    // Tri
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case "name":
          comparison = a.nom.localeCompare(b.nom);
          break;
        case "code":
          comparison = a.code.localeCompare(b.code);
          break;
        case "created":
          comparison = new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          break;
        case "updated":
          comparison = new Date(a.updatedAt || 0).getTime() - new Date(b.updatedAt || 0).getTime();
          break;
        case "size":
          const sizeA = a.ouvrages?.length || 0;
          const sizeB = b.ouvrages?.length || 0;
          comparison = sizeA - sizeB;
          break;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [collections, searchTerm, selectedType, selectedRepertoire, showArchived, sortBy, sortOrder]);

  // Handlers
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Simuler un rafraîchissement
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Collections rafraîchies");
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Erreur lors du rafraîchissement");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = (format: "csv" | "excel" | "pdf") => {
    const ids = selectedCollections.length > 0 ? selectedCollections : undefined;
    onExport?.(format, ids);
    toast.success(`Export ${format} lancé`);
  };


  const handleSelectionChange = (selectedIds: string[]) => {
    setSelectedCollections(selectedIds);
  };

  const handleBulkAction = (action: "archive" | "export" | "transfer", collectionIds: string[]) => {
    switch (action) {
      case "archive":
        toast.info(`Archivage de ${collectionIds.length} collection(s)`);
        break;
      case "export":
        handleExport("csv");
        break;
      case "transfer":
        toast.info(`Transfert de ${collectionIds.length} collection(s)`);
        break;
    }
  };

  const handleViewCollection = (collection: Collection) => {
    onCollectionView?.(collection);
  };

  const handleEditCollection = (collection: Collection) => {
    onCollectionEdit?.(collection);
  };

  const handleArchiveCollection = (collection: Collection) => {
    if (onCollectionArchive) {
      onCollectionArchive(collection.id);
      toast.success(`Collection "${collection.nom}" archivée`);
    }
  };

  const handleTransferCollection = (collection: Collection) => {
    toast.info(`Transfert de "${collection.nom}"`);
    // Ici, on ouvrirait un modal pour choisir le répertoire cible
  };


  const handleCreateCollection = () => {
    toast.info("Création d'une nouvelle collection");
    // Ici, on ouvrirait le formulaire de création
  };

  const handleSortChange = (option: SortOption) => {
    if (sortBy === option) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(option);
      setSortOrder("asc");
    }
  };

  // Si chargement
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Collections</h2>
            <p className="text-gray-600">Chargement en cours...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec statistiques */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Collections</h2>
          <p className="text-gray-600">
            Organisation thématique du fonds documentaire BCC Kisangani
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
            Rafraîchir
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
              {selectedCollections.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport("csv")}>
                    Exporter la sélection ({selectedCollections.length})
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={handleCreateCollection}>
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle collection
          </Button>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Total</div>
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-blue-200">
          <CardContent className="p-4">
            <div className="text-sm text-blue-600">Avec ouvrages</div>
            <div className="text-2xl font-bold text-blue-900">{stats.avecOuvrages}</div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-purple-200">
          <CardContent className="p-4">
            <div className="text-sm text-purple-600">Spécialisées</div>
            <div className="text-2xl font-bold text-purple-900">{stats.specialisees}</div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-red-200">
          <CardContent className="p-4">
            <div className="text-sm text-red-600">Vides</div>
            <div className="text-2xl font-bold text-red-900">{stats.collectionsVides}</div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-green-200">
          <CardContent className="p-4">
            <div className="text-sm text-green-600">Taux d&apos;occupation</div>
            <div className="text-2xl font-bold text-green-900">{stats.tauxOccupation}%</div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-amber-200 col-span-2">
          <CardContent className="p-4">
            <div className="text-sm text-amber-600">Valeur totale estimée</div>
            <div className="text-2xl font-bold text-amber-900">
              {stats.valeurTotale.toLocaleString("fr-FR")} $
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barre de contrôles */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Recherche */}
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, code, description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Filtres et contrôles */}
            <div className="flex items-center gap-3">
              {/* Type */}
              <Select value={selectedType} onValueChange={setSelectedType}>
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

              {/* Répertoire */}
              <Select value={selectedRepertoire} onValueChange={setSelectedRepertoire}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Répertoire" />
                </SelectTrigger>
                <SelectContent>
                  {repertoireOptions.map(option => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Tri */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    Trier par
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleSortChange("name")}>
                    Nom {sortBy === "name" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortChange("code")}>
                    Code {sortBy === "code" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortChange("size")}>
                    Taille {sortBy === "size" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSortChange("created")}>
                    Date création {sortBy === "created" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Vue */}
              <div className="flex items-center border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("grid")}
                  className="h-8 w-8"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("list")}
                  className="h-8 w-8"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>

              {/* Switch archivés */}
              <div className="flex items-center gap-2">
                <Switch
                  checked={showArchived}
                  onCheckedChange={setShowArchived}
                  id="show-archived"
                />
                <label htmlFor="show-archived" className="text-sm text-gray-600">
                  Archivées
                </label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Résultats */}
      <div className="space-y-4">
        {selectedCollections.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-white">
                {selectedCollections.length} sélectionné(s)
              </Badge>
              <span className="text-sm text-blue-800">
                Actions disponibles sur la sélection
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction("export", selectedCollections)}
              >
                <Download className="w-4 h-4 mr-2" />
                Exporter
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction("transfer", selectedCollections)}
              >
                <Move className="w-4 h-4 mr-2" />
                Transférer
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction("archive", selectedCollections)}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Archive className="w-4 h-4 mr-2" />
                Archiver
              </Button>
            </div>
          </div>
        )}

        {viewMode === "table" ? (
          <CollectionsTable
            collections={filteredCollections}
            selectedCollections={selectedCollections}
            onSelectionChange={handleSelectionChange}
            onCollectionView={handleViewCollection}
            onCollectionEdit={handleEditCollection}
            onCollectionArchive={handleArchiveCollection}
            onCollectionTransfer={handleTransferCollection}
            onBulkAction={handleBulkAction}
            showActions={userQualite !== "ETUDIANT"}
            showSelection={userQualite !== "ETUDIANT"}
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCollections.map((collection) => (
              <CollectionCard
                key={collection.id}
                collection={collection}
                onView={handleViewCollection}
                onEdit={handleEditCollection}
                onArchive={handleArchiveCollection}
                onTransfer={handleTransferCollection}
                showActions={userQualite !== "ETUDIANT"}
                compact={false}
              />
            ))}
          </div>
        ) : (
          // Mode liste (cartes compactes)
          <div className="space-y-3">
            {filteredCollections.map((collection) => (
              <CollectionCard
                key={collection.id}
                collection={collection}
                onView={handleViewCollection}
                onEdit={handleEditCollection}
                onArchive={handleArchiveCollection}
                onTransfer={handleTransferCollection}
                showActions={userQualite !== "ETUDIANT"}
                compact={true}
              />
            ))}
          </div>
        )}

        {/* Message si aucun résultat */}
        {filteredCollections.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-gray-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Aucune collection trouvée
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {searchTerm
                      ? `Aucun résultat pour "${searchTerm}". Essayez d'autres termes.`
                      : "Aucune collection ne correspond aux filtres sélectionnés."}
                  </p>
                </div>
                <div className="pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedType("all");
                      setSelectedRepertoire("all");
                    }}
                  >
                    Réinitialiser les filtres
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Pied de page avec informations */}
      <div className="border-t pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-sm text-gray-600">
            <div className="font-medium text-gray-900 mb-1">
              BCC Kisangani - Système de gestion des collections
            </div>
            <p>
              {filteredCollections.length} collection(s) affichée(s) • 
              Dernière mise à jour: {new Date().toLocaleDateString("fr-FR")}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-xs">
              <Shield className="w-3 h-3 mr-1" />
              {stats.specialisees} collection(s) spécialisée(s)
            </Badge>
            <Badge variant="outline" className="text-xs">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {stats.collectionsVides} collection(s) vide(s)
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}