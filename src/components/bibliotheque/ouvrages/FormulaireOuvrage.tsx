//src/components/bibliotheque/ouvrages/FormulaireOuvrage.tsx

"use client";

import { useState } from "react";
import {
  BookOpen,
  Upload,
  X,
  Calendar,
  Hash,
  FileText,
  Check,
  Globe,
  MapPin,
  Layers,
  Ruler,
  Link,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Enums basés sur ton schéma Prisma
export enum FormatLivre {
  POCHE = "POCHE",
  BROCHÉ = "BROCHÉ",
  RELIÉ = "RELIÉ",
  NUMÉRIQUE = "NUMÉRIQUE",
  AUDIO = "AUDIO",
}

export enum TypeDocument {
  LIVRE = "LIVRE",
  THÈSE = "THÈSE",
  RAPPORT = "RAPPORT",
  ACTES_COLLOQUE = "ACTES_COLLOQUE",
  DOCUMENT_OFFICIEL = "DOCUMENT_OFFICIEL",
  REVUE = "REVUE",
  JOURNAL = "JOURNAL",
  CARTE = "CARTE",
  MANUSCRIT = "MANUSCRIT",
}

// Interface pour les données du formulaire (100% alignée avec Prisma)
export interface FormDataOuvrage {
  // Métadonnées standard
  titre: string;
  titreOriginal?: string;
  auteur: string;
  collaborateurs: string[];
  editeur: string;
  lieuPublication?: string;
  anneePublication: number;
  edition?: string;
  langue: string;
  langueOriginale?: string;
  description?: string;
  motsCles: string[];
  sujetRameau: string[];
  domaine?: string;
  cote?: string;
  nomCollection?: string;
  nombrePages?: number;
  format?: FormatLivre;
  typeDocument?: TypeDocument;
  dimensions?: string;

  // Métadonnées techniques BCC
  isbn?: string;
  imageCouverture?: string;
  estNumerique: boolean;
  urlNumerique?: string;
  estRare: boolean;
  valeurAssurance?: number;
  notesCritiques?: string;
  resumeAnalyse?: string;

  // Gestion acquisition
  dateAcquisition?: Date;
  prixAchat?: number;
  sourceAcquisition?: string;

  // Localisation (relations)
  repertoireId: string;
  collectionId?: string;
}

// Interface pour un ouvrage existant
interface OuvrageType {
  id?: string;
  titre?: string;
  titreOriginal?: string;
  auteur?: string;
  collaborateurs?: string[];
  editeur?: string;
  lieuPublication?: string;
  anneePublication?: number;
  edition?: string;
  langue?: string;
  langueOriginale?: string;
  description?: string;
  motsCles?: string[];
  sujetRameau?: string[];
  domaine?: string;
  cote?: string;
  nomCollection?: string;
  nombrePages?: number;
  format?: FormatLivre;
  typeDocument?: TypeDocument;
  dimensions?: string;
  isbn?: string;
  imageCouverture?: string;
  estNumerique?: boolean;
  urlNumerique?: string;
  estRare?: boolean;
  valeurAssurance?: number;
  notesCritiques?: string;
  resumeAnalyse?: string;
  dateAcquisition?: Date;
  prixAchat?: number;
  sourceAcquisition?: string;
  repertoireId?: string;
  collectionId?: string;
}

interface FormulaireOuvrageProps {
  ouvrage?: OuvrageType;
  onSubmit: (data: FormDataOuvrage) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  collections?: Array<{ id: string; nom: string }>;
  repertoires?: Array<{ id: string; nom: string }>;
}

export default function FormulaireOuvrage({
  ouvrage,
  onSubmit,
  onCancel,
  isLoading = false,
  collections = [],
  repertoires = [],
}: FormulaireOuvrageProps) {
  const [activeTab, setActiveTab] = useState("general");

  // État principal avec TOUS les champs du schéma Prisma
  const [formData, setFormData] = useState<FormDataOuvrage>({
    // Métadonnées standard
    titre: ouvrage?.titre || "",
    titreOriginal: ouvrage?.titreOriginal || "",
    auteur: ouvrage?.auteur || "",
    collaborateurs: ouvrage?.collaborateurs || [],
    editeur: ouvrage?.editeur || "",
    lieuPublication: ouvrage?.lieuPublication || "",
    anneePublication: ouvrage?.anneePublication || new Date().getFullYear(),
    edition: ouvrage?.edition || "",
    langue: ouvrage?.langue || "français",
    langueOriginale: ouvrage?.langueOriginale || "",
    description: ouvrage?.description || "",
    motsCles: ouvrage?.motsCles || [],
    sujetRameau: ouvrage?.sujetRameau || [],
    domaine: ouvrage?.domaine || "",
    cote: ouvrage?.cote || "",
    nomCollection: ouvrage?.nomCollection || "",
    nombrePages: ouvrage?.nombrePages || undefined,
    format: ouvrage?.format || FormatLivre.BROCHÉ,
    typeDocument: ouvrage?.typeDocument || TypeDocument.LIVRE,
    dimensions: ouvrage?.dimensions || "",

    // Métadonnées techniques
    isbn: ouvrage?.isbn || "",
    imageCouverture: ouvrage?.imageCouverture || "",
    estNumerique: ouvrage?.estNumerique || false,
    urlNumerique: ouvrage?.urlNumerique || "",
    estRare: ouvrage?.estRare || false,
    valeurAssurance: ouvrage?.valeurAssurance || undefined,
    notesCritiques: ouvrage?.notesCritiques || "",
    resumeAnalyse: ouvrage?.resumeAnalyse || "",

    // Gestion acquisition
    dateAcquisition: ouvrage?.dateAcquisition || undefined,
    prixAchat: ouvrage?.prixAchat || undefined,
    sourceAcquisition: ouvrage?.sourceAcquisition || "",

    // Localisation
    repertoireId: ouvrage?.repertoireId || "",
    collectionId: ouvrage?.collectionId || "",
  });

  // États séparés pour les tableaux
  const [motsClesInput, setMotsClesInput] = useState("");
  const [collaborateursInput, setCollaborateursInput] = useState("");
  const [sujetRameauInput, setSujetRameauInput] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  // Gestion des tableaux (mots-clés, collaborateurs, sujets RAMEAU)
  const addMotCle = () => {
    if (
      motsClesInput.trim() &&
      !formData.motsCles.includes(motsClesInput.trim())
    ) {
      setFormData({
        ...formData,
        motsCles: [...formData.motsCles, motsClesInput.trim()],
      });
      setMotsClesInput("");
    }
  };

  const addCollaborateur = () => {
    if (
      collaborateursInput.trim() &&
      !formData.collaborateurs.includes(collaborateursInput.trim())
    ) {
      setFormData({
        ...formData,
        collaborateurs: [
          ...formData.collaborateurs,
          collaborateursInput.trim(),
        ],
      });
      setCollaborateursInput("");
    }
  };

  const addSujetRameau = () => {
    if (
      sujetRameauInput.trim() &&
      !formData.sujetRameau.includes(sujetRameauInput.trim())
    ) {
      setFormData({
        ...formData,
        sujetRameau: [...formData.sujetRameau, sujetRameauInput.trim()],
      });
      setSujetRameauInput("");
    }
  };

  const removeArrayItem = (array: string[], item: string) => {
    return array.filter((i) => i !== item);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleNumberChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof FormDataOuvrage
  ) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    setFormData({ ...formData, [field]: value });
  };

  const handleSelectChange = (
    value: string | FormatLivre | TypeDocument,
    field: keyof FormDataOuvrage
  ) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleKeyPress = (
    e: React.KeyboardEvent<HTMLInputElement>,
    callback: () => void
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      callback();
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900">
            Chargement du formulaire...
          </h3>
          <p className="text-gray-600">Préparation des champs de catalogage</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {ouvrage ? "Modifier l'ouvrage" : "Nouvel ouvrage"}
          </h2>
          <p className="text-gray-600">
            {ouvrage
              ? "Mise à jour des métadonnées selon les normes Unimarc"
              : "Catalogage selon les normes Unimarc & Dublin Core"}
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
            className="bg-linear-to-r from-blue-600 to-indigo-600"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-100" />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-200" />
                </div>
                <span>Enregistrement...</span>
              </div>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                {ouvrage ? "Mettre à jour" : "Créer l'ouvrage"}
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="general">
            <BookOpen className="w-4 h-4 mr-2" />
            Général
          </TabsTrigger>
          <TabsTrigger value="description">
            <FileText className="w-4 h-4 mr-2" />
            Description
          </TabsTrigger>
          <TabsTrigger value="classement">
            <Layers className="w-4 h-4 mr-2" />
            Classement
          </TabsTrigger>
          <TabsTrigger value="patrimoine">
            <Hash className="w-4 h-4 mr-2" />
            Patrimoine
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: INFORMATIONS GÉNÉRALES */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations bibliographiques</CardTitle>
              <CardDescription>
                Titre, auteur, édition et identification selon Unimarc
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="titre" className="required">
                    Titre de l&apos;ouvrage *
                  </Label>
                  <Input
                    id="titre"
                    value={formData.titre}
                    onChange={handleInputChange}
                    placeholder="Titre complet de l'ouvrage"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="titreOriginal">Titre original</Label>
                  <Input
                    id="titreOriginal"
                    value={formData.titreOriginal}
                    onChange={handleInputChange}
                    placeholder="Titre dans la langue originale"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="auteur" className="required">
                    Auteur principal *
                  </Label>
                  <Input
                    id="auteur"
                    value={formData.auteur}
                    onChange={handleInputChange}
                    placeholder="Nom de l'auteur"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="collaborateurs">Collaborateurs</Label>
                  <div className="flex gap-2">
                    <Input
                      value={collaborateursInput}
                      onChange={(e) => setCollaborateursInput(e.target.value)}
                      onKeyPress={(e) => handleKeyPress(e, addCollaborateur)}
                      placeholder="Co-auteur, traducteur..."
                    />
                    <Button type="button" onClick={addCollaborateur}>
                      Ajouter
                    </Button>
                  </div>
                  {formData.collaborateurs.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.collaborateurs.map((collab) => (
                        <Badge key={collab} variant="secondary">
                          {collab}
                          <X
                            className="w-3 h-3 ml-1 cursor-pointer"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                collaborateurs: removeArrayItem(
                                  formData.collaborateurs,
                                  collab
                                ),
                              })
                            }
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editeur" className="required">
                    Éditeur *
                  </Label>
                  <Input
                    id="editeur"
                    value={formData.editeur}
                    onChange={handleInputChange}
                    placeholder="Maison d'édition"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lieuPublication">Lieu de publication</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="lieuPublication"
                      value={formData.lieuPublication}
                      onChange={handleInputChange}
                      placeholder="Ville, Pays"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="anneePublication">Année de publication</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="anneePublication"
                      type="number"
                      value={formData.anneePublication}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          anneePublication:
                            parseInt(e.target.value) ||
                            new Date().getFullYear(),
                        })
                      }
                      min="1900"
                      max={new Date().getFullYear() + 5}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edition">Édition</Label>
                  <Input
                    id="edition"
                    value={formData.edition}
                    onChange={handleInputChange}
                    placeholder="Ex: 5e édition"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="isbn">ISBN</Label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="isbn"
                      value={formData.isbn}
                      onChange={handleInputChange}
                      placeholder="978-3-16-148410-0"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="langue">Langue principale</Label>
                  <Select
                    value={formData.langue}
                    onValueChange={(value: string) =>
                      setFormData({ ...formData, langue: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez la langue" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="français">Français</SelectItem>
                      <SelectItem value="anglais">Anglais</SelectItem>
                      <SelectItem value="lingala">Lingala</SelectItem>
                      <SelectItem value="swahili">Swahili</SelectItem>
                      <SelectItem value="espagnol">Espagnol</SelectItem>
                      <SelectItem value="allemand">Allemand</SelectItem>
                      <SelectItem value="portugais">Portugais</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="langueOriginale">Langue originale</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="langueOriginale"
                      value={formData.langueOriginale}
                      onChange={handleInputChange}
                      placeholder="Langue d'origine"
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: DESCRIPTION ET MOTS-CLÉS */}
        <TabsContent value="description" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description et indexation</CardTitle>
              <CardDescription>
                Résumé, mots-clés et sujets RAMEAU
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Description / Résumé</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Résumé de l'ouvrage, présentation du contenu..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="resumeAnalyse">Résumé analytique</Label>
                <Textarea
                  id="resumeAnalyse"
                  value={formData.resumeAnalyse}
                  onChange={handleInputChange}
                  placeholder="Analyse critique, points clés..."
                  rows={3}
                />
              </div>

              <div className="space-y-4">
                <Label>Mots-clés</Label>
                <div className="flex gap-2">
                  <Input
                    value={motsClesInput}
                    onChange={(e) => setMotsClesInput(e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, addMotCle)}
                    placeholder="Ajouter un mot-clé"
                  />
                  <Button type="button" onClick={addMotCle}>
                    Ajouter
                  </Button>
                </div>
                {formData.motsCles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.motsCles.map((mot) => (
                      <Badge key={mot} variant="secondary">
                        {mot}
                        <X
                          className="w-3 h-3 ml-1 cursor-pointer"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              motsCles: removeArrayItem(formData.motsCles, mot),
                            })
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Label>Sujets RAMEAU</Label>
                <div className="flex gap-2">
                  <Input
                    value={sujetRameauInput}
                    onChange={(e) => setSujetRameauInput(e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, addSujetRameau)}
                    placeholder="Ajouter un sujet RAMEAU"
                  />
                  <Button type="button" onClick={addSujetRameau}>
                    Ajouter
                  </Button>
                </div>
                {formData.sujetRameau.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.sujetRameau.map((sujet) => (
                      <Badge key={sujet} variant="outline">
                        {sujet}
                        <X
                          className="w-3 h-3 ml-1 cursor-pointer"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              sujetRameau: removeArrayItem(
                                formData.sujetRameau,
                                sujet
                              ),
                            })
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notesCritiques">Notes critiques</Label>
                <Textarea
                  id="notesCritiques"
                  value={formData.notesCritiques}
                  onChange={handleInputChange}
                  placeholder="Observations, critiques, commentaires..."
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: CLASSEMENT ET LOCALISATION */}
        <TabsContent value="classement" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Classement et localisation</CardTitle>
              <CardDescription>
                Classification Dewey, cote et positionnement physique
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="domaine">Classification Dewey/CDU</Label>
                  <Input
                    id="domaine"
                    value={formData.domaine}
                    onChange={handleInputChange}
                    placeholder="Ex: 330.1"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cote">Cote de rangement</Label>
                  <Input
                    id="cote"
                    value={formData.cote}
                    onChange={handleInputChange}
                    placeholder="Ex: 330.1 MBA"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nomCollection">Nom de la collection</Label>
                  <Input
                    id="nomCollection"
                    value={formData.nomCollection}
                    onChange={handleInputChange}
                    placeholder="Ex: Économie & Finance"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nombrePages">Nombre de pages</Label>
                  <Input
                    id="nombrePages"
                    type="number"
                    value={formData.nombrePages || ""}
                    onChange={(e) => handleNumberChange(e, "nombrePages")}
                    min="1"
                    placeholder="Ex: 250"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="format">Format</Label>
                  <Select
                    value={formData.format}
                    onValueChange={(value: FormatLivre) =>
                      handleSelectChange(value, "format")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le format" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(FormatLivre).map((format) => (
                        <SelectItem key={format} value={format}>
                          {format}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="typeDocument">Type de document</Label>
                  <Select
                    value={formData.typeDocument}
                    onValueChange={(value: TypeDocument) =>
                      handleSelectChange(value, "typeDocument")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez le type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(TypeDocument).map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dimensions">Dimensions</Label>
                  <div className="relative">
                    <Ruler className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="dimensions"
                      value={formData.dimensions}
                      onChange={handleInputChange}
                      placeholder="Ex: 15x21 cm"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="repertoireId" className="required">
                    Répertoire *
                  </Label>
                  <Select
                    value={formData.repertoireId}
                    onValueChange={(value: string) =>
                      setFormData({ ...formData, repertoireId: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un répertoire" />
                    </SelectTrigger>
                    <SelectContent>
                      {repertoires.map((repertoire) => (
                        <SelectItem key={repertoire.id} value={repertoire.id}>
                          {repertoire.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="collectionId">Collection</Label>
                  <Select
                    value={formData.collectionId || ""}
                    onValueChange={(value: string) =>
                      setFormData({
                        ...formData,
                        collectionId: value || undefined,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une collection" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Aucune collection</SelectItem>
                      {collections.map((collection) => (
                        <SelectItem key={collection.id} value={collection.id}>
                          {collection.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: PATRIMOINE */}
        <TabsContent value="patrimoine" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations patrimoniales</CardTitle>
              <CardDescription>
                Valeur, rareté et caractéristiques techniques
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <AlertDescription>
                  Ces informations sont utilisées pour la gestion du patrimoine
                  documentaire de la BCC.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Ouvrage rare</Label>
                      <p className="text-sm text-gray-500">
                        Fonds spécial, édition limitée
                      </p>
                    </div>
                    <Switch
                      checked={formData.estRare}
                      onCheckedChange={(checked: boolean) =>
                        setFormData({ ...formData, estRare: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Version numérique</Label>
                      <p className="text-sm text-gray-500">
                        Disponible en format digital
                      </p>
                    </div>
                    <Switch
                      checked={formData.estNumerique}
                      onCheckedChange={(checked: boolean) =>
                        setFormData({ ...formData, estNumerique: checked })
                      }
                    />
                  </div>

                  {formData.estNumerique && (
                    <div className="space-y-2">
                      <Label htmlFor="urlNumerique">URL numérique</Label>
                      <div className="relative">
                        <Link className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <Input
                          id="urlNumerique"
                          value={formData.urlNumerique}
                          onChange={handleInputChange}
                          placeholder="https://..."
                          className="pl-10"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="valeurAssurance">
                      Valeur d&apos;assurance (USD)
                    </Label>
                    <Input
                      id="valeurAssurance"
                      type="number"
                      step="0.01"
                      value={formData.valeurAssurance || ""}
                      onChange={(e) => handleNumberChange(e, "valeurAssurance")}
                      placeholder="Ex: 49.99"
                      min="0"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateAcquisition">
                      Date d&apos;acquisition
                    </Label>
                    <Input
                      id="dateAcquisition"
                      type="date"
                      value={
                        formData.dateAcquisition
                          ? new Date(formData.dateAcquisition)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dateAcquisition: e.target.value
                            ? new Date(e.target.value)
                            : undefined,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prixAchat">Prix d&apos;achat (USD)</Label>
                    <Input
                      id="prixAchat"
                      type="number"
                      step="0.01"
                      value={formData.prixAchat || ""}
                      onChange={(e) => handleNumberChange(e, "prixAchat")}
                      placeholder="Ex: 35.50"
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sourceAcquisition">
                      Source d&apos;acquisition
                    </Label>
                    <Select
                      value={formData.sourceAcquisition || ""}
                      onValueChange={(value: string) =>
                        setFormData({ ...formData, sourceAcquisition: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez la source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACHAT">Achat</SelectItem>
                        <SelectItem value="DON">Don</SelectItem>
                        <SelectItem value="ECHANGE">Échange</SelectItem>
                        <SelectItem value="LEGAL_DEPOSIT">
                          Dépôt légal
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Image de couverture</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    Glissez-déposez une image ou cliquez pour sélectionner
                  </p>
                  <Button type="button" variant="outline">
                    Sélectionner une image
                  </Button>
                </div>
                {formData.imageCouverture && (
                  <div className="mt-2">
                    <input
                      type="text"
                      value={formData.imageCouverture}
                      onChange={handleInputChange}
                      id="imageCouverture"
                      placeholder="URL de l'image"
                      className="w-full p-2 border rounded"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center justify-between pt-6 border-t">
        <div className="text-sm text-gray-500">
          <span className="font-medium">Normes appliquées :</span> Unimarc,
          Dublin Core, RAMEAU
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
            className="bg-linear-to-r from-blue-600 to-indigo-600"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-100" />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-200" />
                </div>
                <span>Enregistrement...</span>
              </div>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                {ouvrage ? "Mettre à jour" : "Créer l'ouvrage"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
