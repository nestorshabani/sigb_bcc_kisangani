// src/app/(dashboard)/directeur/ouvrages/nouveau/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import FormulaireOuvrage, {
  FormDataOuvrage,
  FormatLivre,
  TypeDocument,
} from "@/components/bibliotheque/ouvrages/FormulaireOuvrage";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";

// Types basés sur ton schéma Prisma
interface Collection {
  id: string;
  nom: string;
}

interface Repertoire {
  id: string;
  nom: string;
  code: string;
}

// Interface pour les données d'ouvrage à envoyer à l'API
interface OuvrageAPIData {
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
  isbn?: string;
  imageCouverture?: string;
  estNumerique: boolean;
  urlNumerique?: string;
  estRare: boolean;
  valeurAssurance?: number;
  notesCritiques?: string;
  resumeAnalyse?: string;
  dateAcquisition?: Date;
  prixAchat?: number;
  sourceAcquisition?: string;
  repertoireId: string;
  collectionId?: string;
}

export default function NouvelOuvragePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [repertoires, setRepertoires] = useState<Repertoire[]>([]);

  // Charger les collections et répertoires depuis l'API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Remplacer par tes appels API réels
        const [collectionsRes, repertoiresRes] = await Promise.all([
          fetch("/api/collections").then((res) => res.json()),
          fetch("/api/repertoires").then((res) => res.json()),
        ]);

        setCollections(collectionsRes.data || []);
        setRepertoires(repertoiresRes.data || []);
      } catch (error) {
        console.error("Erreur chargement données:", error);
        // Données fallback basées sur ton schéma
        setCollections([
          { id: "col-1", nom: "Économie & Finance" },
          { id: "col-2", nom: "Droit & Régulation" },
          { id: "col-3", nom: "Sciences & Techniques" },
          { id: "col-4", nom: "Fonds Historique" },
        ]);

        setRepertoires([
          { id: "rep-1", nom: "Répertoire Principal", code: "RP-001" },
          { id: "rep-2", nom: "Réserve Spéciale", code: "RS-001" },
          { id: "rep-3", nom: "Archives", code: "ARCH-001" },
        ]);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (data: FormDataOuvrage) => {
    setIsLoading(true);
    try {
      // Formater les données selon ton modèle Prisma
      const ouvrageData: OuvrageAPIData = {
        titre: data.titre,
        titreOriginal: data.titreOriginal,
        auteur: data.auteur,
        collaborateurs: data.collaborateurs || [],
        editeur: data.editeur,
        lieuPublication: data.lieuPublication,
        anneePublication: data.anneePublication,
        edition: data.edition,
        langue: data.langue,
        langueOriginale: data.langueOriginale,
        description: data.description,
        motsCles: data.motsCles || [],
        sujetRameau: data.sujetRameau || [],
        domaine: data.domaine,
        cote: data.cote,
        nomCollection: data.nomCollection,
        nombrePages: data.nombrePages,
        format: data.format,
        typeDocument: data.typeDocument,
        dimensions: data.dimensions,
        isbn: data.isbn,
        imageCouverture: data.imageCouverture,
        estNumerique: data.estNumerique || false,
        urlNumerique: data.urlNumerique,
        estRare: data.estRare || false,
        valeurAssurance: data.valeurAssurance,
        notesCritiques: data.notesCritiques,
        resumeAnalyse: data.resumeAnalyse,
        dateAcquisition: data.dateAcquisition || new Date(),
        prixAchat: data.prixAchat,
        sourceAcquisition: data.sourceAcquisition,
        repertoireId: data.repertoireId,
        collectionId: data.collectionId,
      };

      console.log("Données à envoyer à l'API:", ouvrageData);

      // À décommenter et adapter avec ton API réelle :
      /*
      const response = await fetch("/api/ouvrages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ouvrageData),
      });
      
      if (!response.ok) throw new Error("Erreur création ouvrage");
      */

      // Simuler délai API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Redirection après succès
      router.push("/directeur/ouvrages");
      router.refresh(); // Revalider les données
    } catch (error) {
      console.error("Erreur création:", error);
      alert("Erreur lors de la création de l'ouvrage");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={handleCancel}
            className="mb-4 hover:bg-gray-100"
            disabled={isLoading}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour au catalogue
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Nouvel ouvrage
              </h1>
              <p className="text-gray-600 mt-2">
                Catalogage selon les normes Unimarc & Dublin Core
              </p>
            </div>

            <div className="text-sm text-gray-500">
              Normes:{" "}
              <span className="font-medium">Unimarc, Dublin Core, RAMEAU</span>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {collections.length === 0 || repertoires.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              <p className="text-gray-600">Chargement des données...</p>
            </div>
          ) : (
            <FormulaireOuvrage
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isLoading}
              collections={collections}
              repertoires={repertoires}
            />
          )}
        </div>

        {/* Informations BCC */}
        <div className="mt-6 text-sm text-gray-500">
          <p>
            <span className="font-medium">
              BCC Kisangani - Bibliothèque Centrale
            </span>{" "}
            • Ce formulaire respecte les standards internationaux de catalogage
            bibliographique.
          </p>
          <p className="mt-1">
            Tous les champs marqués d&apos;un astérisque (*) sont obligatoires
            pour l&apos;intégration dans le système UNIMARC.
          </p>
        </div>
      </div>
    </div>
  );
}
