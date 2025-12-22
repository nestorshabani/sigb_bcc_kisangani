// src/app/(dashboard)/directeur/exemplaires/page.tsx
"use client";

import { useState, useMemo } from "react";
import {
  Book,
  Scan,
  Plus,
  Filter,
  Download,
  AlertTriangle,
  Calendar,
  MapPin,
  Users,
  TrendingUp,
  Eye,
  Edit,
  Trash2,
  Search,
  ChevronDown,
  Printer,
  Shield,
  Wrench,
  Clock,
} from "lucide-react";

// Composants exemplaires
import ExemplairesTable from "@/components/bibliotheque/exemplaires/ExemplairesTable";
import FicheExemplaire from "@/components/bibliotheque/exemplaires/FicheExemplaire";
import FormulaireExemplaire from "@/components/bibliotheque/exemplaires/FormulaireExemplaire";
import ScannerExemplaire from "@/components/bibliotheque/exemplaires/ScannerExemplaire";

// Composants UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

// Types
import type {
  Exemplaire,
  ScanResult,
  OuvrageBase,
  ExemplaireFormData,
} from "@/types/exemplaires";
import { QualiteUtilisateur, EtatExemplaire } from "@prisma/client";

// Données mockées
const MOCK_EXEMPLAIRES: Exemplaire[] = [
  {
    id: "ex-001",
    codeBarre: "BCC-ECON-001-A",
    codeRFID: "RFID-ECON-001-A",
    numeroInventaire: "INV-2024-001-A",
    etat: EtatExemplaire.DISPONIBLE,
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-01-15"),
    dateDernierControle: new Date("2024-06-01"),
    dateProchainControle: new Date("2025-01-15"),
    valeurAssurance: 45.5,
    notes: "Nouvel exemplaire",
    estEmpruntable: true,
    localisation: "Salle Économie • Rayon A3 • Position 12",
    ouvrageId: "ouv-001",
    ouvrage: {
      id: "ouv-001",
      titre: "Économie Monétaire et Bancaire en Afrique",
      auteur: "Dr. Pierre Mbayo",
      isbn: "978-2-08-151234-5",
      editeur: "Presses Universitaires du Congo",
      anneePublication: 2023,
      langue: "français",
      cote: "330.1 MBA",
      format: "RELIÉ",
      estRare: false,
      estNumerique: false,
    },
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-06-01"),
  },
  {
    id: "ex-002",
    codeBarre: "BCC-FIN-012-B",
    codeRFID: "RFID-FIN-012-B",
    numeroInventaire: "INV-2024-012-B",
    etat: EtatExemplaire.EMPRUNTE,
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-02-20"),
    dateDernierControle: new Date("2024-05-15"),
    dateProchainControle: new Date("2025-02-20"),
    valeurAssurance: 32.0,
    notes: "Très demandé",
    estEmpruntable: true,
    localisation: "Salle Finance • Rayon B2 • Position 8",
    ouvrageId: "ouv-002",
    ouvrage: {
      id: "ouv-002",
      titre: "Systèmes Financiers Internationaux",
      auteur: "Prof. Sophie Nzuzi",
      isbn: "978-2-91-456789-0",
      editeur: "Éditions Afrique Économie",
      anneePublication: 2024,
      langue: "français",
      cote: "332.1 NZU",
      format: "BROCHÉ",
      estRare: false,
      estNumerique: false,
    },
    createdAt: new Date("2024-02-20"),
    updatedAt: new Date("2024-08-10"),
  },
];

interface OuvrageSelectItem extends OuvrageBase {
  label: string;
}

const MOCK_OUVRAGES: OuvrageSelectItem[] = MOCK_EXEMPLAIRES.map((ex) => ({
  id: ex.ouvrage!.id,
  titre: ex.ouvrage!.titre,
  auteur: ex.ouvrage!.auteur,
  isbn: ex.ouvrage!.isbn,
  editeur: ex.ouvrage!.editeur,
  anneePublication: ex.ouvrage!.anneePublication,
  langue: ex.ouvrage!.langue,
  cote: ex.ouvrage!.cote,
  format: ex.ouvrage!.format,
  estRare: ex.ouvrage!.estRare,
  estNumerique: ex.ouvrage!.estNumerique,
  label: `${ex.ouvrage!.titre} - ${ex.ouvrage!.auteur} (${
    ex.ouvrage!.anneePublication
  })`,
}));

export default function DirecteurExemplairesPage() {
  // États principaux
  const [exemplaires, setExemplaires] =
    useState<Exemplaire[]>(MOCK_EXEMPLAIRES);
  const [selectedExemplaire, setSelectedExemplaire] =
    useState<Exemplaire | null>(null);
  const [viewMode, setViewMode] = useState<
    "list" | "details" | "form" | "scanner"
  >("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scannerMode, setScannerMode] = useState<
    "EMPRUNT" | "RETOUR" | "CONTROLE" | "INVENTAIRE"
  >("INVENTAIRE");

  // États modales
  const [showScanner, setShowScanner] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [exemplaireToDelete, setExemplaireToDelete] = useState<string | null>(
    null
  );

  // Statistiques calculées avec useMemo
  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDaysFromNow = new Date(
      now.getTime() + 30 * 24 * 60 * 60 * 1000
    );

    return {
      total: exemplaires.length,
      disponibles: exemplaires.filter(
        (e) => e.etat === EtatExemplaire.DISPONIBLE
      ).length,
      empruntes: exemplaires.filter((e) => e.etat === EtatExemplaire.EMPRUNTE)
        .length,
      enRetard: exemplaires.filter((e) => e.etat === EtatExemplaire.EN_RETARD)
        .length,
      enMaintenance: exemplaires.filter(
        (e) => e.etat === EtatExemplaire.EN_RESTAURATION
      ).length,
      besoinControle: exemplaires.filter(
        (e) =>
          e.dateProchainControle &&
          new Date(e.dateProchainControle) <= thirtyDaysFromNow
      ).length,
      valeurTotale: exemplaires.reduce(
        (sum, e) => sum + (e.valeurAssurance || 0),
        0
      ),
      tauxDisponibilite:
        exemplaires.length > 0
          ? Math.round(
              (exemplaires.filter((e) => e.etat === EtatExemplaire.DISPONIBLE)
                .length /
                exemplaires.length) *
                100
            )
          : 0,
      exemplairesRares: exemplaires.filter((e) => e.ouvrage?.estRare).length,
    };
  }, [exemplaires]);

  // Handlers
  const handleExemplaireSelect = (exemplaire: Exemplaire) => {
    setSelectedExemplaire(exemplaire);
    setViewMode("details");
  };

  const handleEditExemplaire = (exemplaire: Exemplaire) => {
    setSelectedExemplaire(exemplaire);
    setViewMode("form");
  };

  const handleDeleteExemplaire = (exemplaireIds: string[]) => {
    setExemplaireToDelete(exemplaireIds.join(","));
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (exemplaireToDelete) {
      const ids = exemplaireToDelete.split(",");
      setExemplaires((prev) => prev.filter((e) => !ids.includes(e.id)));
      toast.success(
        `${ids.length} exemplaire${ids.length > 1 ? "s" : ""} supprimé${
          ids.length > 1 ? "s" : ""
        }`
      );
      setShowDeleteConfirm(false);
      setExemplaireToDelete(null);

      if (
        viewMode === "details" &&
        selectedExemplaire &&
        ids.includes(selectedExemplaire.id)
      ) {
        setViewMode("list");
        setSelectedExemplaire(null);
      }
    }
  };

  const handleNouvelExemplaire = () => {
    setSelectedExemplaire(null);
    setViewMode("form");
  };

  const handleScanComplete = (result: ScanResult) => {
    if (result.exemplaire) {
      setSelectedExemplaire(result.exemplaire);
      setViewMode("details");
      toast.info("Exemplaire scanné trouvé", {
        description: result.exemplaire.ouvrage?.titre || "Sans titre",
      });
    }
  };

  const handleFormSubmit = async (data: ExemplaireFormData) => {
    setIsLoading(true);

    try {
      // Simulation d'appel API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const ouvrageTrouve = MOCK_OUVRAGES.find((o) => o.id === data.ouvrageId);

      if (selectedExemplaire) {
        // Mise à jour
        setExemplaires((prev) =>
          prev.map((e) =>
            e.id === selectedExemplaire.id
              ? {
                  ...e,
                  ...data,
                  codeRFID: data.codeRFID || null,
                  ouvrage: ouvrageTrouve || e.ouvrage,
                  updatedAt: new Date(),
                }
              : e
          )
        );
        toast.success("Exemplaire mis à jour");
        setViewMode("details");
      } else {
        // Création
        const nouvelExemplaire: Exemplaire = {
          id: `ex-new-${Date.now()}`,
          codeBarre: data.codeBarre,
          codeRFID: data.codeRFID || null,
          numeroInventaire: data.numeroInventaire,
          etat: data.etat,
          etatConservation: data.etatConservation,
          localisation: data.localisation,
          valeurAssurance: data.valeurAssurance,
          notes: data.notes,
          estEmpruntable: data.estEmpruntable,
          dateAcquisition: data.dateAcquisition || new Date(),
          dateDernierControle: data.dateDernierControle,
          dateProchainControle: data.dateProchainControle,
          ouvrageId: data.ouvrageId,
          ouvrage: ouvrageTrouve || undefined,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setExemplaires((prev) => [nouvelExemplaire, ...prev]);
        toast.success("Exemplaire créé");
        setSelectedExemplaire(nouvelExemplaire);
        setViewMode("details");
      }
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = (exemplaire: Exemplaire) => {
    toast.info("Impression en cours...", {
      description: `Étiquette pour ${exemplaire.codeBarre}`,
    });
  };

  const handleExport = (format: "csv" | "excel" | "pdf") => {
    toast.success(`Export ${format} lancé`, {
      description: "Le fichier sera téléchargé automatiquement",
    });
  };

  // Vue loading initiale
  if (isLoading && viewMode === "list") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Book className="w-10 h-10 text-blue-600" />
          </div>
        </div>
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Chargement des exemplaires
          </h2>
          <p className="text-gray-600 max-w-md">
            Préparation du catalogue des exemplaires de la BCC Kisangani...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Scanner Dialog */}
      <Dialog open={showScanner} onOpenChange={setShowScanner}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scan className="w-5 h-5" />
              Scanner d&apos;exemplaires
            </DialogTitle>
          </DialogHeader>
          <ScannerExemplaire
            onScanComplete={handleScanComplete}
            onExemplaireSelect={handleExemplaireSelect}
            onClose={() => setShowScanner(false)}
            mode={scannerMode}
          />
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Confirmer la suppression
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>
              Êtes-vous sûr de vouloir supprimer{" "}
              {exemplaireToDelete?.split(",").length || 1} exemplaire
              {exemplaireToDelete?.split(",").length !== 1 ? "s" : ""} ?
            </p>
            <p className="text-sm text-gray-600">
              Cette action est irréversible. Tous les historiques d&apos;emprunt
              et de maintenance associés seront également supprimés.
            </p>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Annuler
              </Button>
              <Button variant="destructive" onClick={confirmDelete}>
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer définitivement
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* En-tête de page */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-xl">
              <Book className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestion des Exemplaires
              </h1>
              <p className="text-gray-600">
                Patrimoine physique de la Bibliothèque de la BCC Kisangani •
                Traçabilité RFID/Code-barre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Badge variant="outline" className="border-blue-200 text-blue-700">
              {stats.total} exemplaires
            </Badge>
            <Badge
              variant="outline"
              className="border-green-200 text-green-700"
            >
              {stats.tauxDisponibilite}% disponibles
            </Badge>
            <Badge
              variant="outline"
              className="border-amber-200 text-amber-700"
            >
              {stats.besoinControle} contrôles urgents
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-gray-300">
                <Scan className="w-4 h-4 mr-2" />
                Scanner
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setScannerMode("INVENTAIRE");
                  setShowScanner(true);
                }}
              >
                <MapPin className="w-4 h-4 mr-2" />
                Inventaire
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setScannerMode("EMPRUNT");
                  setShowScanner(true);
                }}
              >
                <Book className="w-4 h-4 mr-2" />
                Emprunt
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setScannerMode("RETOUR");
                  setShowScanner(true);
                }}
              >
                <Clock className="w-4 h-4 mr-2" />
                Retour
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setScannerMode("CONTROLE");
                  setShowScanner(true);
                }}
              >
                <Eye className="w-4 h-4 mr-2" />
                Contrôle
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-gray-300">
                <Download className="w-4 h-4 mr-2" />
                Exporter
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

          <Button
            onClick={handleNouvelExemplaire}
            className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvel exemplaire
          </Button>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Total</div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.total}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-green-200">
          <CardContent className="p-4">
            <div className="text-sm text-green-600">Disponibles</div>
            <div className="text-2xl font-bold text-green-900">
              {stats.disponibles}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-blue-200">
          <CardContent className="p-4">
            <div className="text-sm text-blue-600">Empruntés</div>
            <div className="text-2xl font-bold text-blue-900">
              {stats.empruntes}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-red-200">
          <CardContent className="p-4">
            <div className="text-sm text-red-600">En retard</div>
            <div className="text-2xl font-bold text-red-900">
              {stats.enRetard}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-amber-200">
          <CardContent className="p-4">
            <div className="text-sm text-amber-600">Maintenance</div>
            <div className="text-2xl font-bold text-amber-900">
              {stats.enMaintenance}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-purple-200">
          <CardContent className="p-4">
            <div className="text-sm text-purple-600">Rares</div>
            <div className="text-2xl font-bold text-purple-900">
              {stats.exemplairesRares}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-indigo-200 col-span-2">
          <CardContent className="p-4">
            <div className="text-sm text-indigo-600">
              Valeur assurance totale
            </div>
            <div className="text-2xl font-bold text-indigo-900">
              {stats.valeurTotale.toLocaleString("fr-FR")} $
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contenu principal basé sur le mode de vue */}
      {viewMode === "list" && (
        <>
          {/* Barre de recherche et filtres */}
          <Card className="border border-gray-200">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-2xl">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="search"
                    placeholder="Rechercher par code-barre, RFID, titre, auteur, localisation..."
                    className="pl-10 pr-4 py-2.5"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="border-gray-300">
                        <Filter className="w-4 h-4 mr-2" />
                        Filtres
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem>Disponibles seulement</DropdownMenuItem>
                      <DropdownMenuItem>
                        Empruntables seulement
                      </DropdownMenuItem>
                      <DropdownMenuItem>Exemplaires rares</DropdownMenuItem>
                      <DropdownMenuItem>Contrôles urgents</DropdownMenuItem>
                      <DropdownMenuItem>Besoin maintenance</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="outline"
                    onClick={() => setShowScanner(true)}
                  >
                    <Scan className="w-4 h-4 mr-2" />
                    Scanner
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tableau des exemplaires */}
          <ExemplairesTable
            userQualite={QualiteUtilisateur.DIRECTEUR}
            onExemplaireSelect={handleExemplaireSelect}
            onEdit={handleEditExemplaire}
            onDelete={handleDeleteExemplaire}
            onScannerClick={() => setShowScanner(true)}
            onNouvelExemplaire={handleNouvelExemplaire}
            showActions={true}
          />
        </>
      )}

      {viewMode === "details" && selectedExemplaire && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setViewMode("list")}
              className="mb-4"
            >
              ← Retour à la liste
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => handlePrint(selectedExemplaire)}
              >
                <Printer className="w-4 h-4 mr-2" />
                Imprimer étiquette
              </Button>
              <Button
                variant="outline"
                onClick={() => handleEditExemplaire(selectedExemplaire)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Modifier
              </Button>
            </div>
          </div>

          <FicheExemplaire
            exemplaire={selectedExemplaire}
            onEdit={handleEditExemplaire}
            onDelete={(id) => handleDeleteExemplaire([id])}
            onClose={() => setViewMode("list")}
            onScannerClick={() => setShowScanner(true)}
            onPrint={handlePrint}
          />
        </div>
      )}

      {viewMode === "form" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setViewMode("list")}
              className="mb-4"
            >
              ← Retour à la liste
            </Button>
            <div className="text-sm text-gray-500">
              {selectedExemplaire ? "Modification" : "Création"}{" "}
              d&apos;exemplaire
            </div>
          </div>

          <FormulaireExemplaire
            exemplaire={selectedExemplaire || undefined}
            ouvrages={MOCK_OUVRAGES}
            onSubmit={handleFormSubmit}
            onCancel={() => setViewMode("list")}
            onScannerClick={() => setShowScanner(true)}
            isLoading={isLoading}
            isEditing={!!selectedExemplaire}
          />
        </div>
      )}

      {/* Indicateurs de performance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border border-blue-100 bg-blue-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-blue-700 mb-1">
                  Taux de disponibilité
                </div>
                <div className="text-xl font-bold text-blue-900">
                  {stats.tauxDisponibilite}%
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="border border-green-100 bg-green-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-green-700 mb-1">
                  Exemplaires empruntables
                </div>
                <div className="text-xl font-bold text-green-900">
                  {exemplaires.filter((e) => e.estEmpruntable).length}
                </div>
              </div>
              <Users className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="border border-amber-100 bg-amber-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-amber-700 mb-1">
                  Contrôles ce mois
                </div>
                <div className="text-xl font-bold text-amber-900">
                  {stats.besoinControle}
                </div>
              </div>
              <Calendar className="w-8 h-8 text-amber-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pied de page avec informations */}
      <div className="text-sm text-gray-500 border-t pt-6">
        <p className="font-medium text-gray-900 mb-2">
          BCC Kisangani - Système de Gestion des Exemplaires
        </p>
        <p>
          Cette interface permet la gestion complète du patrimoine physique de
          la bibliothèque, incluant la traçabilité RFID, le suivi des états de
          conservation, et la gestion des cycles de vie.
        </p>
        <div className="flex items-center gap-4 mt-3">
          <Badge variant="outline" className="text-xs">
            <Shield className="w-3 h-3 mr-1" />
            {stats.exemplairesRares} exemplaires rares protégés
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Wrench className="w-3 h-3 mr-1" />
            Maintenance préventive active
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Scan className="w-3 h-3 mr-1" />
            Traçabilité RFID/Code-barre
          </Badge>
        </div>
      </div>
    </div>
  );
}
