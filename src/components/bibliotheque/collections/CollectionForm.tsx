// src/components/bibliotheque/collections/CollectionForm.tsx
"use client";

import { useState } from "react";
import {
  BookOpen,
  FolderOpen,
  Shield,
  Monitor,
  Newspaper,
  Scan,
  Info,
  AlertCircle,
  Save,
  X,
  Loader2,
  Search,
  ChevronDown,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

// Types
import type { CollectionFormData, RepertoireBase } from "@/types/collections";

// Interfaces
interface RepertoireOption extends RepertoireBase {
  label: string;
}

interface CollectionFormProps {
  collection?: {
    id: string;
    nom: string;
    description?: string | null;
    code: string;
    repertoireId: string;
    estSpecialisee: boolean;
  };
  repertoires: RepertoireOption[];
  onSubmit: (data: CollectionFormData) => Promise<void>;
  onCancel: () => void;
  onScannerClick?: () => void;
  isLoading?: boolean;
  isEditing?: boolean;
}

// Constantes
const TYPE_COLLECTIONS = [
  {
    type: "GENERAL",
    label: "Collection générale",
    description: "Collections standards accessibles à tous les usagers",
    color: "bg-blue-100 text-blue-700",
    icon: BookOpen,
  },
  {
    type: "SPECIALISEE",
    label: "Collection spécialisée",
    description: "Fonds spéciaux, archives, documents rares",
    color: "bg-purple-100 text-purple-700",
    icon: Shield,
  },
  {
    type: "NUMERIQUE",
    label: "Collection numérique",
    description: "Ressources électroniques et documents numérisés",
    color: "bg-green-100 text-green-700",
    icon: Monitor,
  },
  {
    type: "PERIODIQUES",
    label: "Périodiques",
    description: "Revues, journaux, publications en série",
    color: "bg-amber-100 text-amber-700",
    icon: Newspaper,
  },
];

export default function CollectionForm({
  collection,
  repertoires,
  onSubmit,
  onCancel,
  onScannerClick,
  isLoading = false,
  isEditing = false,
}: CollectionFormProps) {
  // État principal du formulaire
  const [formData, setFormData] = useState<CollectionFormData>({
    nom: collection?.nom || "",
    description: collection?.description || "",
    code: collection?.code || "",
    repertoireId: collection?.repertoireId || "",
    estSpecialisee: collection?.estSpecialisee || false,
  });

  // État pour le type sélectionné
  const [selectedType, setSelectedType] = useState<string>(
    collection?.estSpecialisee ? "SPECIALISEE" : "GENERAL"
  );

  // État pour la recherche de répertoire
  const [repertoireSearch, setRepertoireSearch] = useState("");

  // Répertoire sélectionné
  const [selectedRepertoire, setSelectedRepertoire] =
    useState<RepertoireOption | null>(
      repertoires.find((r) => r.id === collection?.repertoireId) || null
    );

  // Filtrage des répertoires
  const filteredRepertoires = repertoires.filter(
    (repertoire) =>
      repertoire.label.toLowerCase().includes(repertoireSearch.toLowerCase()) ||
      repertoire.nom.toLowerCase().includes(repertoireSearch.toLowerCase()) ||
      repertoire.code.toLowerCase().includes(repertoireSearch.toLowerCase())
  );

  // Gestion des changements
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleTypeSelect = (type: string) => {
    setSelectedType(type);
    setFormData((prev) => ({
      ...prev,
      estSpecialisee: type === "SPECIALISEE",
    }));
  };

  const handleRepertoireSelect = (repertoireId: string) => {
    const repertoire = repertoires.find((r) => r.id === repertoireId);
    setSelectedRepertoire(repertoire || null);
    setFormData((prev) => ({ ...prev, repertoireId }));
    setRepertoireSearch("");
  };

  const handleGenerateCode = () => {
    const nom = formData.nom;
    if (!nom) return;

    // Génère un code basé sur le nom
    const codeSuggestion = nom
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .substring(0, 8);

    if (codeSuggestion.length >= 2) {
      setFormData((prev) => ({ ...prev, code: codeSuggestion }));
    }
  };

  const handleScannerClick = () => {
    if (onScannerClick) {
      onScannerClick();
    } else {
      // Simulation de scan
      const mockCode = `COL-${Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase()}`;
      setFormData((prev) => ({ ...prev, code: mockCode }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validation
    if (!formData.nom.trim()) {
      toast.error("Le nom est obligatoire");
      return;
    }

    if (!formData.code.trim()) {
      toast.error("Le code est obligatoire");
      return;
    }

    if (!/^[A-Z0-9_-]+$/.test(formData.code)) {
      toast.error(
        "Le code ne peut contenir que des lettres majuscules, chiffres, tirets et underscores"
      );
      return;
    }

    if (!formData.repertoireId) {
      toast.error("Veuillez sélectionner un répertoire");
      return;
    }

    await onSubmit(formData);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900">
            {isEditing
              ? "Chargement de la collection..."
              : "Préparation du formulaire..."}
          </h3>
          <p className="text-gray-600">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? "Modifier la collection" : "Nouvelle collection"}
          </h2>
          <p className="text-gray-600">
            {isEditing
              ? "Mise à jour des informations de la collection"
              : "Création d'une nouvelle collection pour le fonds documentaire"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-linear-to-r from-blue-600 to-indigo-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {isEditing ? "Mettre à jour" : "Créer la collection"}
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne gauche : Type et informations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Type de collection */}
          <Card>
            <CardHeader>
              <CardTitle>Type de collection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TYPE_COLLECTIONS.map((type) => {
                  const Icon = type.icon;
                  return (
                    <div
                      key={type.type}
                      onClick={() => handleTypeSelect(type.type)}
                      className={`
                        cursor-pointer rounded-lg border-2 p-4 transition-all duration-200
                        hover:shadow-md
                        ${
                          selectedType === type.type
                            ? `${type.color} border-current`
                            : "border-gray-200 hover:border-gray-300"
                        }
                      `}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${type.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">
                            {type.label}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {type.description}
                          </p>
                        </div>
                        {selectedType === type.type && (
                          <div className="text-blue-600">
                            <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
                              <div className="w-2 h-2 bg-blue-600 rounded-full" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedType === "SPECIALISEE" && (
                <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-purple-600 mt-0.5" />
                    <div className="text-sm text-purple-800">
                      <p className="font-medium">Collection spécialisée</p>
                      <p className="mt-1">
                        Les collections spécialisées contiennent des documents
                        rares, des archives ou des fonds particuliers.
                        L&apos;accès peut être restreint et nécessite une
                        autorisation.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informations de base */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de base</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nom */}
                <div className="space-y-2">
                  <label htmlFor="nom" className="text-sm font-medium required">
                    Nom de la collection *
                  </label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    placeholder="Ex: Collection Économie"
                    required
                  />
                  <p className="text-xs text-gray-500">
                    Nom complet de la collection (visible par les usagers)
                  </p>
                </div>

                {/* Code */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="code"
                      className="text-sm font-medium required"
                    >
                      Code unique *
                    </label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleGenerateCode}
                        className="text-xs h-7"
                      >
                        Générer
                      </Button>
                      {onScannerClick && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleScannerClick}
                          className="text-xs h-7"
                        >
                          <Scan className="w-3 h-3 mr-1" />
                          Scanner
                        </Button>
                      )}
                    </div>
                  </div>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    placeholder="Ex: COL-ECON"
                    className="font-mono"
                    required
                  />
                  <p className="text-xs text-gray-500">
                    Code unique pour identification interne
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Description
                </label>
                <Textarea
                  id="description"
                  value={formData.description || ""}
                  onChange={handleInputChange}
                  placeholder="Décrivez le contenu et la portée de cette collection..."
                  rows={4}
                />
                <p className="text-xs text-gray-500">
                  Décrivez le contenu, les objectifs et les règles d&apos;accès
                  si nécessaire
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Répertoire parent */}
          <Card>
            <CardHeader>
              <CardTitle>Répertoire parent</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium required">
                  Rechercher un répertoire *
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    value={repertoireSearch}
                    onChange={(e) => setRepertoireSearch(e.target.value)}
                    placeholder="Rechercher par nom, code ou chemin..."
                    className="pl-10"
                  />
                </div>
              </div>

              {selectedRepertoire ? (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-blue-600" />
                        <h4 className="font-semibold text-blue-900">
                          {selectedRepertoire.nom}
                        </h4>
                      </div>
                      <div className="text-sm text-blue-700">
                        Code: {selectedRepertoire.code} • Chemin:{" "}
                        {selectedRepertoire.chemin}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">
                          Niveau {selectedRepertoire.niveau}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedRepertoire(null);
                        setFormData((prev) => ({ ...prev, repertoireId: "" }));
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto border rounded-lg">
                  {filteredRepertoires.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      Aucun répertoire trouvé
                    </div>
                  ) : (
                    filteredRepertoires.map((repertoire) => (
                      <div
                        key={repertoire.id}
                        className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                        onClick={() => handleRepertoireSelect(repertoire.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-gray-100 rounded-lg">
                            <FolderOpen className="w-4 h-4 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 truncate">
                              {repertoire.nom}
                            </div>
                            <div className="text-sm text-gray-600">
                              Code: {repertoire.code} • Chemin:{" "}
                              {repertoire.chemin}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                Niveau {repertoire.niveau}
                              </Badge>
                            </div>
                          </div>
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Colonne droite : Conseils et actions */}
        <div className="space-y-6">
          {/* Indicateurs et conseils */}
          <Card className="border-blue-100 bg-blue-50/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="space-y-2">
                  <h4 className="font-medium text-blue-900">
                    Bonnes pratiques pour les collections
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1 list-disc pl-4">
                    <li>Utilisez des noms clairs et descriptifs</li>
                    <li>
                      Les codes doivent être uniques et facilement identifiables
                    </li>
                    <li>Répartissez les collections par domaine thématique</li>
                    <li>
                      Les collections spécialisées doivent être justifiées
                    </li>
                    <li>Assurez-vous de choisir le bon répertoire parent</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Avertissement spécialisé */}
          {selectedType === "SPECIALISEE" && (
            <Card className="border-purple-100 bg-purple-50/50">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-purple-600 mt-0.5" />
                  <div className="space-y-2">
                    <h4 className="font-medium text-purple-900">
                      Gestion des collections spécialisées
                    </h4>
                    <ul className="text-sm text-purple-800 space-y-1">
                      <li>• Accès restreint aux usagers autorisés</li>
                      <li>• Conditions de consultation particulières</li>
                      <li>• Conservation spécifique requise</li>
                      <li>• Traçabilité renforcée des mouvements</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Validation */}
          <Card>
            <CardHeader>
              <CardTitle>Validation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Nom fourni</span>
                  <span
                    className={
                      formData.nom
                        ? "text-green-600 font-medium"
                        : "text-red-600"
                    }
                  >
                    {formData.nom ? "✓" : "✗"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Code valide</span>
                  <span
                    className={
                      /^[A-Z0-9_-]+$/.test(formData.code)
                        ? "text-green-600 font-medium"
                        : "text-red-600"
                    }
                  >
                    {/^[A-Z0-9_-]+$/.test(formData.code) ? "✓" : "✗"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Répertoire sélectionné</span>
                  <span
                    className={
                      formData.repertoireId
                        ? "text-green-600 font-medium"
                        : "text-red-600"
                    }
                  >
                    {formData.repertoireId ? "✓" : "✗"}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between font-medium">
                  <span className="text-gray-700">Prêt à enregistrer</span>
                  <span
                    className={
                      formData.nom &&
                      /^[A-Z0-9_-]+$/.test(formData.code) &&
                      formData.repertoireId
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {formData.nom &&
                    /^[A-Z0-9_-]+$/.test(formData.code) &&
                    formData.repertoireId
                      ? "✓ Tous les critères sont remplis"
                      : "✗ Critères manquants"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Pied de page */}
      <div className="flex items-center justify-between pt-6 border-t">
        <div className="text-sm text-gray-500">
          <span className="font-medium">BCC Kisangani</span> • Système de
          gestion des collections documentaires
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={
              isLoading ||
              !formData.nom ||
              !/^[A-Z0-9_-]+$/.test(formData.code) ||
              !formData.repertoireId
            }
            className="bg-linear-to-r from-blue-600 to-indigo-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {isEditing ? "Mettre à jour" : "Créer la collection"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
