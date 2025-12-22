"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  BarChart3,
  Download,
  Plus,
  Search,
  Grid3x3,
  List,
} from "lucide-react";
import Link from "next/link";

import OuvragesTable from "@/components/bibliotheque/ouvrages/OuvragesTable";
import DisponibiliteOuvrages from "@/components/bibliotheque/ouvrages/DisponibiliteOuvrages";
import FiltresOuvrages from "@/components/bibliotheque/ouvrages/FiltresOuvrages";
import ActionsOuvrages from "@/components/bibliotheque/ouvrages/ActionsOuvrages";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QualiteUtilisateur } from "@prisma/client";

export default function DirecteurOuvragesPage() {
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [statsPeriod, setStatsPeriod] = useState<"week" | "month" | "year">(
    "month"
  );
  const [selectedOuvrages, setSelectedOuvrages] = useState<string[]>([]);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [, setFilters] = useState({
    collections: [] as string[],
    formats: [] as string[],
    annees: [1900, new Date().getFullYear()] as [number, number],
    disponible: null as boolean | null,
    estRare: null as boolean | null,
    estNumerique: null as boolean | null,
  });

  const stats = {
    totalOuvrages: 1_254,
    nouveauxCeMois: 45,
    tauxDisponibilite: 89.3,
    exemplairesEnPret: 134,
    collectionsActives: 24,
    tauxRotation: 2.5,
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleExport = (format: "csv" | "excel" | "pdf") => {
    console.log(`Export ${format} des ouvrages`);
  };

  const handlePrint = () => {
    console.log("Impression du catalogue");
  };

  const handleArchive = (ids: string[]) => {
    console.log("Archivage des ouvrages:", ids);
  };

  const handleDelete = (ids: string[]) => {
    console.log("Suppression des ouvrages:", ids);
  };

  /* =====================
     LOADING SPINNER
     ===================== */
  if (isPageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-12 h-12 border-[3px] border-gray-300 border-t-gray-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* En-tête */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-xl">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestion du Catalogue des Ouvrages
              </h1>
              <p className="text-gray-600">
                Patrimoine documentaire de la BCC Kisangani • Normes Unimarc &
                Dublin Core
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Badge variant="outline" className="border-blue-200 text-blue-700">
              {stats.totalOuvrages.toLocaleString()} notices
            </Badge>
            <Badge
              variant="outline"
              className="border-green-200 text-green-700"
            >
              {stats.collectionsActives} collections
            </Badge>
            <Badge
              variant="outline"
              className="border-amber-200 text-amber-700"
            >
              Taux rotation: {stats.tauxRotation}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exporter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                CSV (Excel)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("excel")}>
                JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("pdf")}>
                PDF Rapport
              </DropdownMenuItem>
              <DropdownMenuItem>Format Unimarc</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/directeur/ouvrages/nouveau">
            <Button className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              Nouvel ouvrage
            </Button>
          </Link>
        </div>
      </div>

      {/* Recherche + filtres */}
      <Card className="border border-gray-200">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-2xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="search"
                placeholder="Rechercher par titre, auteur, ISBN, mots-clés..."
                className="pl-10 pr-4 py-2.5"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("table")}
                className={
                  viewMode === "table" ? "bg-blue-100 text-blue-700" : ""
                }
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className={
                  viewMode === "grid" ? "bg-blue-100 text-blue-700" : ""
                }
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>

              <FiltresOuvrages
                onFiltersChange={setFilters}
                collections={[
                  { id: "col-1", nom: "Scientifique" },
                  { id: "col-2", nom: "Économie & Finance" },
                  { id: "col-3", nom: "Droit" },
                  { id: "col-4", nom: "Histoire" },
                ]}
                formats={["Poche", "Broché", "Relié", "Numérique"]}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <ActionsOuvrages
        selectedCount={selectedOuvrages.length}
        totalCount={stats.totalOuvrages}
        onExport={handleExport}
        onPrint={handlePrint}
        onArchive={handleArchive}
        onDelete={handleDelete}
        onSelectAll={() => setSelectedOuvrages(["all"])}
        onDeselectAll={() => setSelectedOuvrages([])}
      />

      <Tabs defaultValue="catalogue" className="space-y-6">
        <TabsList className="bg-gray-100 p-1 rounded-xl">
          <TabsTrigger value="catalogue">
            <BookOpen className="w-4 h-4 mr-2" />
            Catalogue
          </TabsTrigger>
          <TabsTrigger value="disponibilite">
            <BarChart3 className="w-4 h-4 mr-2" />
            Disponibilité
          </TabsTrigger>
          <TabsTrigger value="statistiques">
            <BarChart3 className="w-4 h-4 mr-2" />
            Statistiques
          </TabsTrigger>
        </TabsList>

        <TabsContent value="catalogue">
          <OuvragesTable
            userQualite={QualiteUtilisateur.DIRECTEUR}
            showActions
            onOuvrageSelect={(ouvrage) =>
              console.log("Ouvrage sélectionné:", ouvrage)
            }
          />
        </TabsContent>

        <TabsContent value="disponibilite">
          <Card>
            <CardHeader>
              <CardTitle>Analyse de Disponibilité</CardTitle>
            </CardHeader>
            <CardContent>
              <DisponibiliteOuvrages
                period={statsPeriod}
                onPeriodChange={setStatsPeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="statistiques">
          <Card>
            <CardHeader>
              <CardTitle>Statistiques du Patrimoine</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-xl">
                  <div className="text-2xl font-bold text-blue-900">
                    {stats.totalOuvrages.toLocaleString()}
                  </div>
                  <div className="text-sm text-blue-700">
                    Ouvrages catalogués
                  </div>
                </div>
                <div className="p-4 bg-green-50 rounded-xl">
                  <div className="text-2xl font-bold text-green-900">
                    {stats.tauxDisponibilite}%
                  </div>
                  <div className="text-sm text-green-700">Disponibilité</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl">
                  <div className="text-2xl font-bold text-purple-900">
                    +{stats.nouveauxCeMois}
                  </div>
                  <div className="text-sm text-purple-700">
                    Nouveaux ce mois
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
