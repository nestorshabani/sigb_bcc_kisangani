"use client";

import { useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface FiltresOuvragesProps {
  onFiltersChange: (filters: OuvrageFilters) => void;
  collections?: Array<{ id: string; nom: string }>;
  formats?: string[];
  isLoading?: boolean;
}

export interface OuvrageFilters {
  collections: string[];
  formats: string[];
  annees: [number, number];
  disponible: boolean | null;
  estRare: boolean | null;
  estNumerique: boolean | null;
}

export default function FiltresOuvrages({
  onFiltersChange,
  collections = [],
  formats = [],
  isLoading = false,
}: FiltresOuvragesProps) {
  const [localFilters, setLocalFilters] = useState<OuvrageFilters>({
    collections: [],
    formats: [],
    annees: [1900, new Date().getFullYear()],
    disponible: null,
    estRare: null,
    estNumerique: null,
  });

  const [isOpen, setIsOpen] = useState(false);

  const handleFilterChange = (
    key: keyof OuvrageFilters,
    value: OuvrageFilters[typeof key]
  ) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters: OuvrageFilters = {
      collections: [],
      formats: [],
      annees: [1900, new Date().getFullYear()],
      disponible: null,
      estRare: null,
      estNumerique: null,
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  const activeFilterCount =
    localFilters.collections.length +
    localFilters.formats.length +
    (localFilters.disponible !== null ? 1 : 0) +
    (localFilters.estRare !== null ? 1 : 0) +
    (localFilters.estNumerique !== null ? 1 : 0) +
    (localFilters.annees[0] > 1900 ||
    localFilters.annees[1] < new Date().getFullYear()
      ? 1
      : 0);

  if (isLoading) {
    return (
      <Button variant="outline" disabled className="border-gray-300">
        <div className="flex items-center gap-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
          </div>
          <span>Chargement des filtres...</span>
        </div>
      </Button>
    );
  }

  return (
    <div className="relative">
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="border-gray-300 relative">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span>Filtres</span>
              {activeFilterCount > 0 && (
                <Badge
                  variant="default"
                  className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center p-0 bg-blue-600 text-white"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80 p-4">
          <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
              <DropdownMenuLabel className="text-lg font-semibold p-0">
                Filtres avancés
              </DropdownMenuLabel>
              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="w-4 h-4 mr-1" />
                  Réinitialiser
                </Button>
              )}
            </div>

            {/* Collections */}
            <div className="space-y-3">
              <Label className="font-medium text-gray-700">Collections</Label>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {collections.map((collection) => (
                  <div
                    key={collection.id}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox
                      id={`col-${collection.id}`}
                      checked={localFilters.collections.includes(collection.id)}
                      onCheckedChange={(checked) => {
                        const newCollections = checked
                          ? [...localFilters.collections, collection.id]
                          : localFilters.collections.filter(
                              (id) => id !== collection.id
                            );
                        handleFilterChange("collections", newCollections);
                      }}
                    />
                    <Label
                      htmlFor={`col-${collection.id}`}
                      className="text-sm font-normal cursor-pointer flex-1"
                    >
                      {collection.nom}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Formats */}
            <div className="space-y-3">
              <Label className="font-medium text-gray-700">Formats</Label>
              <div className="flex flex-wrap gap-2">
                {formats.map((format) => (
                  <Badge
                    key={format}
                    variant={
                      localFilters.formats.includes(format)
                        ? "default"
                        : "outline"
                    }
                    className="cursor-pointer"
                    onClick={() => {
                      const newFormats = localFilters.formats.includes(format)
                        ? localFilters.formats.filter((f) => f !== format)
                        : [...localFilters.formats, format];
                      handleFilterChange("formats", newFormats);
                    }}
                  >
                    {format}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Années */}
            <div className="space-y-3">
              <Label className="font-medium text-gray-700">
                Période : {localFilters.annees[0]} - {localFilters.annees[1]}
              </Label>
              <Slider
                defaultValue={[1900, new Date().getFullYear()]}
                min={1900}
                max={new Date().getFullYear()}
                step={1}
                value={localFilters.annees}
                onValueChange={(value: number[]) =>
                  handleFilterChange("annees", [value[0], value[1]])
                }
                className="w-full"
              />
            </div>

            {/* Toggle options */}
            <div className="space-y-3">
              <Label className="font-medium text-gray-700">Options</Label>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    localFilters.disponible === true
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() =>
                    handleFilterChange(
                      "disponible",
                      localFilters.disponible === true ? null : true
                    )
                  }
                >
                  <div className="text-sm font-medium">Disponible</div>
                  <div className="text-xs text-gray-500">En stock</div>
                </div>
                <div
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    localFilters.estRare === true
                      ? "border-amber-500 bg-amber-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() =>
                    handleFilterChange(
                      "estRare",
                      localFilters.estRare === true ? null : true
                    )
                  }
                >
                  <div className="text-sm font-medium">Ouvrages rares</div>
                  <div className="text-xs text-gray-500">Fonds spéciaux</div>
                </div>
                <div
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    localFilters.estNumerique === true
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() =>
                    handleFilterChange(
                      "estNumerique",
                      localFilters.estNumerique === true ? null : true
                    )
                  }
                >
                  <div className="text-sm font-medium">Numérique</div>
                  <div className="text-xs text-gray-500">Version digitale</div>
                </div>
              </div>
            </div>

            {/* Bouton appliquer */}
            <Button
              className="w-full bg-linear-to-r from-blue-600 to-indigo-600"
              onClick={() => setIsOpen(false)}
            >
              Appliquer les filtres
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
