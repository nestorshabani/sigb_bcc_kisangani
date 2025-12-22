// src/components/bibliotheque/collections/TransferCollectionDialog.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Move,
  FolderOpen,
  AlertTriangle,
  CheckCircle,
  X,
  Loader2,
  Search,
  Info,
  Calendar,
  Users,
  BookOpen,
} from "lucide-react";

// Composants UI
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Types
import type {
  Collection,
  RepertoireBase,
  CollectionOption,
} from "@/types/collections";

interface TransferCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection: Collection | null;
  repertoires: RepertoireBase[];
  collections: CollectionOption[];
  onTransfer: (data: {
    collectionId: string;
    targetRepertoireId: string;
    targetCollectionId?: string;
    transferMode: "REPERTOIRE" | "COLLECTION" | "FUSION";
    notes?: string;
    scheduleTransfer?: Date;
  }) => Promise<void>;
  isLoading?: boolean;
}

type TransferMode = "REPERTOIRE" | "COLLECTION" | "FUSION";

export default function TransferCollectionDialog({
  open,
  onOpenChange,
  collection,
  repertoires,
  collections,
  onTransfer,
  isLoading = false,
}: TransferCollectionDialogProps) {
  // États du formulaire - TOUJOURS EN PREMIER
  const [transferMode, setTransferMode] = useState<TransferMode>("REPERTOIRE");
  const [targetRepertoireId, setTargetRepertoireId] = useState<string>("");
  const [targetCollectionId, setTargetCollectionId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [scheduleTransfer, setScheduleTransfer] = useState<boolean>(false);
  const [transferDate, setTransferDate] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  // Initialiser la date de transfert dans useEffect
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTransferDate(tomorrow.toISOString().split("T")[0]);
  }, []);

  // Vérifier si collection existe - APRÈS les hooks
  if (!collection) {
    return null; // Ne pas rendre le composant si collection est null
  }

  // Filtrage des répertoires et collections
  const filteredRepertoires = repertoires.filter(
    (r) =>
      r.id !== collection.repertoireId && // Exclure le répertoire actuel
      (r.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredCollections = collections.filter(
    (c) =>
      c.id !== collection.id && // Exclure la collection actuelle
      c.repertoireId !== collection.repertoireId && // Exclure les collections du même répertoire
      (c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Calcul des impacts
  const impactStats = {
    ouvragesTotal: collection.ouvrages?.length || 0,
    ouvragesRares: collection.ouvrages?.filter((o) => o.estRare).length || 0,
    ouvragesNumeriques:
      collection.ouvrages?.filter((o) => o.estNumerique).length || 0,
    abonnementsActifs:
      collection.abonnements?.filter((a) => a.statut === "ACTIF").length || 0,
  };

  // Validation
  const validateForm = () => {
    if (transferMode === "REPERTOIRE" && !targetRepertoireId) {
      toast.error("Veuillez sélectionner un répertoire cible");
      return false;
    }

    if (transferMode === "COLLECTION" && !targetCollectionId) {
      toast.error("Veuillez sélectionner une collection cible");
      return false;
    }

    if (transferMode === "FUSION" && !targetCollectionId) {
      toast.error("Veuillez sélectionner une collection pour la fusion");
      return false;
    }

    return true;
  };

  // Handler pour la soumission
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const transferData = {
        collectionId: collection.id,
        targetRepertoireId:
          transferMode === "REPERTOIRE" ? targetRepertoireId : "",
        targetCollectionId:
          transferMode === "COLLECTION" || transferMode === "FUSION"
            ? targetCollectionId
            : undefined,
        transferMode,
        notes: notes.trim() || undefined,
        scheduleTransfer: scheduleTransfer ? new Date(transferDate) : undefined,
      };

      await onTransfer(transferData);

      // Réinitialiser le formulaire
      setTransferMode("REPERTOIRE");
      setTargetRepertoireId("");
      setTargetCollectionId("");
      setNotes("");
      setScheduleTransfer(false);

      toast.success("Transfert planifié avec succès");
      onOpenChange(false);
    } catch (error) {
      toast.error("Erreur lors du transfert");
      console.error(error);
    }
  };

  // Obtenir la cible sélectionnée
  const getSelectedTarget = () => {
    if (transferMode === "REPERTOIRE") {
      return repertoires.find((r) => r.id === targetRepertoireId);
    } else {
      return collections.find((c) => c.id === targetCollectionId);
    }
  };

  const selectedTarget = getSelectedTarget();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Move className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <DialogTitle>Transférer la collection</DialogTitle>
              <DialogDescription>
                {collection.nom} • {collection.code}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Collection source */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <FolderOpen className="w-5 h-5 text-gray-400" />
                    <div>
                      <h4 className="font-bold text-gray-900">
                        {collection.nom}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Code: {collection.code} • Répertoire actuel:{" "}
                        {collection.repertoire?.nom}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Ouvrages</div>
                      <div className="text-xl font-bold text-gray-900">
                        {impactStats.ouvragesTotal}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Rares</div>
                      <div className="text-xl font-bold text-purple-700">
                        {impactStats.ouvragesRares}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Numériques</div>
                      <div className="text-xl font-bold text-green-700">
                        {impactStats.ouvragesNumeriques}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Abonnements</div>
                      <div className="text-xl font-bold text-amber-700">
                        {impactStats.abonnementsActifs}
                      </div>
                    </div>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className="border-blue-200 text-blue-700"
                >
                  À transférer
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Mode de transfert */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Type de transfert</h3>
            <RadioGroup
              value={transferMode}
              onValueChange={(value: TransferMode) => setTransferMode(value)}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div>
                <RadioGroupItem
                  value="REPERTOIRE"
                  id="mode-repertoire"
                  className="sr-only"
                />
                <Label
                  htmlFor="mode-repertoire"
                  className={cn(
                    "flex flex-col items-center justify-between rounded-lg border-2 p-4 cursor-pointer hover:bg-gray-50 transition-all",
                    transferMode === "REPERTOIRE"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  )}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg",
                        transferMode === "REPERTOIRE"
                          ? "bg-blue-100"
                          : "bg-gray-100"
                      )}
                    >
                      <FolderOpen className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">Vers un répertoire</div>
                      <p className="text-sm text-gray-600">
                        Crée une nouvelle collection dans un autre répertoire
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="mt-2">
                    Recommandé
                  </Badge>
                </Label>
              </div>

              <div>
                <RadioGroupItem
                  value="COLLECTION"
                  id="mode-collection"
                  className="sr-only"
                />
                <Label
                  htmlFor="mode-collection"
                  className={cn(
                    "flex flex-col items-center justify-between rounded-lg border-2 p-4 cursor-pointer hover:bg-gray-50 transition-all",
                    transferMode === "COLLECTION"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  )}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg",
                        transferMode === "COLLECTION"
                          ? "bg-blue-100"
                          : "bg-gray-100"
                      )}
                    >
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">Vers une collection</div>
                      <p className="text-sm text-gray-600">
                        Intègre les ouvrages dans une collection existante
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="mt-2">
                    Conservation séparée
                  </Badge>
                </Label>
              </div>

              <div>
                <RadioGroupItem
                  value="FUSION"
                  id="mode-fusion"
                  className="sr-only"
                />
                <Label
                  htmlFor="mode-fusion"
                  className={cn(
                    "flex flex-col items-center justify-between rounded-lg border-2 p-4 cursor-pointer hover:bg-gray-50 transition-all",
                    transferMode === "FUSION"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  )}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg",
                        transferMode === "FUSION"
                          ? "bg-blue-100"
                          : "bg-gray-100"
                      )}
                    >
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">Fusion</div>
                      <p className="text-sm text-gray-600">
                        Fusionne avec une autre collection existante
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="mt-2 text-amber-600 border-amber-200"
                  >
                    Irréversible
                  </Badge>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Sélection de la cible */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">
                {transferMode === "REPERTOIRE"
                  ? "Répertoire cible"
                  : "Collection cible"}
              </h3>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {transferMode === "REPERTOIRE" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRepertoires.length === 0 ? (
                  <div className="col-span-2 p-8 text-center border rounded-lg">
                    <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Aucun répertoire disponible</p>
                  </div>
                ) : (
                  filteredRepertoires.map((repertoire) => (
                    <div
                      key={repertoire.id}
                      onClick={() => setTargetRepertoireId(repertoire.id)}
                      className={cn(
                        "cursor-pointer rounded-lg border-2 p-4 transition-all hover:shadow-md",
                        targetRepertoireId === repertoire.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "p-2 rounded-lg",
                            targetRepertoireId === repertoire.id
                              ? "bg-blue-100"
                              : "bg-gray-100"
                          )}
                        >
                          <FolderOpen className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">
                            {repertoire.nom}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            Code: {repertoire.code}
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            Chemin: {repertoire.chemin}
                          </div>
                        </div>
                        {targetRepertoireId === repertoire.id && (
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCollections.length === 0 ? (
                  <div className="col-span-2 p-8 text-center border rounded-lg">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">
                      Aucune collection disponible
                    </p>
                  </div>
                ) : (
                  filteredCollections.map((coll) => (
                    <div
                      key={coll.id}
                      onClick={() => setTargetCollectionId(coll.id)}
                      className={cn(
                        "cursor-pointer rounded-lg border-2 p-4 transition-all hover:shadow-md",
                        targetCollectionId === coll.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "p-2 rounded-lg",
                            targetCollectionId === coll.id
                              ? "bg-blue-100"
                              : "bg-gray-100"
                          )}
                        >
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">
                            {coll.nom}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            Code: {coll.code}
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            Répertoire: {coll.repertoireId}
                          </div>
                        </div>
                        {targetCollectionId === coll.id && (
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Informations sur la cible sélectionnée */}
          {/* Informations sur la cible sélectionnée */}
          {selectedTarget && (
            <Card className="border-blue-100 bg-blue-50/50">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="space-y-2">
                    <h4 className="font-semibold text-blue-900">
                      Destination sélectionnée
                    </h4>
                    <div className="text-sm text-blue-800">
                      <p>
                        <span className="font-medium">{collection.nom}</span>{" "}
                        sera transférée vers{" "}
                        <span className="font-medium">
                          {transferMode === "REPERTOIRE"
                            ? `le répertoire "${selectedTarget.nom}"`
                            : `la collection "${selectedTarget.nom}"`}
                        </span>
                      </p>
                      {transferMode === "FUSION" && (
                        <p className="mt-2">
                          ⚠️ <strong>Attention:</strong> La fusion est
                          irréversible. Les deux collections seront combinées en
                          une seule.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Options supplémentaires */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="options">
              <AccordionTrigger className="font-semibold">
                Options avancées
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-6 pt-4">
                  {/* Planification */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <Label
                        htmlFor="schedule-transfer"
                        className="font-medium"
                      >
                        Planifier le transfert
                      </Label>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="schedule-transfer"
                          checked={scheduleTransfer}
                          onChange={(e) =>
                            setScheduleTransfer(e.target.checked)
                          }
                          className="h-4 w-4 rounded border-gray-300"
                        />
                        <Label htmlFor="schedule-transfer" className="text-sm">
                          Différer le transfert
                        </Label>
                      </div>
                      {scheduleTransfer && (
                        <div className="flex-1">
                          <Input
                            type="date"
                            value={transferDate}
                            onChange={(e) => setTransferDate(e.target.value)}
                            min={new Date().toISOString().split("T")[0]}
                            className="max-w-xs"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Le transfert sera exécuté automatiquement à cette
                            date
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Notes */}
                  <div className="space-y-3">
                    <Label htmlFor="transfer-notes" className="font-medium">
                      Notes et instructions
                    </Label>
                    <Textarea
                      id="transfer-notes"
                      placeholder="Ajoutez des notes ou instructions concernant ce transfert..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                    />
                    <p className="text-xs text-gray-500">
                      Ces notes seront enregistrées dans l&apos;historique du
                      transfert
                    </p>
                  </div>

                  <Separator />

                  {/* Impact analysis */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">
                      Analyse d&apos;impact
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          Ouvrages à transférer
                        </span>
                        <span className="font-medium">
                          {impactStats.ouvragesTotal}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Ouvrages rares</span>
                        <span className="font-medium text-purple-600">
                          {impactStats.ouvragesRares}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          Abonnements actifs
                        </span>
                        <span className="font-medium text-amber-600">
                          {impactStats.abonnementsActifs}
                        </span>
                      </div>
                      {transferMode === "FUSION" && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Total après fusion
                          </span>
                          <span className="font-bold">
                            {impactStats.ouvragesTotal + 25} ouvrages
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Avertissements */}
          {(transferMode === "FUSION" || transferMode === "COLLECTION") && (
            <Card className="border-amber-100 bg-amber-50/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="font-semibold text-amber-900">
                      {transferMode === "FUSION"
                        ? "Fusion irréversible"
                        : "Transfert vers collection existante"}
                    </h4>
                    <ul className="text-sm text-amber-800 space-y-1 list-disc pl-4">
                      {transferMode === "FUSION" ? (
                        <>
                          <li>
                            Les deux collections seront combinées en une seule
                          </li>
                          <li>
                            Les métadonnées de la collection source seront
                            perdues
                          </li>
                          <li>Les historiques seront fusionnés</li>
                          <li>Cette action ne peut pas être annulée</li>
                        </>
                      ) : (
                        <>
                          <li>
                            Les ouvrages seront ajoutés à la collection cible
                          </li>
                          <li>La collection source sera archivée</li>
                          <li>Les historiques seront conservés séparément</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="flex-1"
          >
            <X className="w-4 h-4 mr-2" />
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={
              isLoading ||
              (transferMode === "REPERTOIRE" && !targetRepertoireId) ||
              ((transferMode === "COLLECTION" || transferMode === "FUSION") &&
                !targetCollectionId)
            }
            className="flex-1 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Traitement en cours...
              </>
            ) : (
              <>
                <Move className="w-4 h-4 mr-2" />
                {transferMode === "FUSION"
                  ? "Fusionner les collections"
                  : "Confirmer le transfert"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
