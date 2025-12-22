//src/components/bibliotheque/ouvrages/OuvragesTable.tsx
"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  BookOpen,
  Edit,
  Eye,
  Download,
  MoreVertical,
  XCircle,
  BarChart3,
} from "lucide-react";
import Link from "next/link";

// Types et schémas BCC
import type { Ouvrage, Exemplaire } from "@/types/ouvrages";
import type { User } from "@/types/auth";
import {
  QualiteUtilisateur,
  EtatExemplaire,
  EtatConservation,
} from "@prisma/client";
import {
  peutEffectuerAction,
  ActionType,
  ResourceType,
} from "@/lib/permissions";

// Composants UI shadcn
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

// Types spécifiques au composant
interface OuvragesTableProps {
  userQualite: QualiteUtilisateur;
  showActions?: boolean;
  compact?: boolean;
  onOuvrageSelect?: (ouvrage: Ouvrage) => void;
}

type SortField = "titre" | "auteur" | "anneePublication" | "dateAcquisition";
type SortDirection = "asc" | "desc";

// Fonction temporaire pour formatter les dates
const formatDateFR = (date: Date | string | undefined): string => {
  if (!date) return "Non renseignée";
  const d = new Date(date);
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const truncateText = (text: string | undefined, length: number): string => {
  if (!text) return "";
  return text.length > length ? `${text.substring(0, length)}...` : text;
};

export default function OuvragesTable({
  userQualite,
  showActions = true,
  onOuvrageSelect,
}: OuvragesTableProps) {
  // ============== ÉTATS LOCAUX ==============
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>("titre");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [, setCurrentPage] = useState(1);

  // ============== DONNÉES TEMPORAIRES ==============
  const [] = useState(false);
  const [] = useState<Error | null>(null);

  // Données mock avec types complets
  const ouvrages: Ouvrage[] = useMemo(
    () => [
      {
        id: "1",
        titre: "Gestion financière des institutions publiques",
        auteur: "Dr. Mathieu Kabasele",
        collaborateurs: ["Prof. Sarah Mbuyi"],
        editeur: "Presses Universitaires du Congo",
        anneePublication: 2024,
        langue: "français",
        motsCles: ["finance publique", "gestion", "Congo"],
        sujetRameau: ["Finances publiques"],
        estNumerique: false,
        estRare: false,
        repertoireId: "rep-1",
        exemplaires: [
          {
            id: "ex-1",
            codeBarre: "978-1234567890",
            etat: "DISPONIBLE" as EtatExemplaire,
            etatConservation: "BON" as EtatConservation,
            estEmpruntable: true,
            ouvrageId: "1",
            dateAcquisition: new Date("2024-01-15"),
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        dateAcquisition: new Date("2024-01-15"),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "2",
        titre: "Histoire monétaire de la République Démocratique du Congo",
        auteur: "Prof. Jean-Baptiste Sondji",
        collaborateurs: [],
        editeur: "Éditions de la Banque Centrale",
        anneePublication: 2023,
        langue: "français",
        motsCles: ["monnaie", "histoire", "RDC"],
        sujetRameau: ["Histoire économique"],
        estNumerique: true,
        estRare: true,
        repertoireId: "rep-1",
        nomCollection: "Collection Historique",
        exemplaires: [
          {
            id: "ex-2",
            codeBarre: "978-0987654321",
            etat: "DISPONIBLE" as EtatExemplaire,
            etatConservation: "EXCELLENT" as EtatConservation,
            estEmpruntable: true,
            ouvrageId: "2",
            dateAcquisition: new Date("2023-11-20"),
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        dateAcquisition: new Date("2023-11-20"),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    []
  );

  const totalItems = ouvrages.length;

  // ============== PERMISSIONS ==============
  // Création d'un objet User complet pour les permissions
  const mockUser: User = {
    id: "temp-directeur-id",
    email: "directeur@bcc.cd",
    nom: "Directeur",
    postNom: "BCC",
    prenom: "Test",
    qualite: userQualite,
    departement: "Direction Générale",
    matricule: "DIR001",
    estActif: true,
    estVerifie: true,
    dateDerniereConnexion: new Date(),
    dureeMaxEmprunt: 30,
    quotaEmprunts: 10,
    dateInscription: new Date(),
    telephone: "+243810000000",
  };

  const canEdit = peutEffectuerAction(
    mockUser,
    "OUVRAGE" as ResourceType,
    "UPDATE" as ActionType
  );
  const canDelete = peutEffectuerAction(
    mockUser,
    "OUVRAGE" as ResourceType,
    "DELETE" as ActionType
  );
  const canViewDetails = peutEffectuerAction(
    mockUser,
    "OUVRAGE" as ResourceType,
    "READ" as ActionType
  );

  // ============== HANDLERS ==============
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleExport = (format: "csv" | "excel") => {
    console.log(`Export ${format} des ouvrages`);
  };

  const handleOuvrageAction = (
    ouvrage: Ouvrage,
    action: "view" | "edit" | "delete" | "stats"
  ) => {
    switch (action) {
      case "view":
        if (onOuvrageSelect) onOuvrageSelect(ouvrage);
        break;
      case "edit":
        console.log("Édition de l'ouvrage:", ouvrage.id);
        break;
      case "stats":
        console.log("Statistiques de l'ouvrage:", ouvrage.id);
        break;
      case "delete":
        console.log("Suppression de l'ouvrage:", ouvrage.id);
        break;
    }
  };

  const getBadgeVariant = (disponible: boolean) => {
    return disponible ? "default" : "secondary";
  };

  const getBadgeVariantEtat = (estRare: boolean, estNumerique: boolean) => {
    if (estRare) return "destructive";
    if (estNumerique) return "outline";
    return "default";
  };

  // ============== RENDU PRINCIPAL ==============
  return (
    <Card className="border border-gray-200 shadow-lg rounded-2xl overflow-hidden">
      <CardHeader className="bg-linear-to-r from-white to-gray-50/50 border-b p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-xl">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  Catalogue des Ouvrages
                </CardTitle>
                <CardDescription className="text-gray-600">
                  {totalItems} ouvrages catalogués • Normes Unimarc & Dublin
                  Core
                </CardDescription>
              </div>
            </div>

            <div className="relative max-w-md mt-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="search"
                placeholder="Rechercher par titre, auteur, ISBN, mots-clés..."
                className="pl-10 pr-4 py-2.5 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>

          {showActions && (
            <div className="flex flex-wrap gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-gray-300">
                    <Filter className="w-4 h-4 mr-2" />
                    Filtres
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Filtrer par</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Collection</DropdownMenuItem>
                  <DropdownMenuItem>Date d&apos;acquisition</DropdownMenuItem>
                  <DropdownMenuItem>Type de document</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-gray-300 text-gray-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exporter
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleExport("csv")}>
                    CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("excel")}>
                    Excel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {canEdit && (
                <Link href="/directeur/ouvrages/nouveau">
                  <Button className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg">
                    <Edit className="w-4 h-4 mr-2" />
                    Nouvel ouvrage
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="border-b border-gray-200">
                <TableHead
                  className="font-semibold text-gray-900 cursor-pointer py-4"
                  onClick={() => handleSort("titre")}
                >
                  <div className="flex items-center gap-2">
                    Titre
                    {sortField === "titre" && (
                      <span className="text-blue-600">
                        {sortDirection === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </div>
                </TableHead>
                <TableHead
                  className="font-semibold text-gray-900 cursor-pointer"
                  onClick={() => handleSort("auteur")}
                >
                  <div className="flex items-center gap-2">
                    Auteur
                    {sortField === "auteur" && (
                      <span className="text-blue-600">
                        {sortDirection === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </div>
                </TableHead>
                <TableHead className="font-semibold text-gray-900">
                  Collection
                </TableHead>
                <TableHead className="font-semibold text-gray-900">
                  Exemplaires
                </TableHead>
                <TableHead
                  className="font-semibold text-gray-900 cursor-pointer"
                  onClick={() => handleSort("dateAcquisition")}
                >
                  <div className="flex items-center gap-2">
                    Acquisition
                    {sortField === "dateAcquisition" && (
                      <span className="text-blue-600">
                        {sortDirection === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </div>
                </TableHead>
                <TableHead className="font-semibold text-gray-900">
                  État
                </TableHead>
                {showActions && (
                  <TableHead className="font-semibold text-gray-900 text-right">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {ouvrages.map((ouvrage) => {
                const exemplairesDisponibles =
                  ouvrage.exemplaires?.filter(
                    (e: Exemplaire) => e.etat === "DISPONIBLE"
                  ).length || 0;
                const totalExemplaires = ouvrage.exemplaires?.length || 0;

                return (
                  <TableRow
                    key={ouvrage.id}
                    className="border-b border-gray-100 hover:bg-blue-50/30 transition-colors"
                  >
                    <TableCell className="py-4">
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 truncate max-w-xs">
                          {truncateText(ouvrage.titre, 50)}
                        </div>
                        {ouvrage.isbn && (
                          <div className="text-xs text-gray-500 mt-1">
                            ISBN: {ouvrage.isbn}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-gray-700">{ouvrage.auteur}</div>
                      {ouvrage.collaborateurs?.length > 0 && (
                        <div className="text-xs text-gray-500">
                          +{ouvrage.collaborateurs.length} collaborateurs
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {ouvrage.nomCollection ? (
                        <Badge
                          variant="outline"
                          className="border-blue-200 text-blue-700"
                        >
                          {ouvrage.nomCollection}
                        </Badge>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={getBadgeVariant(exemplairesDisponibles > 0)}
                        >
                          {totalExemplaires} ex.
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {exemplairesDisponibles} disp.
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-700">
                        {formatDateFR(ouvrage.dateAcquisition)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {ouvrage.anneePublication}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getBadgeVariantEtat(
                          ouvrage.estRare,
                          ouvrage.estNumerique
                        )}
                      >
                        {ouvrage.estRare
                          ? "Rare"
                          : ouvrage.estNumerique
                          ? "Numérique"
                          : "Standard"}
                      </Badge>
                    </TableCell>
                    {showActions && (
                      <TableCell className="text-right">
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
                          <DropdownMenuContent align="end" className="w-48">
                            {canViewDetails && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleOuvrageAction(ouvrage, "view")
                                }
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                Détails
                              </DropdownMenuItem>
                            )}
                            {canEdit && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleOuvrageAction(ouvrage, "edit")
                                }
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Modifier
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() =>
                                handleOuvrageAction(ouvrage, "stats")
                              }
                            >
                              <BarChart3 className="w-4 h-4 mr-2" />
                              Statistiques
                            </DropdownMenuItem>
                            {canDelete && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() =>
                                    handleOuvrageAction(ouvrage, "delete")
                                  }
                                >
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Supprimer
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
