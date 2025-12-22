// src/app/(dashboard)/directeur/collections/page.tsx
"use client";

import { useState, useMemo } from "react";
import {
  BookOpen,
  Plus,
  RefreshCw,
  Shield,
  Newspaper,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

// Composants Collections
import CollectionsManager from "@/components/bibliotheque/collections/CollectionsManager";
import FicheCollection from "@/components/bibliotheque/collections/FicheCollection";
import CollectionForm from "@/components/bibliotheque/collections/CollectionForm";
import CollectionStats from "@/components/bibliotheque/collections/CollectionStats";
import TransferCollectionDialog from "@/components/bibliotheque/collections/TransferCollectionDialog";

// Composants UI
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Types
import type {
  Collection,
  CollectionFormData,
  CollectionDetaillee,
  RepertoireBase,
  CollectionOption,
} from "@/types/collections";

// Données mockées
const MOCK_REPERTOIRES: RepertoireBase[] = [
  {
    id: "rep-001",
    nom: "Sciences Économiques",
    code: "ECO",
    chemin: "/ECO",
    niveau: 1,
  },
  {
    id: "rep-002",
    nom: "Finances & Banque",
    code: "FIN",
    chemin: "/FIN",
    niveau: 1,
  },
  {
    id: "rep-003",
    nom: "Droit & Régulation",
    code: "DRO",
    chemin: "/DRO",
    niveau: 1,
  },
  { id: "rep-004", nom: "Management", code: "MAN", chemin: "/MAN", niveau: 1 },
  {
    id: "rep-005",
    nom: "Archives Historiques",
    code: "ARC",
    chemin: "/ARC",
    niveau: 2,
  },
];

const MOCK_COLLECTIONS: Collection[] = [
  {
    id: "col-001",
    nom: "Collection Économie Monétaire",
    description:
      "Ouvrages spécialisés en économie monétaire et politique monétaire",
    code: "COL-ECON-MON",
    repertoireId: "rep-001",
    estSpecialisee: false,
    repertoire: MOCK_REPERTOIRES[0],
    ouvrages: [
      {
        id: "ouv-001",
        titre: "Économie Monétaire et Bancaire",
        auteur: "Dr. Pierre Mbayo",
        isbn: "978-2-08-151234-5",
        editeur: "Presses Universitaires du Congo",
        anneePublication: 2023,
        langue: "français",
        cote: "330.1 MBA",
        format: "RELIÉ",
        estRare: false,
        estNumerique: false,
        valeurAssurance: 45.5,
        createdAt: 0,
      },
    ],
    abonnements: [
      {
        id: "abn-001",
        titrePeriodique: "Revue Économique Africaine",
        issn: "1234-5678",
        editeur: "Éditions Continentales",
        frequence: "TRIMESTRIEL",
        dateDebut: new Date("2024-01-01"),
        dateFin: new Date("2024-12-31"),
        prix: 250.0,
        statut: "ACTIF",
      },
    ],
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-08-20"),
  },
];

// Préparer les options pour les sélecteurs
const REPERTOIRE_OPTIONS = MOCK_REPERTOIRES.map((r) => ({
  ...r,
  label: `${r.nom} (${r.code})`,
}));

const COLLECTION_OPTIONS: CollectionOption[] = MOCK_COLLECTIONS.map((c) => ({
  id: c.id,
  nom: c.nom,
  code: c.code,
  repertoireId: c.repertoireId,
  label: `${c.nom} (${c.code})`,
}));

export default function DirecteurCollectionsPage() {
  // États principaux
  const [collections, setCollections] =
    useState<Collection[]>(MOCK_COLLECTIONS);
  const [selectedCollection, setSelectedCollection] =
    useState<Collection | null>(null);
  const [viewMode, setViewMode] = useState<
    "manager" | "details" | "form" | "stats"
  >("manager");
  const [isLoading, setIsLoading] = useState(false);

  // États pour les modales
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [collectionToTransfer, setCollectionToTransfer] =
    useState<Collection | null>(null);

  // Calcul des statistiques globales
  const globalStats = useMemo(() => {
    const total = collections.length;
    const specialisees = collections.filter((c) => c.estSpecialisee).length;
    const totalOuvrages = collections.reduce(
      (sum, c) => sum + (c.ouvrages?.length || 0),
      0
    );
    const ouvragesRares = collections.reduce(
      (sum, c) => sum + (c.ouvrages?.filter((o) => o.estRare).length || 0),
      0
    );
    const abonnementsActifs = collections.reduce(
      (sum, c) =>
        sum + (c.abonnements?.filter((a) => a.statut === "ACTIF").length || 0),
      0
    );

    // CORRECTION : Calcul correct de valeurTotale
    const valeurTotale = collections.reduce((sum, c) => {
      const valeurCollection =
        c.ouvrages?.reduce(
          (ouvrageSum, ouvrage) => ouvrageSum + (ouvrage.valeurAssurance || 0),
          0
        ) || 0;
      return sum + valeurCollection;
    }, 0);

    return {
      total,
      specialisees,
      totalOuvrages,
      ouvragesRares,
      abonnementsActifs,
      valeurTotale,
      tauxSpecialisees:
        total > 0 ? Math.round((specialisees / total) * 100) : 0,
    };
  }, [collections]);

  // Handlers
  const handleCollectionSelect = (collection: Collection) => {
    setSelectedCollection(collection);
    setViewMode("details");
  };

  const handleCollectionEdit = (collection: Collection) => {
    setSelectedCollection(collection);
    setViewMode("form");
  };

  const handleNouvelleCollection = () => {
    setSelectedCollection(null);
    setViewMode("form");
  };

  const handleFormSubmit = async (data: CollectionFormData) => {
    setIsLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (selectedCollection) {
        // Mise à jour
        setCollections((prev) =>
          prev.map((c) =>
            c.id === selectedCollection.id
              ? {
                  ...c,
                  ...data,
                  repertoire:
                    REPERTOIRE_OPTIONS.find(
                      (r) => r.id === data.repertoireId
                    ) || c.repertoire,
                  updatedAt: new Date(),
                }
              : c
          )
        );
        toast.success("Collection mise à jour");
        setViewMode("details");
      } else {
        // Création
        const nouvelleCollection: Collection = {
          id: `col-new-${Date.now()}`,
          ...data,
          repertoire: REPERTOIRE_OPTIONS.find(
            (r) => r.id === data.repertoireId
          )!,
          ouvrages: [],
          abonnements: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setCollections((prev) => [nouvelleCollection, ...prev]);
        toast.success("Collection créée");
        setSelectedCollection(nouvelleCollection);
        setViewMode("details");
      }
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCollectionDelete = async (collectionId: string) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setCollections((prev) => prev.filter((c) => c.id !== collectionId));

      if (selectedCollection?.id === collectionId) {
        setSelectedCollection(null);
        setViewMode("manager");
      }

      toast.success("Collection supprimée");
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCollectionArchive = async (id: string) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // Logique d'archivage ici
      setCollections((prev) =>
        prev.map((c) => (c.id === id ? { ...c, estArchive: true } : c))
      );
      toast.success("Collection archivée");
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Erreur lors de l'archivage");
    } finally {
      setIsLoading(false);
    }
  };

  // CORRECTION : Fonction avec la bonne signature
  const handleCollectionTransfer = async (
    id: string,
    targetRepertoireId: string
  ) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setCollections((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, repertoireId: targetRepertoireId } : c
        )
      );

      toast.success("Collection transférée");
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Erreur lors du transfert");
    } finally {
      setIsLoading(false);
    }
  };

  // CORRECTION : Fonction avec la bonne signature
  const handleCollectionUpdate = async (id: string) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const collectionToUpdate = collections.find((c) => c.id === id);
      if (!collectionToUpdate) return;

      handleCollectionEdit(collectionToUpdate);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = (
    format: "csv" | "excel" | "pdf",
    collectionIds?: string[]
  ) => {
    const count = collectionIds ? collectionIds.length : collections.length;
    toast.success(`Export ${format} lancé pour ${count} collection(s)`);
  };

  const handleImport = () => {
    toast.info("Import de collections");
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast.success("Données rafraîchies");
    }, 1000);
  };

  // Préparer les données pour CollectionStats
  const getCollectionDetaillee = (
    collection: Collection
  ): CollectionDetaillee => {
    const stats = {
      totalOuvrages: collection.ouvrages?.length || 0,
      ouvragesDisponibles: collection.ouvrages?.length || 0,
      ouvragesEmpruntes: 0,
      ouvragesRares: collection.ouvrages?.filter((o) => o.estRare).length || 0,
      ouvragesNumeriques:
        collection.ouvrages?.filter((o) => o.estNumerique).length || 0,
      valeurTotale:
        collection.ouvrages?.reduce(
          (sum, o) => sum + (o.valeurAssurance || 0),
          0
        ) || 0,
      abonnementsActifs:
        collection.abonnements?.filter((a) => a.statut === "ACTIF").length || 0,
      tauxRotation: 2.4,
    };

    return {
      ...collection,
      statistiques: stats,
      tendances: [
        {
          mois: "Jan",
          nouveauxOuvrages: 12,
          emprunts: 45,
          consultations: 120,
        },
      ],
    };
  };

  // Si chargement initial
  if (isLoading && viewMode === "manager") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-blue-600" />
          </div>
        </div>
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Chargement des collections
          </h2>
          <p className="text-gray-600 max-w-md">
            Préparation du catalogue des collections de la BCC Kisangani...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Transfer Dialog */}
      {showTransferDialog && collectionToTransfer && (
        <TransferCollectionDialog
          open={showTransferDialog}
          onOpenChange={setShowTransferDialog}
          collection={collectionToTransfer}
          repertoires={MOCK_REPERTOIRES}
          collections={COLLECTION_OPTIONS}
          onTransfer={async (data) => {
            await handleCollectionTransfer(
              data.collectionId,
              data.targetRepertoireId
            );
            setShowTransferDialog(false);
            setCollectionToTransfer(null);
          }}
          isLoading={isLoading}
        />
      )}

      {/* En-tête de page */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-xl">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestion des Collections
              </h1>
              <p className="text-gray-600">
                Organisation thématique du fonds documentaire BCC Kisangani
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Badge variant="outline" className="border-blue-200 text-blue-700">
              {globalStats.total} collections
            </Badge>
            <Badge
              variant="outline"
              className="border-green-200 text-green-700"
            >
              {globalStats.totalOuvrages} ouvrages
            </Badge>
            <Badge
              variant="outline"
              className="border-purple-200 text-purple-700"
            >
              {globalStats.specialisees} spécialisées
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {viewMode !== "manager" && (
            <Button
              variant="outline"
              onClick={() => {
                setViewMode("manager");
                setSelectedCollection(null);
              }}
              className="mb-4"
            >
              ← Retour à la liste
            </Button>
          )}

          {viewMode === "manager" && (
            <>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                />
                Actualiser
              </Button>

              <Button
                onClick={handleNouvelleCollection}
                className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle collection
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Statistiques globales */}
      {viewMode === "manager" && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600">Collections</div>
              <div className="text-2xl font-bold text-gray-900">
                {globalStats.total}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-blue-200">
            <CardContent className="p-4">
              <div className="text-sm text-blue-600">Ouvrages total</div>
              <div className="text-2xl font-bold text-blue-900">
                {globalStats.totalOuvrages}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-purple-200">
            <CardContent className="p-4">
              <div className="text-sm text-purple-600">Spécialisées</div>
              <div className="text-2xl font-bold text-purple-900">
                {globalStats.specialisees}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-green-200">
            <CardContent className="p-4">
              <div className="text-sm text-green-600">Ouvrages rares</div>
              <div className="text-2xl font-bold text-green-900">
                {globalStats.ouvragesRares}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-amber-200">
            <CardContent className="p-4">
              <div className="text-sm text-amber-600">Abonnements</div>
              <div className="text-2xl font-bold text-amber-900">
                {globalStats.abonnementsActifs}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-red-200">
            <CardContent className="p-4">
              <div className="text-sm text-red-600">Collections vides</div>
              <div className="text-2xl font-bold text-red-900">
                {
                  collections.filter((c) => (c.ouvrages?.length || 0) === 0)
                    .length
                }
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-indigo-200 col-span-2">
            <CardContent className="p-4">
              <div className="text-sm text-indigo-600">
                Valeur assurance totale
              </div>
              <div className="text-2xl font-bold text-indigo-900">
                {globalStats.valeurTotale.toLocaleString("fr-FR")} $
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contenu principal basé sur le mode */}
      {viewMode === "manager" && (
        <CollectionsManager
          collections={collections}
          repertoires={REPERTOIRE_OPTIONS}
          onCollectionCreate={handleFormSubmit}
          onCollectionUpdate={handleCollectionUpdate}
          onCollectionDelete={handleCollectionDelete}
          onCollectionArchive={handleCollectionArchive}
          onCollectionTransfer={handleCollectionTransfer}
          onCollectionView={handleCollectionSelect}
          onCollectionEdit={handleCollectionEdit}
          onExport={handleExport}
          onImport={handleImport}
          userQualite="DIRECTEUR"
          isLoading={isLoading}
        />
      )}

      {viewMode === "details" && selectedCollection && (
        <FicheCollection
          collection={selectedCollection}
          onEdit={handleCollectionEdit}
          onArchive={() => handleCollectionArchive(selectedCollection.id)}
          onTransfer={() => {
            setCollectionToTransfer(selectedCollection);
            setShowTransferDialog(true);
          }}
          onPrint={() => toast.info("Impression de la fiche")}
          onExport={() => toast.info("Export des données")}
          onClose={() => setViewMode("manager")}
          onAddOuvrage={() => toast.info("Ajout d'ouvrage")}
          onAddAbonnement={() => toast.info("Ajout d'abonnement")}
        />
      )}

      {viewMode === "form" && (
        <CollectionForm
          collection={selectedCollection || undefined}
          repertoires={REPERTOIRE_OPTIONS}
          onSubmit={handleFormSubmit}
          onCancel={() =>
            setViewMode(selectedCollection ? "details" : "manager")
          }
          onScannerClick={() => toast.info("Scanner")}
          isLoading={isLoading}
          isEditing={!!selectedCollection}
        />
      )}

      {viewMode === "stats" && selectedCollection && (
        <CollectionStats
          collection={getCollectionDetaillee(selectedCollection)}
          periode="30j"
          onPeriodeChange={(periode) =>
            console.log("Période changée:", periode)
          }
          onExport={(format) => handleExport(format, [selectedCollection.id])}
          onRefresh={handleRefresh}
          isLoading={isLoading}
        />
      )}

      {/* Indicateurs de performance */}
      {viewMode === "manager" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border border-blue-100 bg-blue-50/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-blue-700 mb-1">
                    Taux de spécialisation
                  </div>
                  <div className="text-xl font-bold text-blue-900">
                    {globalStats.tauxSpecialisees}%
                  </div>
                </div>
                <Shield className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="border border-green-100 bg-green-50/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-green-700 mb-1">
                    Ouvrages par collection
                  </div>
                  <div className="text-xl font-bold text-green-900">
                    {globalStats.total > 0
                      ? Math.round(
                          globalStats.totalOuvrages / globalStats.total
                        )
                      : 0}
                  </div>
                </div>
                <BookOpen className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="border border-amber-100 bg-amber-50/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-amber-700 mb-1">
                    Valeur moyenne
                  </div>
                  <div className="text-xl font-bold text-amber-900">
                    {globalStats.total > 0
                      ? Math.round(
                          globalStats.valeurTotale / globalStats.total
                        ).toLocaleString("fr-FR")
                      : 0}{" "}
                    $
                  </div>
                </div>
                <TrendingUp className="w-8 h-8 text-amber-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Pied de page avec informations */}
      <div className="text-sm text-gray-500 border-t pt-6">
        <p className="font-medium text-gray-900 mb-2">
          BCC Kisangani - Système de Gestion des Collections
        </p>
        <p>
          Cette interface permet la gestion complète des collections
          documentaires.
        </p>
        <div className="flex items-center gap-4 mt-3">
          <Badge variant="outline" className="text-xs">
            <Shield className="w-3 h-3 mr-1" />
            {globalStats.specialisees} collection(s) spécialisée(s)
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Newspaper className="w-3 h-3 mr-1" />
            {globalStats.abonnementsActifs} abonnement(s) actif(s)
          </Badge>
          <Badge variant="outline" className="text-xs">
            <AlertTriangle className="w-3 h-3 mr-1" />
            {
              collections.filter((c) => (c.ouvrages?.length || 0) === 0).length
            }{" "}
            collection(s) vide(s)
          </Badge>
        </div>
      </div>
    </div>
  );
}
