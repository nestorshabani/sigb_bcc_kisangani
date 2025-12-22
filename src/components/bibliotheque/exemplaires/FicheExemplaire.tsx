// src/components/bibliotheque/exemplaires/FicheExemplaire.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Eye,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  DollarSign,
  FileText,
  Book,
  User,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Wrench,
  Shield,
  Archive,
  Printer,
  Copy,
  QrCode,
  Scan,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type {
  Exemplaire,
  HistoriqueMaintenance,
  EmpruntBase,
} from "@/types/exemplaires";
import { TypeIntervention } from "@prisma/client";

// Données mockées pour démonstration
const MOCK_HISTORIQUE_MAINTENANCE: HistoriqueMaintenance[] = [
  {
    id: "maint-001",
    typeIntervention: TypeIntervention.CONTROLE,
    dateIntervention: new Date("2024-06-01"),
    description: "Contrôle périodique annuel - État excellent",
    cout: 0,
    technicien: "Jean Kabasele",
    prochaineIntervention: new Date("2025-01-15"),
    exemplaireId: "ex-001",
  },
  {
    id: "maint-002",
    typeIntervention: TypeIntervention.RELIURE,
    dateIntervention: new Date("2024-03-15"),
    description: "Renforcement de la reliure - Pages détachées réparées",
    cout: 25.5,
    technicien: "Marie Lubamba",
    exemplaireId: "ex-001",
  },
];

const MOCK_HISTORIQUE_EMPRUNTS: EmpruntBase[] = [
  {
    id: "emp-001",
    dateEmprunt: new Date("2024-06-10"),
    dateRetourPrevue: new Date("2024-06-24"),
    dateRetourEffectif: new Date("2024-06-22"),
    statut: "RETOURNE",
    utilisateurId: "user-001",
    utilisateur: {
      id: "user-001",
      nom: "Mbayo",
      prenom: "Pierre",
      email: "pierre.mbayo@bcc.cd",
      qualite: "AGENT_BCC",
    },
  },
  {
    id: "emp-002",
    dateEmprunt: new Date("2024-07-05"),
    dateRetourPrevue: new Date("2024-07-19"),
    dateRetourEffectif: new Date("2024-07-17"),
    statut: "RETOURNE",
    utilisateurId: "user-002",
    utilisateur: {
      id: "user-002",
      nom: "Nzuzi",
      prenom: "Sophie",
      email: "sophie.nzuzi@bcc.cd",
      qualite: "DIRECTEUR",
    },
  },
];

interface FicheExemplaireProps {
  exemplaire: Exemplaire;
  onEdit: (exemplaire: Exemplaire) => void;
  onDelete: (exemplaireId: string) => void;
  onClose: () => void;
  onScannerClick?: () => void;
  onPrint?: (exemplaire: Exemplaire) => void;
}

const ETAT_CONFIG = {
  DISPONIBLE: {
    label: "Disponible",
    color: "bg-green-100 text-green-700 border-green-200",
    icon: CheckCircle,
    bgColor: "bg-green-50",
  },
  EMPRUNTE: {
    label: "Emprunté",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: Book,
    bgColor: "bg-blue-50",
  },
  EN_RETARD: {
    label: "En retard",
    color: "bg-red-100 text-red-700 border-red-200",
    icon: AlertTriangle,
    bgColor: "bg-red-50",
  },
  PERDU: {
    label: "Perdu",
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: XCircle,
    bgColor: "bg-gray-50",
  },
  EN_RESTAURATION: {
    label: "En restauration",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    icon: Wrench,
    bgColor: "bg-amber-50",
  },
  HORS_PRET: {
    label: "Hors prêt",
    color: "bg-purple-100 text-purple-700 border-purple-200",
    icon: Shield,
    bgColor: "bg-purple-50",
  },
  RETIRE: {
    label: "Retiré",
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: Archive,
    bgColor: "bg-gray-50",
  },
};

const CONSERVATION_CONFIG = {
  EXCELLENT: {
    label: "Excellent",
    color: "bg-emerald-100 text-emerald-700",
    description: "État neuf, pas de défaut",
    progress: 100,
  },
  BON: {
    label: "Bon",
    color: "bg-green-100 text-green-700",
    description: "Légères traces d'usage",
    progress: 75,
  },
  MOYEN: {
    label: "Moyen",
    color: "bg-yellow-100 text-yellow-700",
    description: "Usure modérée, nécessite surveillance",
    progress: 50,
  },
  MAUVAIS: {
    label: "Mauvais",
    color: "bg-orange-100 text-orange-700",
    description: "Dégradations importantes, maintenance urgente",
    progress: 25,
  },
  HORS_SERVICE: {
    label: "Hors service",
    color: "bg-red-100 text-red-700",
    description: "Irréparable, à retirer du fonds",
    progress: 0,
  },
};

const TYPE_INTERVENTION_CONFIG = {
  CONTROLE: {
    label: "Contrôle périodique",
    color: "text-blue-600 bg-blue-50",
    icon: Eye,
  },
  RESTAURATION: {
    label: "Restauration",
    color: "text-amber-600 bg-amber-50",
    icon: Wrench,
  },
  NETTOYAGE: {
    label: "Nettoyage",
    color: "text-green-600 bg-green-50",
    icon: Book,
  },
  RELIURE: {
    label: "Reliure",
    color: "text-purple-600 bg-purple-50",
    icon: BookOpen,
  },
  NUMERISATION: {
    label: "Numérisation",
    color: "text-indigo-600 bg-indigo-50",
    icon: Scan,
  },
};

export default function FicheExemplaire({
  exemplaire,
  onEdit,
  onDelete,
  onClose,
  onScannerClick,
  onPrint,
}: FicheExemplaireProps) {
  const [activeTab, setActiveTab] = useState("informations");
  const [currentTime, setCurrentTime] = useState<number>(() => Date.now());
  const [historiqueMaintenance] = useState<HistoriqueMaintenance[]>(
    MOCK_HISTORIQUE_MAINTENANCE
  );
  const [historiqueEmprunts] = useState<EmpruntBase[]>(
    MOCK_HISTORIQUE_EMPRUNTS
  );

  const etatConfig = ETAT_CONFIG[exemplaire.etat];
  const EtatIcon = etatConfig.icon;
  const conservationConfig = CONSERVATION_CONFIG[exemplaire.etatConservation];

  // Mise à jour du temps courant toutes les minutes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Mise à jour toutes les minutes

    return () => clearInterval(interval);
  }, []);

  // Calculer les jours avant prochain contrôle avec useMemo
  const joursAvantControle = useMemo(() => {
    if (!exemplaire.dateProchainControle) return null;

    return Math.ceil(
      (new Date(exemplaire.dateProchainControle).getTime() - currentTime) /
        (1000 * 60 * 60 * 24)
    );
  }, [exemplaire.dateProchainControle, currentTime]);

  const isControleUrgent =
    joursAvantControle !== null && joursAvantControle <= 7;
  const isMaintenanceNecessaire =
    exemplaire.etatConservation === "MAUVAIS" ||
    exemplaire.etatConservation === "HORS_SERVICE";

  const handleCopyCodeBarre = () => {
    navigator.clipboard.writeText(exemplaire.codeBarre);
    toast.success("Code-barre copié dans le presse-papier");
  };

  const handleGenererQRCode = () => {
    toast.info("Génération du QR Code...");
    // Implémentation réelle ici
  };

  const handleImprimerEtiquette = () => {
    onPrint?.(exemplaire);
    toast.success("Impression de l'étiquette lancée");
  };

  const handleScannerClick = () => {
    onScannerClick?.();
  };

  const handleAjouterMaintenance = () => {
    toast.info("Ouverture du formulaire de maintenance...");
    // Navigation vers formulaire maintenance
  };

  const handleChangerEtat = (nouvelEtat: keyof typeof ETAT_CONFIG) => {
    toast.success(`État changé en: ${ETAT_CONFIG[nouvelEtat].label}`);
    // Logique réelle de changement d'état ici
  };

  // Statistiques calculées
  const stats = useMemo(
    () => ({
      totalEmprunts: historiqueEmprunts.length,
      tauxRotation: historiqueEmprunts.length / 2, // Simplifié
      dureeMoyenneEmprunt: 14, // Jours
      coutMaintenanceTotal: historiqueMaintenance.reduce(
        (sum, m) => sum + (m.cout || 0),
        0
      ),
      derniereMaintenance: historiqueMaintenance[0]?.dateIntervention,
      prochaineMaintenance: historiqueMaintenance[0]?.prochaineIntervention,
    }),
    [historiqueEmprunts, historiqueMaintenance]
  );

  return (
    <div className="space-y-6">
      {/* En-tête avec actions */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <Book className="w-8 h-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Fiche exemplaire • {exemplaire.codeBarre}
              </h2>
              <p className="text-gray-600">
                {exemplaire.ouvrage?.titre || "Titre inconnu"} •{" "}
                {exemplaire.ouvrage?.auteur || "Auteur inconnu"}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={onClose}>
              Fermer
            </Button>

            <Button variant="outline" onClick={() => onEdit(exemplaire)}>
              <Edit className="w-4 h-4 mr-2" />
              Modifier
            </Button>

            <Button
              variant="destructive"
              onClick={() => onDelete(exemplaire.id)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer
            </Button>
          </div>
        </div>

        {/* Alertes urgentes */}
        {(isControleUrgent ||
          isMaintenanceNecessaire ||
          exemplaire.etat === "EN_RETARD") && (
          <Card
            className={cn(
              "border",
              exemplaire.etat === "EN_RETARD"
                ? "border-red-200 bg-red-50"
                : isMaintenanceNecessaire
                ? "border-orange-200 bg-orange-50"
                : "border-blue-200 bg-blue-50"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle
                  className={cn(
                    "w-5 h-5 mt-0.5",
                    exemplaire.etat === "EN_RETARD"
                      ? "text-red-600"
                      : isMaintenanceNecessaire
                      ? "text-orange-600"
                      : "text-blue-600"
                  )}
                />
                <div>
                  <h4 className="font-semibold">
                    {exemplaire.etat === "EN_RETARD"
                      ? "Exemplaire en retard !"
                      : isMaintenanceNecessaire
                      ? "Maintenance urgente requise"
                      : "Contrôle proche"}
                  </h4>
                  <p className="text-sm mt-1">
                    {exemplaire.etat === "EN_RETARD"
                      ? "Cet exemplaire n'a pas été retourné à la date prévue."
                      : isMaintenanceNecessaire
                      ? `État de conservation: ${conservationConfig.label}. Intervention nécessaire.`
                      : `Prochain contrôle dans ${joursAvantControle} jour${
                          joursAvantControle !== 1 ? "s" : ""
                        }.`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Tabs principaux */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="informations">Informations</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="historique">Historique</TabsTrigger>
          <TabsTrigger value="statistiques">Statistiques</TabsTrigger>
        </TabsList>

        {/* TAB 1: INFORMATIONS */}
        <TabsContent value="informations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Colonne gauche : Informations exemplaire */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informations de l&apos;exemplaire</CardTitle>
                  <CardDescription>
                    Identifiants et localisation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Code-barre
                      </label>
                      <div className="flex items-center space-x-2">
                        <div className="font-mono text-lg font-semibold bg-gray-50 px-3 py-2 rounded-lg border">
                          {exemplaire.codeBarre}
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={handleCopyCodeBarre}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        RFID
                      </label>
                      <div className="font-mono text-lg font-semibold bg-gray-50 px-3 py-2 rounded-lg border">
                        {exemplaire.codeRFID || "Non équipé"}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Numéro d&apos;inventaire
                      </label>
                      <div className="font-mono text-lg font-semibold bg-gray-50 px-3 py-2 rounded-lg border">
                        {exemplaire.numeroInventaire || "Non attribué"}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        État
                      </label>
                      <Badge
                        className={cn("text-sm px-3 py-1.5", etatConfig.color)}
                      >
                        <EtatIcon className="w-4 h-4 mr-2" />
                        {etatConfig.label}
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          État de conservation
                        </h4>
                        <p className="text-sm text-gray-600">
                          {conservationConfig.description}
                        </p>
                      </div>
                      <Badge
                        className={cn(
                          "text-sm px-3 py-1.5",
                          conservationConfig.color
                        )}
                      >
                        {conservationConfig.label}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Niveau de conservation</span>
                        <span>{conservationConfig.progress}%</span>
                      </div>
                      <Progress
                        value={conservationConfig.progress}
                        className="h-2"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      Localisation
                    </label>
                    <div className="bg-gray-50 px-3 py-2 rounded-lg border">
                      {exemplaire.localisation || "Non spécifiée"}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Date d&apos;acquisition
                      </label>
                      <div className="font-medium">
                        {exemplaire.dateAcquisition.toLocaleDateString(
                          "fr-FR",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 flex items-center">
                        <DollarSign className="w-4 h-4 mr-2" />
                        Valeur d&apos;assurance
                      </label>
                      <div className="text-xl font-bold text-gray-900">
                        {exemplaire.valeurAssurance?.toLocaleString("fr-FR") ||
                          "N/A"}{" "}
                        $
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Informations sur l'ouvrage parent */}
              <Card>
                <CardHeader>
                  <CardTitle>Ouvrage parent</CardTitle>
                  <CardDescription>
                    Informations de l&apos;ouvrage associé
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">
                        {exemplaire.ouvrage?.titre || "Titre inconnu"}
                      </h4>
                      <p className="text-gray-600">
                        {exemplaire.ouvrage?.auteur || "Auteur inconnu"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <div className="text-sm text-gray-500">ISBN</div>
                        <div className="font-mono">
                          {exemplaire.ouvrage?.isbn || "Non disponible"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm text-gray-500">Édition</div>
                        <div>
                          {exemplaire.ouvrage?.anneePublication ?? "N/A"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm text-gray-500">Cote</div>
                        <div className="font-mono">
                          {exemplaire.ouvrage?.cote || "Non attribuée"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm text-gray-500">Format</div>
                        <div>
                          {exemplaire.ouvrage?.format || "Non spécifié"}
                        </div>
                      </div>
                    </div>

                    {exemplaire.ouvrage?.estRare && (
                      <Badge
                        variant="outline"
                        className="border-purple-200 text-purple-700"
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        Ouvrage rare
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Colonne droite : Actions et dates importantes */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleGenererQRCode}
                  >
                    <QrCode className="w-4 h-4 mr-3" />
                    Générer QR Code
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleImprimerEtiquette}
                  >
                    <Printer className="w-4 h-4 mr-3" />
                    Imprimer étiquette
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleScannerClick}
                  >
                    <Scan className="w-4 h-4 mr-3" />
                    Scanner
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleAjouterMaintenance}
                  >
                    <Wrench className="w-4 h-4 mr-3" />
                    Ajouter maintenance
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleChangerEtat("EMPRUNTE")}
                    disabled={!exemplaire.estEmpruntable}
                  >
                    <Book className="w-4 h-4 mr-3" />
                    Enregistrer prêt
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Dates importantes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-500">
                        Dernier contrôle
                      </div>
                      <div className="font-medium">
                        {exemplaire.dateDernierControle
                          ? exemplaire.dateDernierControle.toLocaleDateString(
                              "fr-FR"
                            )
                          : "Jamais"}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-500">
                        Prochain contrôle
                      </div>
                      <div
                        className={cn(
                          "font-medium",
                          isControleUrgent && "text-red-600 font-semibold"
                        )}
                      >
                        {exemplaire.dateProchainControle
                          ? exemplaire.dateProchainControle.toLocaleDateString(
                              "fr-FR"
                            )
                          : "Non planifié"}
                        {joursAvantControle !== null && (
                          <div className="text-sm font-normal text-gray-500">
                            ({joursAvantControle} jour
                            {joursAvantControle !== 1 ? "s" : ""})
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-500">Création</div>
                      <div className="font-medium">
                        {exemplaire.createdAt.toLocaleDateString("fr-FR")}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-500">
                        Dernière modification
                      </div>
                      <div className="font-medium">
                        {exemplaire.updatedAt.toLocaleDateString("fr-FR")}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notes et observations</CardTitle>
                </CardHeader>
                <CardContent>
                  {exemplaire.notes ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                      <FileText className="w-4 h-4 text-amber-600 mb-2" />
                      <p className="text-amber-800 text-sm">
                        {exemplaire.notes}
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm italic">Aucune note</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: MAINTENANCE */}
        <TabsContent value="maintenance" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">
                Historique de maintenance
              </h3>
              <p className="text-gray-600">
                Suivi des interventions techniques
              </p>
            </div>
            <Button onClick={handleAjouterMaintenance}>
              <Wrench className="w-4 h-4 mr-2" />
              Nouvelle intervention
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              {historiqueMaintenance.length === 0 ? (
                <div className="p-8 text-center">
                  <Wrench className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Aucune maintenance
                  </h4>
                  <p className="text-gray-600 mt-1">
                    Aucune intervention n&apos;a été enregistrée pour cet
                    exemplaire.
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {historiqueMaintenance.map((intervention) => {
                    const typeConfig =
                      TYPE_INTERVENTION_CONFIG[intervention.typeIntervention];
                    const TypeIcon = typeConfig.icon;

                    return (
                      <div
                        key={intervention.id}
                        className="p-6 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div
                              className={cn("p-2 rounded-lg", typeConfig.color)}
                            >
                              <TypeIcon className="w-5 h-5" />
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-semibold text-gray-900">
                                  {typeConfig.label}
                                </h4>
                                <Badge variant="outline">
                                  {intervention.dateIntervention.toLocaleDateString(
                                    "fr-FR"
                                  )}
                                </Badge>
                              </div>
                              <p className="text-gray-600">
                                {intervention.description}
                              </p>

                              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                {intervention.technicien && (
                                  <div className="flex items-center">
                                    <User className="w-4 h-4 mr-1" />
                                    {intervention.technicien}
                                  </div>
                                )}
                                {intervention.cout && (
                                  <div className="flex items-center">
                                    <DollarSign className="w-4 h-4 mr-1" />
                                    {intervention.cout.toLocaleString(
                                      "fr-FR"
                                    )}{" "}
                                    $
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {intervention.prochaineIntervention && (
                            <div className="text-right">
                              <div className="text-sm text-gray-500">
                                Prochaine intervention
                              </div>
                              <div className="font-medium">
                                {intervention.prochaineIntervention.toLocaleDateString(
                                  "fr-FR"
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Résumé coûts */}
          {stats.coutMaintenanceTotal > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Résumé des coûts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600">
                      Coût total maintenance
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {stats.coutMaintenanceTotal.toLocaleString("fr-FR")} $
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600">
                      Nombre d&apos;interventions
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {historiqueMaintenance.length}
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600">Coût moyen</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {(
                        stats.coutMaintenanceTotal /
                        historiqueMaintenance.length
                      ).toLocaleString("fr-FR")}{" "}
                      $
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* TAB 3: HISTORIQUE */}
        <TabsContent value="historique" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Historique des emprunts</CardTitle>
              <CardDescription>Suivi de la circulation</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {historiqueEmprunts.length === 0 ? (
                <div className="p-8 text-center">
                  <Book className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Aucun emprunt
                  </h4>
                  <p className="text-gray-600 mt-1">
                    Cet exemplaire n&apos;a jamais été emprunté.
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {historiqueEmprunts.map((emprunt) => (
                    <div
                      key={emprunt.id}
                      className="p-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <Avatar>
                            <AvatarFallback>
                              {emprunt.utilisateur?.prenom?.[0] || "?"}
                              {emprunt.utilisateur?.nom?.[0] || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="space-y-2">
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {emprunt.utilisateur?.prenom || "Utilisateur"}{" "}
                                {emprunt.utilisateur?.nom || "inconnu"}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {emprunt.utilisateur?.email || ""}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm">
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                                Emprunt:{" "}
                                {emprunt.dateEmprunt.toLocaleDateString(
                                  "fr-FR"
                                )}
                              </div>
                              <div className="flex items-center">
                                <Clock className="w-4 h-4 mr-1 text-gray-400" />
                                Retour prévu:{" "}
                                {emprunt.dateRetourPrevue.toLocaleDateString(
                                  "fr-FR"
                                )}
                              </div>
                              {emprunt.dateRetourEffectif && (
                                <div className="flex items-center">
                                  <CheckCircle className="w-4 h-4 mr-1 text-green-400" />
                                  Retourné:{" "}
                                  {emprunt.dateRetourEffectif.toLocaleDateString(
                                    "fr-FR"
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <Badge
                          variant={
                            emprunt.statut === "RETOURNE"
                              ? "default"
                              : emprunt.statut === "EN_RETARD"
                              ? "destructive"
                              : "outline"
                          }
                        >
                          {emprunt.statut}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: STATISTIQUES */}
        <TabsContent value="statistiques" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Activité</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      Nombre d&apos;emprunts
                    </span>
                    <span className="font-bold">{stats.totalEmprunts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taux de rotation</span>
                    <span className="font-bold">
                      {stats.tauxRotation.toFixed(1)}/an
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Durée moyenne emprunt</span>
                    <span className="font-bold">
                      {stats.dureeMoyenneEmprunt} jours
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Maintenance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Coût total</span>
                    <span className="font-bold">
                      {stats.coutMaintenanceTotal.toLocaleString("fr-FR")} $
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dernière intervention</span>
                    <span className="font-bold">
                      {stats.derniereMaintenance
                        ? stats.derniereMaintenance.toLocaleDateString("fr-FR")
                        : "Jamais"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      Prochaine intervention
                    </span>
                    <span className="font-bold">
                      {stats.prochaineMaintenance
                        ? stats.prochaineMaintenance.toLocaleDateString("fr-FR")
                        : "Non planifiée"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Valeur</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Valeur assurance</span>
                    <span className="text-xl font-bold text-gray-900">
                      {exemplaire.valeurAssurance?.toLocaleString("fr-FR") ||
                        "0"}{" "}
                      $
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Coût maintenance</span>
                    <span className="text-lg font-semibold text-amber-600">
                      {stats.coutMaintenanceTotal.toLocaleString("fr-FR")} $
                    </span>
                  </div>
                  <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 font-medium">
                        Coût total
                      </span>
                      <span className="text-2xl font-bold text-purple-700">
                        {(
                          (exemplaire.valeurAssurance || 0) +
                          stats.coutMaintenanceTotal
                        ).toLocaleString("fr-FR")}{" "}
                        $
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Pied de page avec métadonnées */}
      <div className="flex items-center justify-between text-sm text-gray-500 pt-6 border-t">
        <div>
          <span className="font-medium">Identifiant unique:</span>{" "}
          {exemplaire.id}
        </div>
        <div className="flex items-center space-x-4">
          <div>Créé le {exemplaire.createdAt.toLocaleDateString("fr-FR")}</div>
          <div>•</div>
          <div>
            Modifié le {exemplaire.updatedAt.toLocaleDateString("fr-FR")}
          </div>
        </div>
      </div>
    </div>
  );
}
