// src/app/(dashboard)/components/DisponibiliteOuvrages.tsx
"use client";

import { Dispatch, SetStateAction, useState } from "react";
import {
  BookOpen,
  Book,
  CheckCircle,
  AlertTriangle,
  MapPin,
  Filter,
  Search,
  Download,
  RefreshCw,
  Eye,
  MoreVertical,
  Calendar,
  Wrench,
  BarChart3,
  TrendingUp,
  ArrowRight,
  Layers,
  Shield,
  Tag,
  Scan,
  Star,
  EyeOff,
  Settings,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types pour les données mockées
interface MockExemplaire {
  id: string;
  titre: string;
  auteur: string;
  editeur: string;
  isbn: string;
  anneePublication: number;
  edition: string;
  codeBarre: string;
  codeRFID: string | null;
  numeroInventaire: string;
  etat:
    | "DISPONIBLE"
    | "EMPRUNTE"
    | "EN_RESTAURATION"
    | "HORS_PRET"
    | "EN_RETARD";
  etatConservation: "EXCELLENT" | "BON" | "MOYEN" | "MAUVAIS" | "HORS_SERVICE";
  localisation: string;
  valeurAssurance: number;
  notes: string;
  estEmpruntable: boolean;
  dateAcquisition: Date;
  dateProchainControle: Date;
  tauxRotation: number; // Prêts par an
  dernierEmprunt: Date | null;
  collection: string;
  cote: string;
  format: "POCHE" | "BROCHÉ" | "RELIÉ" | "NUMÉRIQUE";
  imageCouverture: string | null;
}

// Données mockées réalistes pour BCC Kisangani
const MOCK_EXEMPLAIRES: MockExemplaire[] = [
  {
    id: "EX-2024-001",
    titre: "Économie Monétaire et Bancaire en Afrique",
    auteur: "Dr. Pierre Mbayo",
    editeur: "Presses Universitaires du Congo",
    isbn: "978-2-08-151234-5",
    anneePublication: 2023,
    edition: "5e édition",
    codeBarre: "BCC-ECON-001",
    codeRFID: "RFID-ECON-001",
    numeroInventaire: "INV-2024-001",
    etat: "DISPONIBLE",
    etatConservation: "EXCELLENT",
    localisation: "Salle Économie • Rayon A3 • Position 12",
    valeurAssurance: 45.5,
    notes: "Nouvel exemplaire - Couverture rigide",
    estEmpruntable: true,
    dateAcquisition: new Date("2024-01-15"),
    dateProchainControle: new Date("2025-05-30"),
    tauxRotation: 8.2,
    dernierEmprunt: new Date("2024-02-10"),
    collection: "Économie & Finance",
    cote: "330.1 MBA",
    format: "RELIÉ",
    imageCouverture: "/images/covers/economie.jpg",
  },
  {
    id: "EX-2024-002",
    titre: "Systèmes Financiers Internationaux",
    auteur: "Prof. Sophie Nzuzi",
    editeur: "Éditions Afrique Économie",
    isbn: "978-2-91-456789-0",
    anneePublication: 2024,
    edition: "3e édition",
    codeBarre: "BCC-FIN-012",
    codeRFID: null,
    numeroInventaire: "INV-2024-012",
    etat: "EMPRUNTE",
    etatConservation: "EXCELLENT",
    localisation: "Salle Finance • Rayon B2 • Position 8",
    valeurAssurance: 32.0,
    notes: "Demandé par plusieurs chercheurs",
    estEmpruntable: true,
    dateAcquisition: new Date("2024-02-20"),
    dateProchainControle: new Date("2025-04-15"),
    tauxRotation: 12.5,
    dernierEmprunt: new Date("2024-02-15"),
    collection: "Finance Internationale",
    cote: "332.1 NZU",
    format: "BROCHÉ",
    imageCouverture: "/images/covers/finance.jpg",
  },
  {
    id: "EX-2024-003",
    titre: "Droit Bancaire Congolais - Commenté",
    auteur: "Maître André Lokito",
    editeur: "Juris Congo Éditions",
    isbn: "978-2-99-789123-4",
    anneePublication: 2024,
    edition: "Édition 2024",
    codeBarre: "BCC-DROIT-023",
    codeRFID: "RFID-DROIT-023",
    numeroInventaire: "INV-2024-023",
    etat: "EN_RESTAURATION",
    etatConservation: "MOYEN",
    localisation: "Atelier de Restauration • Table 3",
    valeurAssurance: 28.0,
    notes: "Reliure à renforcer - Pages en bon état",
    estEmpruntable: false,
    dateAcquisition: new Date("2024-01-10"),
    dateProchainControle: new Date("2024-12-20"),
    tauxRotation: 6.8,
    dernierEmprunt: new Date("2024-01-25"),
    collection: "Droit & Régulation",
    cote: "346.082 LOK",
    format: "RELIÉ",
    imageCouverture: "/images/covers/droit.jpg",
  },
  {
    id: "EX-2024-004",
    titre: "Histoire de la Monnaie en RDC (1960-2024)",
    auteur: "Prof. Joseph Kabila (Jr.)",
    editeur: "Institut d'Histoire Économique",
    isbn: "978-2-77-456123-8",
    anneePublication: 2023,
    edition: "1ère édition",
    codeBarre: "BCC-HIST-015",
    codeRFID: null,
    numeroInventaire: "INV-2024-015",
    etat: "HORS_PRET",
    etatConservation: "EXCELLENT",
    localisation: "Réserve Spéciale • Armoire Sécurisée",
    valeurAssurance: 85.0,
    notes: "Exemplaire rare - Consultation sur place uniquement",
    estEmpruntable: false,
    dateAcquisition: new Date("2024-03-01"),
    dateProchainControle: new Date("2025-09-01"),
    tauxRotation: 0,
    dernierEmprunt: null,
    collection: "Fonds Historique",
    cote: "332.4 KAB",
    format: "RELIÉ",
    imageCouverture: "/images/covers/histoire.jpg",
  },
  {
    id: "EX-2024-005",
    titre: "Gestion des Risques Bancaires",
    auteur: "Dr. Chantal Mobutu",
    editeur: "Congo Business Press",
    isbn: "978-2-88-321654-7",
    anneePublication: 2024,
    edition: "2e édition",
    codeBarre: "BCC-RISK-008",
    codeRFID: "RFID-RISK-008",
    numeroInventaire: "INV-2024-008",
    etat: "DISPONIBLE",
    etatConservation: "BON",
    localisation: "Salle Management • Rayon D4 • Position 3",
    valeurAssurance: 35.0,
    notes: "Très demandé par les professionnels",
    estEmpruntable: true,
    dateAcquisition: new Date("2024-02-12"),
    dateProchainControle: new Date("2025-02-12"),
    tauxRotation: 15.2,
    dernierEmprunt: new Date("2024-02-20"),
    collection: "Management & Risques",
    cote: "332.1 MOB",
    format: "BROCHÉ",
    imageCouverture: "/images/covers/risques.jpg",
  },
  {
    id: "EX-2024-006",
    titre: "Comptabilité Analytique pour la Gestion",
    auteur: "Expert-comptable M. Tshisekedi",
    editeur: "Ordre des Experts-Comptables RDC",
    isbn: "978-2-66-789456-1",
    anneePublication: 2023,
    edition: "4e édition",
    codeBarre: "BCC-COMPTA-032",
    codeRFID: null,
    numeroInventaire: "INV-2024-032",
    etat: "EN_RETARD",
    etatConservation: "BON",
    localisation: "Salle Comptabilité • Rayon F3 • Position 7",
    valeurAssurance: 28.0,
    notes: "En retard depuis 3 jours - Contacté",
    estEmpruntable: true,
    dateAcquisition: new Date("2024-01-25"),
    dateProchainControle: new Date("2025-01-25"),
    tauxRotation: 9.5,
    dernierEmprunt: new Date("2024-02-01"),
    collection: "Comptabilité & Audit",
    cote: "657 TSH",
    format: "BROCHÉ",
    imageCouverture: "/images/covers/comptabilite.jpg",
  },
];

// Configuration des états
const ETAT_CONFIG = {
  DISPONIBLE: {
    label: "Disponible",
    color: "bg-green-100 text-green-700 border-green-200",
    icon: CheckCircle,
    iconColor: "text-green-500",
  },
  EMPRUNTE: {
    label: "Emprunté",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: Book,
    iconColor: "text-blue-500",
  },
  EN_RESTAURATION: {
    label: "En restauration",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    icon: Wrench,
    iconColor: "text-amber-500",
  },
  HORS_PRET: {
    label: "Hors prêt",
    color: "bg-purple-100 text-purple-700 border-purple-200",
    icon: Shield,
    iconColor: "text-purple-500",
  },
  EN_RETARD: {
    label: "En retard",
    color: "bg-red-100 text-red-700 border-red-200",
    icon: AlertTriangle,
    iconColor: "text-red-500",
  },
};

// Configuration conservation
const CONSERVATION_CONFIG = {
  EXCELLENT: {
    label: "Excellent",
    color: "bg-green-100 text-green-700",
    dot: "bg-green-500",
  },
  BON: {
    label: "Bon",
    color: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
  MOYEN: {
    label: "Moyen",
    color: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  MAUVAIS: {
    label: "Mauvais",
    color: "bg-orange-100 text-orange-700",
    dot: "bg-orange-500",
  },
  HORS_SERVICE: {
    label: "Hors service",
    color: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
};

interface DisponibiliteOuvragesProps {
  exemplaires?: MockExemplaire[];
  isLoading?: boolean;
  onRefresh?: () => void;
  title?: string;
  className?: string;
   period: "week" | "month" | "year";
  onPeriodChange: Dispatch<SetStateAction<"week" | "month" | "year">>;
}

// Statistiques Header
const StatsHeader = ({ exemplaires }: { exemplaires: MockExemplaire[] }) => {
  const stats = {
    total: exemplaires.length,
    disponibles: exemplaires.filter((e) => e.etat === "DISPONIBLE").length,
    empruntes: exemplaires.filter((e) => e.etat === "EMPRUNTE").length,
    enRetard: exemplaires.filter((e) => e.etat === "EN_RETARD").length,
    tauxDisponibilite: Math.round(
      (exemplaires.filter((e) => e.etat === "DISPONIBLE").length /
        exemplaires.length) *
        100
    ),
    valeurTotale: exemplaires.reduce((sum, e) => sum + e.valeurAssurance, 0),
    besoinMaintenance: exemplaires.filter(
      (e) =>
        e.etatConservation === "MAUVAIS" ||
        e.etatConservation === "HORS_SERVICE"
    ).length,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-linear-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-blue-700 font-medium">
              Total exemplaires
            </div>
            <div className="text-3xl font-bold text-blue-900 mt-2">
              {stats.total}
            </div>
          </div>
          <div className="w-12 h-12 bg-blue-200 rounded-xl flex items-center justify-center">
            <Layers className="w-6 h-6 text-blue-700" />
          </div>
        </div>
        <div className="text-xs text-blue-600 mt-3">
          Patrimoine documentaire BCC
        </div>
      </div>

      <div className="bg-linear-to-br from-green-50 to-green-100 border border-green-200 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-green-700 font-medium">
              Disponibles
            </div>
            <div className="text-3xl font-bold text-green-900 mt-2">
              {stats.disponibles}
            </div>
            <div className="text-xs text-green-600 mt-1">
              {stats.tauxDisponibilite}% du total
            </div>
          </div>
          <div className="w-12 h-12 bg-green-200 rounded-xl flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-700" />
          </div>
        </div>
        <div className="h-2 bg-green-100 rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full"
            style={{ width: `${stats.tauxDisponibilite}%` }}
          />
        </div>
      </div>

      <div className="bg-linear-to-br from-red-50 to-red-100 border border-red-200 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-red-700 font-medium">À surveiller</div>
            <div className="text-3xl font-bold text-red-900 mt-2">
              {stats.enRetard + stats.besoinMaintenance}
            </div>
            <div className="text-xs text-red-600 mt-1">
              {stats.enRetard} retards • {stats.besoinMaintenance} maintenance
            </div>
          </div>
          <div className="w-12 h-12 bg-red-200 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-700" />
          </div>
        </div>
      </div>

      <div className="bg-linear-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-purple-700 font-medium">
              Valeur totale
            </div>
            <div className="text-3xl font-bold text-purple-900 mt-2">
              {stats.valeurTotale.toLocaleString("fr-FR")} $
            </div>
          </div>
          <div className="w-12 h-12 bg-purple-200 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-purple-700" />
          </div>
        </div>
        <div className="text-xs text-purple-600 mt-3">
          Assurance patrimoniale
        </div>
      </div>
    </div>
  );
};

// Filtres
const FiltersBar = () => {
  const [activeFilter, setActiveFilter] = useState("all");

  const filters = [
    { id: "all", label: "Tous", count: 6, color: "bg-gray-100 text-gray-700" },
    {
      id: "available",
      label: "Disponibles",
      count: 2,
      color: "bg-green-100 text-green-700",
    },
    {
      id: "borrowed",
      label: "Empruntés",
      count: 1,
      color: "bg-blue-100 text-blue-700",
    },
    {
      id: "maintenance",
      label: "Maintenance",
      count: 2,
      color: "bg-amber-100 text-amber-700",
    },
    {
      id: "rare",
      label: "Fonds rare",
      count: 1,
      color: "bg-purple-100 text-purple-700",
    },
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-2 flex-wrap">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={cn(
              "px-4 py-2.5 rounded-xl font-medium transition-all duration-200 flex items-center gap-2",
              activeFilter === filter.id
                ? "bg-blue-600 text-white shadow-sm"
                : filter.color + " hover:opacity-90"
            )}
          >
            <span>{filter.label}</span>
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full",
                activeFilter === filter.id
                  ? "bg-blue-500 text-white"
                  : "bg-white/80"
              )}
            >
              {filter.count}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un ouvrage..."
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
          />
        </div>

        <button className="p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors">
          <Filter className="w-5 h-5" />
        </button>

        <button className="p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors">
          <Download className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// Carte d'exemplaire
const ExemplaireCard = ({ exemplaire }: { exemplaire: MockExemplaire }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const etatConfig = ETAT_CONFIG[exemplaire.etat];
  const EtatIcon = etatConfig.icon;
  const conservationConfig = CONSERVATION_CONFIG[exemplaire.etatConservation];

  const isUrgent = exemplaire.etat === "EN_RETARD";
  const isRare = exemplaire.etat === "HORS_PRET";
  const needsAttention =
    exemplaire.etatConservation === "MAUVAIS" ||
    exemplaire.etatConservation === "HORS_SERVICE";

  return (
    <div className="group">
      <div
        className={cn(
          "bg-white rounded-2xl border transition-all duration-300 hover:shadow-lg cursor-pointer",
          etatConfig.color.split(" ")[2],
          isExpanded ? "shadow-md" : "hover:border-gray-300"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="p-5">
          <div className="flex items-start justify-between">
            {/* Section gauche */}
            <div className="flex items-start gap-4 flex-1">
              {/* Image/Icone */}
              <div className="relative">
                <div
                  className={cn(
                    "w-16 h-16 rounded-xl flex items-center justify-center shrink-0",
                    etatConfig.color.split(" ")[0]
                  )}
                >
                  {exemplaire.imageCouverture ? (
                    <div className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-8 h-8 text-gray-400" />
                    </div>
                  ) : (
                    <EtatIcon className={cn("w-8 h-8", etatConfig.iconColor)} />
                  )}
                </div>

                {isRare && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                    <Star className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>

              {/* Informations */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">
                      {exemplaire.titre}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {exemplaire.auteur} • {exemplaire.editeur} (
                      {exemplaire.anneePublication})
                    </p>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <span
                      className={cn(
                        "px-3 py-1 text-xs font-semibold rounded-full",
                        etatConfig.color
                      )}
                    >
                      {etatConfig.label}
                    </span>

                    <span
                      className={cn(
                        "px-2 py-0.5 text-xs rounded-full flex items-center gap-1",
                        conservationConfig.color
                      )}
                    >
                      <div
                        className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          conservationConfig.dot
                        )}
                      />
                      {conservationConfig.label}
                    </span>
                  </div>
                </div>

                {/* Métriques */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mt-3">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">{exemplaire.codeBarre}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{exemplaire.localisation.split(" • ")[0]}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>
                      Contrôle:{" "}
                      {exemplaire.dateProchainControle.toLocaleDateString(
                        "fr-FR",
                        { month: "short", day: "numeric" }
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-blue-600">
                      {exemplaire.tauxRotation}/an
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bouton expand */}
            <button
              className={cn(
                "p-2 rounded-lg transition-colors ml-4",
                isExpanded
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              )}
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
            >
              <ChevronDown
                className={cn(
                  "w-5 h-5 transition-transform",
                  isExpanded && "rotate-180"
                )}
              />
            </button>
          </div>
        </div>

        {/* Section dépliée */}
        {isExpanded && (
          <div className="px-5 pb-5 border-t border-gray-100 pt-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Informations détaillées */}
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600 mb-2">Identifiants</div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">ISBN</span>
                      <span className="font-medium">{exemplaire.isbn}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Inventaire</span>
                      <span className="font-medium">
                        {exemplaire.numeroInventaire}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">RFID</span>
                      <span className="font-medium">
                        {exemplaire.codeRFID || "Non équipé"}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-2">Collection</div>
                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-medium">
                      {exemplaire.collection}
                    </div>
                    <div className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg font-medium">
                      {exemplaire.cote}
                    </div>
                  </div>
                </div>
              </div>

              {/* État et valeur */}
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600 mb-2">
                    Valeur & Assurance
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Valeur</span>
                      <span className="font-bold text-gray-900">
                        {exemplaire.valeurAssurance.toLocaleString("fr-FR")} $
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Format</span>
                      <span className="font-medium">{exemplaire.format}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Édition</span>
                      <span className="font-medium">{exemplaire.edition}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-2">
                    Dernier emprunt
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Date</span>
                    <span className="font-medium">
                      {exemplaire.dernierEmprunt
                        ? exemplaire.dernierEmprunt.toLocaleDateString(
                            "fr-FR",
                            { day: "numeric", month: "short" }
                          )
                        : "Jamais emprunté"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes et actions */}
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600 mb-2">Notes</div>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800">{exemplaire.notes}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  {exemplaire.estEmpruntable ? (
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                      <Book className="w-4 h-4" />
                      Enregistrer prêt
                    </button>
                  ) : (
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                      <EyeOff className="w-4 h-4" />
                      Consultation sur place
                    </button>
                  )}

                  <button className="p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions spécifiques */}
            {(isUrgent || needsAttention) && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  {isUrgent && (
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      Envoyer rappel
                    </button>
                  )}

                  {needsAttention && (
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors font-medium">
                      <Wrench className="w-4 h-4" />
                      Planifier maintenance
                    </button>
                  )}

                  <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                    <Eye className="w-4 h-4" />
                    Voir historique complet
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Skeleton de chargement
const LoadingSkeleton = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((i) => (
      <div key={i} className="animate-pulse">
        <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-200">
          <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            <div className="flex gap-4">
              <div className="h-3 bg-gray-200 rounded w-24"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
          <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    ))}
  </div>
);

// État vide
const EmptyState = () => (
  <div className="text-center py-12">
    <div className="w-20 h-20 bg-linear-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
      <BookOpen className="w-10 h-10 text-blue-400" />
    </div>
    <h3 className="text-gray-700 font-bold text-lg mb-2">
      Aucun exemplaire trouvé
    </h3>
    <p className="text-gray-500 max-w-md mx-auto">
      Aucun résultat ne correspond aux critères de recherche. Essayez de
      modifier vos filtres.
    </p>
  </div>
);

export default function DisponibiliteOuvrages({
  exemplaires = MOCK_EXEMPLAIRES,
  isLoading = false,
  onRefresh,
  title = "Disponibilité des Ouvrages",
  className,
}: DisponibiliteOuvragesProps) {
  const displayedExemplaires = exemplaires;

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-gray-200 p-6",
        className
      )}
    >
      {/* En-tête */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-gray-500 mt-1">
            Gestion du patrimoine documentaire de la BCC Kisangani
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium">
            <Scan className="w-4 h-4" />
            Scanner RFID
          </button>

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          )}

          <button className="p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Statistiques */}
      <StatsHeader exemplaires={exemplaires} />

      {/* Filtres */}
      <FiltersBar />

      {/* Liste des exemplaires */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : displayedExemplaires.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {displayedExemplaires.map((exemplaire) => (
            <ExemplaireCard key={exemplaire.id} exemplaire={exemplaire} />
          ))}
        </div>
      )}

      {/* Pied de page */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {exemplaires.length} exemplaire{exemplaires.length > 1 ? "s" : ""} •
            Mise à jour:{" "}
            {new Date().toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
            })}
          </div>

          <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            Gestion complète du patrimoine
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
