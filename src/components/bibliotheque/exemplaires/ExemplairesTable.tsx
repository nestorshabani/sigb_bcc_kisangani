"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Eye,
  Edit,
  Trash2,
  Filter,
  Search,
  MoreVertical,
  Download,
  AlertTriangle,
  CheckCircle,
  Wrench,
  Shield,
  XCircle,
  Archive,
  Book,
  Calendar,
  MapPin,
  BarChart3,
  Scan,
  Plus,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Exemplaire, ExemplaireFiltres } from "@/types/exemplaires";
import type { EtatExemplaire, QualiteUtilisateur } from "@prisma/client";

// Données mockées basées sur ton schéma Prisma
const MOCK_EXEMPLAIRES: Exemplaire[] = [
  {
    id: "ex-001",
    codeBarre: "BCC-ECON-001-A",
    codeRFID: "RFID-ECON-001-A",
    numeroInventaire: "INV-2024-001-A",
    etat: "DISPONIBLE",
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-01-15"),
    dateDernierControle: new Date("2024-06-01"),
    dateProchainControle: new Date("2025-01-15"),
    valeurAssurance: 45.5,
    notes: "Nouvel exemplaire - Couverture rigide",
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
    codeRFID: null,
    numeroInventaire: "INV-2024-012-B",
    etat: "EMPRUNTE",
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-02-20"),
    dateDernierControle: new Date("2024-05-15"),
    dateProchainControle: new Date("2025-02-20"),
    valeurAssurance: 32.0,
    notes: "Très demandé par les chercheurs",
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
  {
    id: "ex-003",
    codeBarre: "BCC-DROIT-023-C",
    codeRFID: "RFID-DROIT-023",
    numeroInventaire: "INV-2024-023-C",
    etat: "EN_RESTAURATION",
    etatConservation: "MOYEN",
    dateAcquisition: new Date("2024-01-10"),
    dateDernierControle: new Date("2024-07-20"),
    dateProchainControle: new Date("2024-12-20"),
    valeurAssurance: 28.0,
    notes: "Reliure à renforcer - Pages en bon état",
    estEmpruntable: false,
    localisation: "Atelier de Restauration • Table 3",
    ouvrageId: "ouv-003",
    ouvrage: {
      id: "ouv-003",
      titre: "Droit Bancaire Congolais - Commenté",
      auteur: "Maître André Lokito",
      isbn: "978-2-99-789123-4",
      editeur: "Juris Congo Éditions",
      anneePublication: 2024,
      langue: "français",
      cote: "346.082 LOK",
      format: "RELIÉ",
      estRare: true,
      estNumerique: false,
    },
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-07-20"),
  },
  {
    id: "ex-004",
    codeBarre: "BCC-HIST-015-D",
    codeRFID: null,
    numeroInventaire: "INV-2024-015-D",
    etat: "HORS_PRET",
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-03-01"),
    dateDernierControle: new Date("2024-04-15"),
    dateProchainControle: new Date("2025-09-01"),
    valeurAssurance: 85.0,
    notes: "Exemplaire rare - Consultation sur place uniquement",
    estEmpruntable: false,
    localisation: "Réserve Spéciale • Armoire Sécurisée",
    ouvrageId: "ouv-004",
    ouvrage: {
      id: "ouv-004",
      titre: "Histoire de la Monnaie en RDC (1960-2024)",
      auteur: "Prof. Joseph Kabila (Jr.)",
      isbn: "978-2-77-456123-8",
      editeur: "Institut d'Histoire Économique",
      anneePublication: 2023,
      langue: "français",
      cote: "332.4 KAB",
      format: "RELIÉ",
      estRare: true,
      estNumerique: false,
    },
    createdAt: new Date("2024-03-01"),
    updatedAt: new Date("2024-04-15"),
  },
  {
    id: "ex-005",
    codeBarre: "BCC-RISK-008-E",
    codeRFID: "RFID-RISK-008",
    numeroInventaire: "INV-2024-008-E",
    etat: "DISPONIBLE",
    etatConservation: "BON",
    dateAcquisition: new Date("2024-02-12"),
    dateDernierControle: new Date("2024-05-30"),
    dateProchainControle: new Date("2025-02-12"),
    valeurAssurance: 35.0,
    notes: "Très demandé par les professionnels",
    estEmpruntable: true,
    localisation: "Salle Management • Rayon D4 • Position 3",
    ouvrageId: "ouv-005",
    ouvrage: {
      id: "ouv-005",
      titre: "Gestion des Risques Bancaires",
      auteur: "Dr. Chantal Mobutu",
      isbn: "978-2-88-321654-7",
      editeur: "Congo Business Press",
      anneePublication: 2024,
      langue: "français",
      cote: "332.1 MOB",
      format: "BROCHÉ",
      estRare: false,
      estNumerique: false,
    },
    createdAt: new Date("2024-02-12"),
    updatedAt: new Date("2024-05-30"),
  },
  {
    id: "ex-006",
    codeBarre: "BCC-COMPTA-032-F",
    codeRFID: null,
    numeroInventaire: "INV-2024-032-F",
    etat: "EN_RETARD",
    etatConservation: "BON",
    dateAcquisition: new Date("2024-01-25"),
    dateDernierControle: new Date("2024-04-10"),
    dateProchainControle: new Date("2025-01-25"),
    valeurAssurance: 28.0,
    notes: "En retard depuis 5 jours - Email envoyé",
    estEmpruntable: true,
    localisation: "Salle Comptabilité • Rayon F3 • Position 7",
    ouvrageId: "ouv-006",
    ouvrage: {
      id: "ouv-006",
      titre: "Comptabilité Analytique pour la Gestion",
      auteur: "Expert-comptable M. Tshisekedi",
      isbn: "978-2-66-789456-1",
      editeur: "Ordre des Experts-Comptables RDC",
      anneePublication: 2023,
      langue: "français",
      cote: "657 TSH",
      format: "BROCHÉ",
      estRare: false,
      estNumerique: false,
    },
    createdAt: new Date("2024-01-25"),
    updatedAt: new Date("2024-08-05"),
  },
];

interface ExemplairesTableProps {
  userQualite: QualiteUtilisateur;
  onExemplaireSelect?: (exemplaire: Exemplaire) => void;
  onEdit?: (exemplaire: Exemplaire) => void;
  onDelete?: (exemplaireIds: string[]) => void;
  onScannerClick?: () => void;
  onNouvelExemplaire?: () => void;
  showActions?: boolean;
}

const ETAT_CONFIG = {
  DISPONIBLE: {
    label: "Disponible",
    color: "bg-green-100 text-green-700",
    icon: CheckCircle,
  },
  EMPRUNTE: {
    label: "Emprunté",
    color: "bg-blue-100 text-blue-700",
    icon: Book,
  },
  EN_RETARD: {
    label: "En retard",
    color: "bg-red-100 text-red-700",
    icon: AlertTriangle,
  },
  PERDU: { label: "Perdu", color: "bg-gray-100 text-gray-700", icon: XCircle },
  EN_RESTAURATION: {
    label: "En restauration",
    color: "bg-amber-100 text-amber-700",
    icon: Wrench,
  },
  HORS_PRET: {
    label: "Hors prêt",
    color: "bg-purple-100 text-purple-700",
    icon: Shield,
  },
  RETIRE: {
    label: "Retiré",
    color: "bg-gray-100 text-gray-700",
    icon: Archive,
  },
};

const CONSERVATION_CONFIG = {
  EXCELLENT: { label: "Excellent", color: "bg-emerald-100 text-emerald-700" },
  BON: { label: "Bon", color: "bg-green-100 text-green-700" },
  MOYEN: { label: "Moyen", color: "bg-yellow-100 text-yellow-700" },
  MAUVAIS: { label: "Mauvais", color: "bg-orange-100 text-orange-700" },
  HORS_SERVICE: { label: "Hors service", color: "bg-red-100 text-red-700" },
};

export default function ExemplairesTable({
  onExemplaireSelect,
  onEdit,
  onDelete,
  onScannerClick,
  onNouvelExemplaire,
  showActions = true,
}: ExemplairesTableProps) {
  const [exemplaires, setExemplaires] =
    useState<Exemplaire[]>(MOCK_EXEMPLAIRES);
  const [selectedExemplaires, setSelectedExemplaires] = useState<string[]>([]);
  const [filtres, setFiltres] = useState<ExemplaireFiltres>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [isLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState<number>(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentTime(Date.now());
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Mettre à jour toutes les minutes

    return () => clearInterval(interval);
  }, []);

  // Statistiques en temps réel avec useMemo
  const stats = useMemo(() => {
    const maintenant = currentTime;
    const trenteJours = 30 * 24 * 60 * 60 * 1000;
    const septJours = 7 * 24 * 60 * 60 * 1000;

    return {
      total: exemplaires.length,
      disponibles: exemplaires.filter((e) => e.etat === "DISPONIBLE").length,
      empruntes: exemplaires.filter((e) => e.etat === "EMPRUNTE").length,
      enRetard: exemplaires.filter((e) => e.etat === "EN_RETARD").length,
      enMaintenance: exemplaires.filter((e) => e.etat === "EN_RESTAURATION")
        .length,
      besoinControle: exemplaires.filter(
        (e) =>
          e.dateProchainControle &&
          new Date(e.dateProchainControle).getTime() <= maintenant + trenteJours
      ).length,
      valeurTotale: exemplaires.reduce(
        (sum, e) => sum + (e.valeurAssurance || 0),
        0
      ),
      maintenant,
      trenteJours,
      septJours,
    };
  }, [exemplaires, currentTime]);

  // Filtrage des exemplaires
  const filteredExemplaires = useMemo(() => {
    const maintenant = currentTime;
    const trenteJours = 30 * 24 * 60 * 60 * 1000;

    return exemplaires.filter((exemplaire) => {
      // Filtre par recherche
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
          exemplaire.codeBarre.toLowerCase().includes(searchLower) ||
          (exemplaire.numeroInventaire &&
            exemplaire.numeroInventaire.toLowerCase().includes(searchLower)) ||
          (exemplaire.codeRFID &&
            exemplaire.codeRFID.toLowerCase().includes(searchLower)) ||
          exemplaire.ouvrage?.titre?.toLowerCase().includes(searchLower) ||
          exemplaire.ouvrage?.auteur?.toLowerCase().includes(searchLower) ||
          exemplaire.ouvrage?.isbn?.toLowerCase().includes(searchLower);

        if (!matchesSearch) return false;
      }

      // Filtre par onglet actif
      if (activeTab !== "all") {
        if (activeTab === "disponibles" && exemplaire.etat !== "DISPONIBLE")
          return false;
        if (activeTab === "empruntes" && exemplaire.etat !== "EMPRUNTE")
          return false;
        if (activeTab === "retards" && exemplaire.etat !== "EN_RETARD")
          return false;
        if (
          activeTab === "maintenance" &&
          exemplaire.etat !== "EN_RESTAURATION"
        )
          return false;
        if (
          activeTab === "controles" &&
          exemplaire.dateProchainControle &&
          new Date(exemplaire.dateProchainControle).getTime() <=
            maintenant + trenteJours
        )
          return false;
        if (activeTab === "non-empruntables" && exemplaire.estEmpruntable)
          return false;
      }

      // Filtres avancés
      if (filtres.etat && exemplaire.etat !== filtres.etat) return false;
      if (
        filtres.etatConservation &&
        exemplaire.etatConservation !== filtres.etatConservation
      )
        return false;
      if (
        filtres.estEmpruntable !== undefined &&
        exemplaire.estEmpruntable !== filtres.estEmpruntable
      )
        return false;

      return true;
    });
  }, [exemplaires, searchTerm, activeTab, filtres, currentTime]);

  const handleSelectAll = () => {
    if (selectedExemplaires.length === filteredExemplaires.length) {
      setSelectedExemplaires([]);
    } else {
      setSelectedExemplaires(filteredExemplaires.map((e) => e.id));
    }
  };

  const handleSelectExemplaire = (id: string) => {
    setSelectedExemplaires((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (onDelete && selectedExemplaires.length > 0) {
      onDelete(selectedExemplaires);
      setExemplaires(
        exemplaires.filter((e) => !selectedExemplaires.includes(e.id))
      );
      setSelectedExemplaires([]);
    }
  };

  const handleExport = (format: "csv" | "excel" | "pdf") => {
    console.log(`Export ${format} des exemplaires`);
    // Implémentation réelle ici
  };

  const getEtatIcon = (etat: keyof typeof ETAT_CONFIG) => {
    const Icon = ETAT_CONFIG[etat].icon;
    return <Icon className="w-3 h-3 mr-1" />;
  };

  const isExemplaireUrgent = useMemo(() => {
    const maintenant = currentTime;
    const septJours = 7 * 24 * 60 * 60 * 1000;

    return (exemplaire: Exemplaire) => {
      return (
        exemplaire.etat === "EN_RETARD" ||
        exemplaire.etatConservation === "MAUVAIS" ||
        exemplaire.etatConservation === "HORS_SERVICE" ||
        (exemplaire.dateProchainControle &&
          new Date(exemplaire.dateProchainControle).getTime() <=
            maintenant + septJours)
      );
    };
  }, [currentTime]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
          <p className="text-gray-600">Chargement des exemplaires...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header avec statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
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
        <Card className="bg-white border border-blue-200">
          <CardContent className="p-4">
            <div className="text-sm text-blue-600">À contrôler</div>
            <div className="text-2xl font-bold text-blue-900">
              {stats.besoinControle}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border border-purple-200 col-span-2">
          <CardContent className="p-4">
            <div className="text-sm text-purple-600">
              Valeur totale assurance
            </div>
            <div className="text-2xl font-bold text-purple-900">
              {stats.valeurTotale.toLocaleString("fr-FR")} $
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barre d'outils */}
      <Card className="border border-gray-200">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Rechercher par code-barre, RFID, titre, auteur..."
                  className="pl-10 pr-4 py-2"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-auto"
              >
                <TabsList className="bg-gray-100 p-1">
                  <TabsTrigger value="all" className="text-xs px-3">
                    Tous
                  </TabsTrigger>
                  <TabsTrigger value="disponibles" className="text-xs px-3">
                    Disponibles
                  </TabsTrigger>
                  <TabsTrigger value="empruntes" className="text-xs px-3">
                    Empruntés
                  </TabsTrigger>
                  <TabsTrigger value="retards" className="text-xs px-3">
                    Retards
                  </TabsTrigger>
                  <TabsTrigger value="maintenance" className="text-xs px-3">
                    Maintenance
                  </TabsTrigger>
                  <TabsTrigger value="controles" className="text-xs px-3">
                    Contrôles
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex items-center gap-2">
              <Select
                value={
                  filtres.etat
                    ? Array.isArray(filtres.etat)
                      ? filtres.etat[0]
                      : filtres.etat
                    : "all"
                }
                onValueChange={(value: string) =>
                  setFiltres({
                    ...filtres,
                    etat:
                      value === "all" ? undefined : (value as EtatExemplaire),
                  })
                }
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filtrer par état" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les états</SelectItem>
                  {Object.entries(ETAT_CONFIG).map(([value, config]) => (
                    <SelectItem key={value} value={value}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <div className="text-sm font-semibold">Filtres avancés</div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      setFiltres({ ...filtres, estEmpruntable: true })
                    }
                  >
                    Empruntables seulement
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      setFiltres({ ...filtres, estEmpruntable: false })
                    }
                  >
                    Non empruntables
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      setFiltres({ ...filtres, besoinControle: true })
                    }
                  >
                    Contrôles urgents
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Exporter
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport("csv")}>
                    CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("excel")}>
                    Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("pdf")}>
                    PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {onScannerClick && (
                <Button variant="default" onClick={onScannerClick}>
                  <Scan className="w-4 h-4 mr-2" />
                  Scanner
                </Button>
              )}

              {onNouvelExemplaire && (
                <Button variant="default" onClick={onNouvelExemplaire}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvel exemplaire
                </Button>
              )}
            </div>
          </div>

          {selectedExemplaires.length > 0 && (
            <div className="flex items-center justify-between mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-3">
                <Checkbox
                  checked={
                    selectedExemplaires.length === filteredExemplaires.length
                  }
                  onCheckedChange={handleSelectAll}
                />
                <span className="text-sm font-medium text-blue-700">
                  {selectedExemplaires.length} exemplaire
                  {selectedExemplaires.length > 1 ? "s" : ""} sélectionné
                  {selectedExemplaires.length > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedExemplaires([])}
                >
                  Désélectionner
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteSelected}
                  disabled={!onDelete}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tableau principal */}
      <Card className="border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50 hover:bg-gray-50">
              {showActions && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={
                      selectedExemplaires.length ===
                        filteredExemplaires.length &&
                      filteredExemplaires.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
              )}
              <TableHead className="font-semibold">Identifiant</TableHead>
              <TableHead className="font-semibold">Ouvrage</TableHead>
              <TableHead className="font-semibold">État</TableHead>
              <TableHead className="font-semibold">Conservation</TableHead>
              <TableHead className="font-semibold">Localisation</TableHead>
              <TableHead className="font-semibold">Contrôle</TableHead>
              <TableHead className="font-semibold">Valeur</TableHead>
              {showActions && (
                <TableHead className="font-semibold text-right">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredExemplaires.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showActions ? 9 : 8}
                  className="text-center py-12"
                >
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <Book className="w-12 h-12 text-gray-300" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Aucun exemplaire trouvé
                      </h3>
                      <p className="text-gray-600 mt-1">
                        Essayez de modifier vos filtres ou d&apos;ajouter un
                        nouvel exemplaire.
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredExemplaires.map((exemplaire) => (
                <TableRow
                  key={exemplaire.id}
                  className={cn(
                    "hover:bg-gray-50 transition-colors",
                    isExemplaireUrgent(exemplaire) &&
                      "bg-red-50/50 hover:bg-red-50",
                    selectedExemplaires.includes(exemplaire.id) && "bg-blue-50"
                  )}
                >
                  {showActions && (
                    <TableCell>
                      <Checkbox
                        checked={selectedExemplaires.includes(exemplaire.id)}
                        onCheckedChange={() =>
                          handleSelectExemplaire(exemplaire.id)
                        }
                      />
                    </TableCell>
                  )}

                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium text-gray-900">
                        {exemplaire.codeBarre}
                      </div>
                      <div className="text-xs text-gray-500 space-y-0.5">
                        {exemplaire.numeroInventaire && (
                          <div className="flex items-center">
                            <FileText className="w-3 h-3 mr-1" />
                            {exemplaire.numeroInventaire}
                          </div>
                        )}
                        {exemplaire.codeRFID && (
                          <div className="flex items-center">
                            <Scan className="w-3 h-3 mr-1" />
                            {exemplaire.codeRFID}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="max-w-xs">
                      <div className="font-medium text-gray-900 truncate">
                        {exemplaire.ouvrage?.titre || "Titre non disponible"}
                      </div>
                      <div className="text-sm text-gray-600 truncate">
                        {exemplaire.ouvrage?.auteur || "Auteur non spécifié"}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {exemplaire.ouvrage?.cote || "Cote non assignée"}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          "flex items-center gap-1",
                          ETAT_CONFIG[exemplaire.etat].color
                        )}
                      >
                        {getEtatIcon(exemplaire.etat)}
                        {ETAT_CONFIG[exemplaire.etat].label}
                      </Badge>
                      {exemplaire.estEmpruntable ? null : (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Shield className="w-4 h-4 text-gray-400 ml-2" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Non empruntable</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        CONSERVATION_CONFIG[exemplaire.etatConservation].color
                      }
                    >
                      {CONSERVATION_CONFIG[exemplaire.etatConservation].label}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center text-sm text-gray-600 max-w-xs">
                      <MapPin className="w-3 h-3 mr-1 shrink-0" />
                      <span className="truncate">
                        {exemplaire.localisation || "Non spécifiée"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    {exemplaire.dateProchainControle ? (
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(
                            exemplaire.dateProchainControle
                          ).toLocaleDateString("fr-FR")}
                        </div>
                        {new Date(exemplaire.dateProchainControle).getTime() <=
                          currentTime + stats.septJours && (
                          <Badge variant="destructive" className="text-xs">
                            Urgent
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">
                        Non planifié
                      </span>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="font-medium">
                      {exemplaire.valeurAssurance?.toLocaleString("fr-FR") ||
                        "N/A"}{" "}
                      $
                    </div>
                  </TableCell>

                  {showActions && (
                    <TableCell>
                      <div className="flex items-center justify-end space-x-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onExemplaireSelect?.(exemplaire)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Voir détails</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onEdit?.(exemplaire)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Modifier</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => onExemplaireSelect?.(exemplaire)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Voir fiche complète
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onEdit?.(exemplaire)}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <FileText className="w-4 h-4 mr-2" />
                              Historique
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <BarChart3 className="w-4 h-4 mr-2" />
                              Statistiques
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="w-4 h-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Pied de page */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <div>
          Affichage de{" "}
          <span className="font-semibold">{filteredExemplaires.length}</span>{" "}
          sur <span className="font-semibold">{exemplaires.length}</span>{" "}
          exemplaires
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-100 rounded-full border border-green-300" />
            <span>Disponible</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-100 rounded-full border border-red-300" />
            <span>Urgent / En retard</span>
          </div>
        </div>
      </div>
    </div>
  );
}
