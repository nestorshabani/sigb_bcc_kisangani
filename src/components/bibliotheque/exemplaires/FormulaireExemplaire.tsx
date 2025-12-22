// src/components/bibliotheque/exemplaires/FormulaireExemplaire.tsx
"use client";

import { useState } from "react";
import {
  Book,
  Barcode,
  Radio,
  MapPin,
  Calendar,
  DollarSign,
  Wrench,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Archive,
  Scan,
  X,
  Save,
  Loader2,
  ChevronDown,
  Search,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import type { ExemplaireFormData } from "@/types/exemplaires";
import type { OuvrageBase } from "@/types/exemplaires";
import {
  EtatConservation,
  EtatExemplaire,
  TypeIntervention,
} from "@prisma/client";

// Interfaces
interface OuvrageOption extends OuvrageBase {
  label: string;
}

interface MaintenanceFormData {
  typeIntervention: TypeIntervention;
  description: string;
  cout?: number;
  technicien?: string;
  dateIntervention: Date;
  prochaineIntervention?: Date;
}

interface FormulaireExemplaireProps {
  exemplaire?: {
    id: string;
    codeBarre: string;
   codeRFID?: string | null; 
    numeroInventaire?: string;
    etat: EtatExemplaire;
    etatConservation: EtatConservation;
    localisation?: string;
    valeurAssurance?: number;
    notes?: string;
    estEmpruntable: boolean;
    dateAcquisition?: Date;
    dateDernierControle?: Date;
    dateProchainControle?: Date;
    ouvrageId: string;
    ouvrage?: OuvrageBase;
  };
  ouvrages: OuvrageOption[];
  onSubmit: (data: ExemplaireFormData) => Promise<void>;
  onCancel: () => void;
  onScannerClick?: () => void;
  isLoading?: boolean;
  isEditing?: boolean;
}

// Constantes
const ETATS_EXEMPLAIRE: Array<{
  value: EtatExemplaire;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}> = [
  {
    value: "DISPONIBLE",
    label: "Disponible",
    icon: CheckCircle,
    color: "bg-green-100 text-green-700",
  },
  {
    value: "EMPRUNTE",
    label: "Emprunté",
    icon: Book,
    color: "bg-blue-100 text-blue-700",
  },
  {
    value: "EN_RETARD",
    label: "En retard",
    icon: AlertTriangle,
    color: "bg-red-100 text-red-700",
  },
  {
    value: "PERDU",
    label: "Perdu",
    icon: XCircle,
    color: "bg-gray-100 text-gray-700",
  },
  {
    value: "EN_RESTAURATION",
    label: "En restauration",
    icon: Wrench,
    color: "bg-amber-100 text-amber-700",
  },
  {
    value: "HORS_PRET",
    label: "Hors prêt",
    icon: Shield,
    color: "bg-purple-100 text-purple-700",
  },
  {
    value: "RETIRE",
    label: "Retiré",
    icon: Archive,
    color: "bg-gray-100 text-gray-700",
  },
];

const ETATS_CONSERVATION: Array<{
  value: EtatConservation;
  label: string;
  description: string;
  color: string;
}> = [
  {
    value: "EXCELLENT",
    label: "Excellent",
    description: "État neuf, pas de défaut",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    value: "BON",
    label: "Bon",
    description: "Légères traces d'usage",
    color: "bg-green-100 text-green-700",
  },
  {
    value: "MOYEN",
    label: "Moyen",
    description: "Usure modérée, nécessite surveillance",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    value: "MAUVAIS",
    label: "Mauvais",
    description: "Dégradations importantes, maintenance urgente",
    color: "bg-orange-100 text-orange-700",
  },
  {
    value: "HORS_SERVICE",
    label: "Hors service",
    description: "Irréparable, à retirer du fonds",
    color: "bg-red-100 text-red-700",
  },
];

const TYPES_INTERVENTION: Array<{
  value: TypeIntervention;
  label: string;
  description: string;
}> = [
  {
    value: "CONTROLE",
    label: "Contrôle périodique",
    description: "Inspection régulière",
  },
  {
    value: "RESTAURATION",
    label: "Restauration",
    description: "Réparation importante",
  },
  {
    value: "NETTOYAGE",
    label: "Nettoyage",
    description: "Nettoyage de surface",
  },
  {
    value: "RELIURE",
    label: "Reliure",
    description: "Réparation de la reliure",
  },
  {
    value: "NUMERISATION",
    label: "Numérisation",
    description: "Conversion numérique",
  },
];

export default function FormulaireExemplaire({
  exemplaire,
  ouvrages,
  onSubmit,
  onCancel,
  onScannerClick,
  isLoading = false,
  isEditing = false,
}: FormulaireExemplaireProps) {
  // État principal du formulaire
  const [formData, setFormData] = useState<ExemplaireFormData>({
    codeBarre: exemplaire?.codeBarre || "",
    codeRFID: exemplaire?.codeRFID || "",
    numeroInventaire: exemplaire?.numeroInventaire || "",
    etat: exemplaire?.etat || "DISPONIBLE",
    etatConservation: exemplaire?.etatConservation || "BON",
    localisation: exemplaire?.localisation || "",
    valeurAssurance: exemplaire?.valeurAssurance || undefined,
    notes: exemplaire?.notes || "",
    estEmpruntable: exemplaire?.estEmpruntable ?? true,
    dateAcquisition: exemplaire?.dateAcquisition || new Date(),
    dateDernierControle: exemplaire?.dateDernierControle || undefined,
    dateProchainControle: exemplaire?.dateProchainControle || undefined,
    ouvrageId: exemplaire?.ouvrageId || "",
  });

  // État pour la maintenance
  const [maintenanceData, setMaintenanceData] = useState<MaintenanceFormData>({
    typeIntervention: "CONTROLE",
    description: "",
    cout: undefined,
    technicien: "",
    dateIntervention: new Date(),
    prochaineIntervention: undefined,
  });

  // États UI
  const [showMaintenance, setShowMaintenance] = useState(false);
  const [ouvrageSearch, setOuvrageSearch] = useState("");
  const mapToOption = (
    o: OuvrageBase | undefined | null
  ): OuvrageOption | null =>
    o
      ? ({
          ...o,
          label: `${o.titre} - ${o.auteur} (${o.anneePublication})`,
        } as OuvrageOption)
      : null;

  const [selectedOuvrage, setSelectedOuvrage] = useState<OuvrageOption | null>(
    mapToOption(exemplaire?.ouvrage || null)
  );

  // Filtrage des ouvrages
  const filteredOuvrages = ouvrages.filter((ouvrage) =>
    ouvrage.label.toLowerCase().includes(ouvrageSearch.toLowerCase())
  );

  // Gestion des changements
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleNumberChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof ExemplaireFormData
  ) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectChange = (
    value: string,
    field: keyof ExemplaireFormData
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (
    date: Date | undefined,
    field: keyof ExemplaireFormData
  ) => {
    setFormData((prev) => ({ ...prev, [field]: date }));
  };

  const handleOuvrageSelect = (ouvrageId: string) => {
    const ouvrage = ouvrages.find((o) => o.id === ouvrageId);
    setSelectedOuvrage(ouvrage || null);
    setFormData((prev) => ({ ...prev, ouvrageId }));
    setOuvrageSearch("");
  };

  const handleScannerClick = () => {
    if (onScannerClick) {
      onScannerClick();
    } else {
      // Simulation de scan
      const mockCode = `BCC-${Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase()}`;
      setFormData((prev) => ({ ...prev, codeBarre: mockCode }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validation
    if (!formData.codeBarre.trim()) {
      alert("Le code-barre est obligatoire");
      return;
    }

    if (!formData.ouvrageId) {
      alert("Veuillez sélectionner un ouvrage");
      return;
    }

    await onSubmit(formData);
  };

  const handleAddMaintenance = () => {
    // Logique pour ajouter la maintenance à l'historique
    setMaintenanceData({
      typeIntervention: "CONTROLE",
      description: "",
      cout: undefined,
      technicien: "",
      dateIntervention: new Date(),
      prochaineIntervention: undefined,
    });
    setShowMaintenance(false);
  };

  const generateCodeBarre = () => {
    const prefix = "BCC";
    const random = Math.random().toString(36).substring(2, 10).toUpperCase();
    const code = `${prefix}-${random}`;
    setFormData((prev) => ({ ...prev, codeBarre: code }));
  };

  const generateNumeroInventaire = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    const numero = `INV-${year}-${random}`;
    setFormData((prev) => ({ ...prev, numeroInventaire: numero }));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900">
            {isEditing
              ? "Chargement de l'exemplaire..."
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
            {isEditing ? "Modifier l'exemplaire" : "Nouvel exemplaire"}
          </h2>
          <p className="text-gray-600">
            {isEditing
              ? "Mise à jour des informations de l'exemplaire"
              : "Création d'un nouvel exemplaire pour le patrimoine BCC"}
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
                {isEditing ? "Mettre à jour" : "Créer l'exemplaire"}
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne gauche : Identifiants */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Identifiants techniques</CardTitle>
              <CardDescription>
                Codes d&apos;identification et traçabilité
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="codeBarre" className="required">
                    Code-barre
                  </Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Barcode className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        id="codeBarre"
                        value={formData.codeBarre}
                        onChange={handleInputChange}
                        placeholder="Ex: BCC-ECON-001-A"
                        className="pl-10"
                        required
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={generateCodeBarre}
                    >
                      Générer
                    </Button>
                    {onScannerClick && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleScannerClick}
                      >
                        <Scan className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="codeRFID">Code RFID</Label>
                  <div className="relative">
                    <Radio className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="codeRFID"
                      value={formData.codeRFID ?? ""}
                      onChange={handleInputChange}
                      placeholder="Ex: RFID-ECON-001-A"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="numeroInventaire">
                    Numéro d&apos;inventaire
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="numeroInventaire"
                      value={formData.numeroInventaire || ""}
                      onChange={handleInputChange}
                      placeholder="Ex: INV-2024-001"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={generateNumeroInventaire}
                    >
                      Générer
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="localisation">Localisation</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="localisation"
                      value={formData.localisation}
                      onChange={handleInputChange}
                      placeholder="Ex: Salle Économie • Rayon A3 • Position 12"
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sélection de l'ouvrage */}
          <Card>
            <CardHeader>
              <CardTitle>Ouvrage associé</CardTitle>
              <CardDescription>
                Sélectionnez l&apos;ouvrage auquel cet exemplaire appartient
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="required">Rechercher un ouvrage</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    value={ouvrageSearch}
                    onChange={(e) => setOuvrageSearch(e.target.value)}
                    placeholder="Rechercher par titre, auteur, ISBN..."
                    className="pl-10"
                  />
                </div>
              </div>

              {selectedOuvrage ? (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                        <h4 className="font-semibold text-blue-900">
                          {selectedOuvrage.titre}
                        </h4>
                      </div>
                      <div className="text-sm text-blue-700">
                        {selectedOuvrage.auteur} •{" "}
                        {selectedOuvrage.anneePublication}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{selectedOuvrage.cote}</Badge>
                        <Badge variant="outline">
                          {selectedOuvrage.format}
                        </Badge>
                        {selectedOuvrage.estRare && (
                          <Badge
                            variant="outline"
                            className="border-purple-200 text-purple-700"
                          >
                            Rare
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedOuvrage(null);
                        setFormData((prev) => ({ ...prev, ouvrageId: "" }));
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto border rounded-lg">
                  {filteredOuvrages.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      Aucun ouvrage trouvé
                    </div>
                  ) : (
                    filteredOuvrages.map((ouvrage) => {
                      const Icon = ouvrage.estRare ? Shield : BookOpen;
                      return (
                        <div
                          key={ouvrage.id}
                          className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                          onClick={() => handleOuvrageSelect(ouvrage.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-gray-100 rounded-lg">
                              <Icon className="w-4 h-4 text-gray-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate">
                                {ouvrage.titre}
                              </div>
                              <div className="text-sm text-gray-600">
                                {ouvrage.auteur} • {ouvrage.editeur} (
                                {ouvrage.anneePublication})
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {ouvrage.cote}
                                </Badge>
                                {ouvrage.estRare && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs border-purple-200 text-purple-700"
                                  >
                                    Rare
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes et observations */}
          <Card>
            <CardHeader>
              <CardTitle>Notes et observations</CardTitle>
              <CardDescription>
                Informations complémentaires sur l&apos;état de
                l&apos;exemplaire
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Dégradations constatées, restaurations nécessaires, particularités..."
                rows={4}
              />
            </CardContent>
          </Card>
        </div>

        {/* Colonne droite : État et valeurs */}
        <div className="space-y-6">
          {/* État et conservation */}
          <Card>
            <CardHeader>
              <CardTitle>État de l&apos;exemplaire</CardTitle>
              <CardDescription>
                Statut actuel et niveau de conservation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="required">État</Label>
                <Select
                  value={formData.etat}
                  onValueChange={(value: EtatExemplaire) =>
                    handleSelectChange(value, "etat")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ETATS_EXEMPLAIRE.map((etat) => {
                      const Icon = etat.icon;
                      return (
                        <SelectItem key={etat.value} value={etat.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            <span>{etat.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="required">État de conservation</Label>
                <Select
                  value={formData.etatConservation}
                  onValueChange={(value: EtatConservation) =>
                    handleSelectChange(value, "etatConservation")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ETATS_CONSERVATION.map((etat) => (
                      <SelectItem key={etat.value} value={etat.value}>
                        <div className="flex items-center justify-between w-full">
                          <span>{etat.label}</span>
                          <Badge className={etat.color}>{etat.value}</Badge>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {etat.description}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Empruntable</Label>
                  <p className="text-sm text-gray-500">
                    Peut être prêté aux usagers
                  </p>
                </div>
                <Switch
                  checked={formData.estEmpruntable}
                  onCheckedChange={(checked: boolean) =>
                    setFormData((prev) => ({
                      ...prev,
                      estEmpruntable: checked,
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Valeurs et dates */}
          <Card>
            <CardHeader>
              <CardTitle>Valeurs et dates</CardTitle>
              <CardDescription>Assurance et dates importantes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="valeurAssurance">
                  Valeur d&apos;assurance (USD)
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    id="valeurAssurance"
                    type="number"
                    step="0.01"
                    value={formData.valeurAssurance || ""}
                    onChange={(e) => handleNumberChange(e, "valeurAssurance")}
                    placeholder="Ex: 45.50"
                    min="0"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Date d&apos;acquisition</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.dateAcquisition && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      {formData.dateAcquisition ? (
                        format(formData.dateAcquisition, "PPP", { locale: fr })
                      ) : (
                        <span>Sélectionner une date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={formData.dateAcquisition}
                      onSelect={(date) =>
                        handleDateChange(date, "dateAcquisition")
                      }
                      initialFocus
                      locale={fr}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Dernier contrôle</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.dateDernierControle && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      {formData.dateDernierControle ? (
                        format(formData.dateDernierControle, "PPP", {
                          locale: fr,
                        })
                      ) : (
                        <span>Non effectué</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={formData.dateDernierControle}
                      onSelect={(date) =>
                        handleDateChange(date, "dateDernierControle")
                      }
                      initialFocus
                      locale={fr}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Prochain contrôle</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.dateProchainControle &&
                          "text-muted-foreground"
                      )}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      {formData.dateProchainControle ? (
                        format(formData.dateProchainControle, "PPP", {
                          locale: fr,
                        })
                      ) : (
                        <span>À planifier</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={formData.dateProchainControle}
                      onSelect={(date) =>
                        handleDateChange(date, "dateProchainControle")
                      }
                      initialFocus
                      locale={fr}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </CardContent>
          </Card>

          {/* Maintenance rapide */}
          <Card>
            <CardHeader>
              <CardTitle>Maintenance</CardTitle>
              <CardDescription>Enregistrer une intervention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!showMaintenance ? (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowMaintenance(true)}
                >
                  <Wrench className="w-4 h-4 mr-2" />
                  Ajouter une intervention
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Type d&apos;intervention</Label>
                    <Select
                      value={maintenanceData.typeIntervention}
                      onValueChange={(value: TypeIntervention) =>
                        setMaintenanceData((prev) => ({
                          ...prev,
                          typeIntervention: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TYPES_INTERVENTION.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={maintenanceData.description}
                      onChange={(e) =>
                        setMaintenanceData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Description des travaux effectués..."
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Coût (USD)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={maintenanceData.cout || ""}
                        onChange={(e) =>
                          setMaintenanceData((prev) => ({
                            ...prev,
                            cout: e.target.value
                              ? parseFloat(e.target.value)
                              : undefined,
                          }))
                        }
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Technicien</Label>
                      <Input
                        value={maintenanceData.technicien}
                        onChange={(e) =>
                          setMaintenanceData((prev) => ({
                            ...prev,
                            technicien: e.target.value,
                          }))
                        }
                        placeholder="Nom du technicien"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowMaintenance(false)}
                      className="flex-1"
                    >
                      Annuler
                    </Button>
                    <Button
                      type="button"
                      onClick={handleAddMaintenance}
                      className="flex-1"
                    >
                      Enregistrer
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Alertes importantes */}
          {(formData.etatConservation === "MAUVAIS" ||
            formData.etatConservation === "HORS_SERVICE") && (
            <Alert variant="destructive">
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                L&apos;état de conservation nécessite une intervention urgente.
                Consultez la section Maintenance.
              </AlertDescription>
            </Alert>
          )}

          {formData.etat === "EN_RETARD" && (
            <Alert variant="destructive">
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                Cet exemplaire est en retard. Veuillez contacter l&apos;usager.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>

      {/* Pied de page */}
      <div className="flex items-center justify-between pt-6 border-t">
        <div className="text-sm text-gray-500">
          <span className="font-medium">BCC Kisangani</span> • Système de
          gestion du patrimoine documentaire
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
                {isEditing ? "Mettre à jour" : "Créer l'exemplaire"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
