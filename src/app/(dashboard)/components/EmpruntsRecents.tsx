// src/app/(dashboard)/components/EmpruntsRecents.tsx
"use client";

import React, { useState } from "react";
import {
  BookOpen,
  User,
  CalendarDays,
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  Eye,
  RefreshCw,
  Filter,
  MoreVertical,
  Search,
  FileText,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  TrendingUp,
  Download,
  Building,
  GraduationCap,
  Briefcase,
  School,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QualiteUtilisateur } from "@prisma/client";

// Types simplifiés pour les données mockées
interface MockEmprunt {
  id: string;
  titre: string;
  auteur: string;
  editeur: string;
  isbn: string;
  codeBarre: string;
  localisation: string;
  emprunteur: {
    nom: string;
    prenom: string;
    qualite: QualiteUtilisateur;
    email: string;
    telephone: string;
    departement: string;
    matricule: string;
  };
  bibliothecaire: {
    nom: string;
    prenom: string;
  };
  dateEmprunt: Date;
  dateRetourPrevue: Date;
  dateRetourEffectif: Date | null;
  statut: "EN_COURS" | "EN_RETARD" | "RETOURNE";
  notes: string | null;
  joursRetard: number;
}

// Données mockées réalistes pour BCC Kisangani
const MOCK_EMPRUNTS: MockEmprunt[] = [
  {
    id: "EMP-2024-001",
    titre: "Économie Monétaire et Bancaire",
    auteur: "Dr. Pierre Mbayo",
    editeur: "Presses Universitaires du Congo",
    isbn: "978-2-08-151234-5",
    codeBarre: "BCC-ECON-001",
    localisation: "Salle Économie - Rayon A3",
    emprunteur: {
      nom: "Kabasele",
      prenom: "Jean",
      qualite: QualiteUtilisateur.AGENT_BCC,
      email: "jean.kabasele@bcc.cd",
      telephone: "+243 81 234 5678",
      departement: "Direction Financière",
      matricule: "BCC-DF-045",
    },
    bibliothecaire: {
      nom: "Mwamba",
      prenom: "Marie",
    },
    dateEmprunt: new Date("2024-02-10"),
    dateRetourPrevue: new Date("2024-02-24"),
    dateRetourEffectif: null,
    statut: "EN_RETARD",
    notes: "Contacté par email le 25/02 - Pas de réponse",
    joursRetard: 3,
  },
  {
    id: "EMP-2024-002",
    titre: "Systèmes Financiers Internationaux",
    auteur: "Prof. Sophie Nzuzi",
    editeur: "Éditions Afrique Économie",
    isbn: "978-2-91-456789-0",
    codeBarre: "BCC-FIN-012",
    localisation: "Salle Finance - Rayon B2",
    emprunteur: {
      nom: "Musafiri",
      prenom: "David",
      qualite: QualiteUtilisateur.ETUDIANT,
      email: "d.musafiri@univ-kis.cd",
      telephone: "+243 82 345 6789",
      departement: "Faculté d'Économie",
      matricule: "UNIV-ECO-2023-128",
    },
    bibliothecaire: {
      nom: "Mwamba",
      prenom: "Marie",
    },
    dateEmprunt: new Date("2024-02-15"),
    dateRetourPrevue: new Date("2024-03-01"),
    dateRetourEffectif: null,
    statut: "EN_COURS",
    notes: "Premier emprunt - Nouvel étudiant",
    joursRetard: 0,
  },
  {
    id: "EMP-2024-003",
    titre: "Droit Bancaire Congolais",
    auteur: "Maître André Lokito",
    editeur: "Juris Congo Éditions",
    isbn: "978-2-99-789123-4",
    codeBarre: "BCC-DROIT-023",
    localisation: "Salle Droit - Rayon C1",
    emprunteur: {
      nom: "Banque Commerciale",
      prenom: "du Congo",
      qualite: QualiteUtilisateur.EMPLOYEUR,
      email: "contact@bccommerciale.cd",
      telephone: "+243 81 987 6543",
      departement: "Service Juridique",
      matricule: "ENT-JUR-2024-007",
    },
    bibliothecaire: {
      nom: "Kalonga",
      prenom: "Paul",
    },
    dateEmprunt: new Date("2024-02-05"),
    dateRetourPrevue: new Date("2024-02-19"),
    dateRetourEffectif: new Date("2024-02-18"),
    statut: "RETOURNE",
    notes: "Exemplaire en excellent état",
    joursRetard: 0,
  },
  {
    id: "EMP-2024-004",
    titre: "Gestion des Risques Financiers",
    auteur: "Dr. Chantal Mobutu",
    editeur: "Congo Business Press",
    isbn: "978-2-88-321654-7",
    codeBarre: "BCC-RISK-008",
    localisation: "Salle Management - Rayon D4",
    emprunteur: {
      nom: "Ilunga",
      prenom: "Sarah",
      qualite: QualiteUtilisateur.BIBLIOTHECAIRE,
      email: "sarah.ilunga@bcc.cd",
      telephone: "+243 89 123 4567",
      departement: "Service Documentation",
      matricule: "BCC-BIB-2022-003",
    },
    bibliothecaire: {
      nom: "Kalonga",
      prenom: "Paul",
    },
    dateEmprunt: new Date("2024-02-12"),
    dateRetourPrevue: new Date("2024-02-26"),
    dateRetourEffectif: null,
    statut: "EN_COURS",
    notes: "Emprunt professionnel - Formation interne",
    joursRetard: 0,
  },
  {
    id: "EMP-2024-005",
    titre: "Histoire de la Monnaie en RDC",
    auteur: "Prof. Joseph Kabila (Jr.)",
    editeur: "Institut d'Histoire Économique",
    isbn: "978-2-77-456123-8",
    codeBarre: "BCC-HIST-015",
    localisation: "Salle Histoire - Rayon E2",
    emprunteur: {
      nom: "Mbuyi",
      prenom: "Julie",
      qualite: QualiteUtilisateur.ELEVE,
      email: "julie.mbuyi@lycee-kis.cd",
      telephone: "+243 90 876 5432",
      departement: "Terminale Économique",
      matricule: "LYC-ECO-2024-056",
    },
    bibliothecaire: {
      nom: "Mwamba",
      prenom: "Marie",
    },
    dateEmprunt: new Date("2024-02-08"),
    dateRetourPrevue: new Date("2024-02-22"),
    dateRetourEffectif: null,
    statut: "EN_RETARD",
    notes: "À rappeler par téléphone",
    joursRetard: 1,
  },
  {
    id: "EMP-2024-006",
    titre: "Comptabilité Analytique Avancée",
    auteur: "Expert-comptable M. Tshisekedi",
    editeur: "Ordre des Experts-Comptables RDC",
    isbn: "978-2-66-789456-1",
    codeBarre: "BCC-COMPTA-032",
    localisation: "Salle Comptabilité - Rayon F3",
    emprunteur: {
      nom: "Consulting",
      prenom: "Expert",
      qualite: QualiteUtilisateur.EXTERNE,
      email: "info@expert-consulting.cd",
      telephone: "+243 81 555 1234",
      departement: "Cabinet d'Audit",
      matricule: "EXT-CON-2023-022",
    },
    bibliothecaire: {
      nom: "Kalonga",
      prenom: "Paul",
    },
    dateEmprunt: new Date("2024-01-25"),
    dateRetourPrevue: new Date("2024-02-08"),
    dateRetourEffectif: new Date("2024-02-07"),
    statut: "RETOURNE",
    notes: "Retour anticipé - Client satisfait",
    joursRetard: 0,
  },
  {
    id: "EMP-2024-007",
    titre: "Politique Monétaire en Afrique",
    auteur: "Dr. Fatuma Bintou",
    editeur: "Centre d'Études Africaines",
    isbn: "978-2-55-123789-4",
    codeBarre: "BCC-POL-019",
    localisation: "Salle Recherche - Rayon G1",
    emprunteur: {
      nom: "Mukendi",
      prenom: "Samuel",
      qualite: QualiteUtilisateur.DIRECTEUR,
      email: "samuel.mukendi@bcc.cd",
      telephone: "+243 81 999 8888",
      departement: "Direction Générale",
      matricule: "BCC-DG-001",
    },
    bibliothecaire: {
      nom: "Mwamba",
      prenom: "Marie",
    },
    dateEmprunt: new Date("2024-02-14"),
    dateRetourPrevue: new Date("2024-02-28"),
    dateRetourEffectif: null,
    statut: "EN_COURS",
    notes: "Prêt exceptionnel - Signature DG",
    joursRetard: 0,
  },
];

// Icônes par qualité d'utilisateur
const getQualiteIcon = (qualite: QualiteUtilisateur) => {
  switch (qualite) {
    case QualiteUtilisateur.DIRECTEUR:
      return Building;
    case QualiteUtilisateur.BIBLIOTHECAIRE:
      return User;
    case QualiteUtilisateur.AGENT_BCC:
      return Briefcase;
    case QualiteUtilisateur.ETUDIANT:
      return GraduationCap;
    case QualiteUtilisateur.ELEVE:
      return School;
    case QualiteUtilisateur.EMPLOYEUR:
      return Briefcase;
    case QualiteUtilisateur.EXTERNE:
      return User;
    default:
      return User;
  }
};

// Libellés par qualité
const getQualiteLabel = (qualite: QualiteUtilisateur): string => {
  const labels: Record<QualiteUtilisateur, string> = {
    [QualiteUtilisateur.SUPER_ADMIN]: "Super Admin",
    [QualiteUtilisateur.DIRECTEUR]: "Directeur BCC",
    [QualiteUtilisateur.BIBLIOTHECAIRE]: "Bibliothécaire",
    [QualiteUtilisateur.AGENT_BCC]: "Agent BCC",
    [QualiteUtilisateur.ETUDIANT]: "Étudiant",
    [QualiteUtilisateur.ELEVE]: "Élève",
    [QualiteUtilisateur.EMPLOYEUR]: "Employeur",
    [QualiteUtilisateur.EXTERNE]: "Usager Externe",
  };
  return labels[qualite] || qualite;
};

// Couleurs par qualité
const getQualiteColor = (qualite: QualiteUtilisateur): string => {
  const colors: Record<QualiteUtilisateur, string> = {
    [QualiteUtilisateur.SUPER_ADMIN]: "bg-purple-100 text-purple-700",
    [QualiteUtilisateur.DIRECTEUR]: "bg-red-100 text-red-700",
    [QualiteUtilisateur.BIBLIOTHECAIRE]: "bg-blue-100 text-blue-700",
    [QualiteUtilisateur.AGENT_BCC]: "bg-green-100 text-green-700",
    [QualiteUtilisateur.ETUDIANT]: "bg-indigo-100 text-indigo-700",
    [QualiteUtilisateur.ELEVE]: "bg-amber-100 text-amber-700",
    [QualiteUtilisateur.EMPLOYEUR]: "bg-cyan-100 text-cyan-700",
    [QualiteUtilisateur.EXTERNE]: "bg-gray-100 text-gray-700",
  };
  return colors[qualite] || "bg-gray-100 text-gray-700";
};

interface EmpruntsRecentsProps {
  emprunts?: MockEmprunt[];
  limit?: number;
  isLoading?: boolean;
  onRefresh?: () => void;
  title?: string;
  className?: string;
}

// Skeleton de chargement
const LoadingSkeleton = () => (
  <div className="space-y-3">
    {[1, 2, 3].map((i) => (
      <div key={i} className="animate-pulse">
        <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100">
          <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
          <div className="w-20 h-8 bg-gray-200 rounded-full"></div>
        </div>
      </div>
    ))}
  </div>
);

// État vide
const EmptyState = () => (
  <div className="text-center py-10">
    <div className="w-16 h-16 bg-linear-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
      <BookOpen className="w-8 h-8 text-blue-400" />
    </div>
    <h3 className="text-gray-700 font-medium mb-2">Aucun emprunt récent</h3>
    <p className="text-gray-500 text-sm max-w-xs mx-auto">
      Aucun emprunt n&apos;a été effectué dans la période actuelle
    </p>
  </div>
);

// Carte d'emprunt individuelle
const EmpruntCard = ({ emprunt }: { emprunt: MockEmprunt }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusConfig = (statut: string) => {
    switch (statut) {
      case "EN_COURS":
        return {
          label: "En cours",
          color: "bg-blue-50 text-blue-700 border-blue-200",
          icon: Clock,
          iconColor: "text-blue-500",
        };
      case "EN_RETARD":
        return {
          label: "En retard",
          color: "bg-red-50 text-red-700 border-red-200",
          icon: AlertTriangle,
          iconColor: "text-red-500",
        };
      case "RETOURNE":
        return {
          label: "Retourné",
          color: "bg-green-50 text-green-700 border-green-200",
          icon: CheckCircle,
          iconColor: "text-green-500",
        };
      default:
        return {
          label: statut,
          color: "bg-gray-50 text-gray-700 border-gray-200",
          icon: Clock,
          iconColor: "text-gray-500",
        };
    }
  };

  const status = getStatusConfig(emprunt.statut);
  const StatusIcon = status.icon;
  const QualiteIcon = getQualiteIcon(emprunt.emprunteur.qualite);
  const qualiteLabel = getQualiteLabel(emprunt.emprunteur.qualite);
  const qualiteColor = getQualiteColor(emprunt.emprunteur.qualite);

  return (
    <div className="group">
      <div
        className={cn(
          "bg-white rounded-xl border transition-all duration-300 hover:shadow-md cursor-pointer",
          status.color.split(" ")[2],
          isExpanded ? "shadow-sm" : "hover:border-gray-300"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div
                className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                  status.color.split(" ")[0]
                )}
              >
                <StatusIcon className={cn("w-6 h-6", status.iconColor)} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="font-semibold text-gray-900 truncate">
                    {emprunt.titre}
                  </h4>
                  <span
                    className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full",
                      status.color
                    )}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <QualiteIcon className="w-4 h-4 text-gray-400" />
                    <span>
                      {emprunt.emprunteur.prenom} {emprunt.emprunteur.nom}
                    </span>
                    <span
                      className={cn(
                        "px-2 py-0.5 text-xs rounded-full",
                        qualiteColor
                      )}
                    >
                      {qualiteLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-gray-400" />
                    <span>
                      {emprunt.dateEmprunt.toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>

                  {emprunt.statut === "EN_RETARD" && (
                    <div className="flex items-center gap-1.5 text-red-600 font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      <span>
                        {emprunt.joursRetard} jour
                        {emprunt.joursRetard > 1 ? "s" : ""} de retard
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pl-4">
              <button
                className={cn(
                  "p-2 rounded-lg transition-colors",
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
        </div>

        {isExpanded && (
          <div className="px-4 pb-4 border-t border-gray-100 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Ouvrage</div>
                    <div className="font-medium text-gray-900">
                      {emprunt.titre}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {emprunt.auteur} • {emprunt.editeur}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                        ISBN: {emprunt.isbn}
                      </span>
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                        {emprunt.codeBarre}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{emprunt.localisation}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
                    <QualiteIcon className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Emprunteur</div>
                    <div className="font-medium text-gray-900">
                      {emprunt.emprunteur.prenom} {emprunt.emprunteur.nom}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {emprunt.emprunteur.departement} •{" "}
                      {emprunt.emprunteur.matricule}
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <div className="flex items-center gap-1 text-gray-500">
                        <Mail className="w-3 h-3" />
                        <span className="truncate max-w-[120px]">
                          {emprunt.emprunteur.email}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-500">
                        <Phone className="w-3 h-3" />
                        <span>{emprunt.emprunteur.telephone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-gray-600 mb-1">Emprunté le</div>
                    <div className="font-medium">
                      {emprunt.dateEmprunt.toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600 mb-1">
                      {emprunt.statut === "RETOURNE"
                        ? "Retourné le"
                        : "Retour prévu"}
                    </div>
                    <div
                      className={cn(
                        "font-medium",
                        emprunt.statut === "EN_RETARD"
                          ? "text-red-600"
                          : "text-gray-900"
                      )}
                    >
                      {emprunt.statut === "RETOURNE" &&
                      emprunt.dateRetourEffectif
                        ? emprunt.dateRetourEffectif.toLocaleDateString(
                            "fr-FR",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : emprunt.dateRetourPrevue.toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {emprunt.notes && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center gap-2 text-amber-800 mb-1">
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">Notes</span>
                </div>
                <p className="text-sm text-amber-700">{emprunt.notes}</p>
              </div>
            )}

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  <Eye className="w-4 h-4" />
                  Voir détails
                </button>

                {emprunt.statut === "EN_RETARD" && (
                  <button className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium">
                    <AlertTriangle className="w-4 h-4" />
                    Appliquer pénalité
                  </button>
                )}

                {emprunt.statut === "EN_COURS" && (
                  <button className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Enregistrer retour
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Statistiques
const StatsBar = ({ emprunts }: { emprunts: MockEmprunt[] }) => {
  const stats = {
    total: emprunts.length,
    enCours: emprunts.filter((e) => e.statut === "EN_COURS").length,
    enRetard: emprunts.filter((e) => e.statut === "EN_RETARD").length,
    retournes: emprunts.filter((e) => e.statut === "RETOURNE").length,
  };

  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      <div className="bg-linear-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-blue-700 font-medium">Total</div>
            <div className="text-2xl font-bold text-blue-900">
              {stats.total}
            </div>
          </div>
          <div className="w-10 h-10 bg-blue-200 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-blue-700" />
          </div>
        </div>
      </div>

      <div className="bg-linear-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-green-700 font-medium">En cours</div>
            <div className="text-2xl font-bold text-green-900">
              {stats.enCours}
            </div>
          </div>
          <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
            <Clock className="w-5 h-5 text-green-700" />
          </div>
        </div>
      </div>

      <div className="bg-linear-to-br from-red-50 to-red-100 border border-red-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-red-700 font-medium">En retard</div>
            <div className="text-2xl font-bold text-red-900">
              {stats.enRetard}
            </div>
          </div>
          <div className="w-10 h-10 bg-red-200 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-700" />
          </div>
        </div>
      </div>

      <div className="bg-linear-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-purple-700 font-medium">Retournés</div>
            <div className="text-2xl font-bold text-purple-900">
              {stats.retournes}
            </div>
          </div>
          <div className="w-10 h-10 bg-purple-200 rounded-lg flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-purple-700" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Filtres
const FiltersBar = () => {
  const [activeFilter, setActiveFilter] = useState("all");

  const filters = [
    { id: "all", label: "Tous", count: 7 },
    { id: "active", label: "En cours", count: 4 },
    { id: "overdue", label: "En retard", count: 2 },
    { id: "returned", label: "Retournés", count: 2 },
  ];

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={cn(
              "px-4 py-2 rounded-lg font-medium transition-all duration-200",
              activeFilter === filter.id
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            )}
          >
            {filter.label}
            <span
              className={cn(
                "ml-2 text-xs px-1.5 py-0.5 rounded",
                activeFilter === filter.id
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-600"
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
            placeholder="Rechercher un emprunt..."
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
          />
        </div>

        <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
          <Filter className="w-5 h-5" />
        </button>

        <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
          <Download className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default function EmpruntsRecents({
  emprunts = MOCK_EMPRUNTS,
  limit = 5,
  isLoading = false,
  onRefresh,
  title = "Emprunts Récents",
  className,
}: EmpruntsRecentsProps) {
  const displayedEmprunts = emprunts.slice(0, limit);

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-gray-200 p-6",
        className
      )}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-500 mt-1">
            Suivi des emprunts en temps réel
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              <RefreshCw className="w-4 h-4" />
              Actualiser
            </button>
          )}

          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
            <FileText className="w-4 h-4" />
            Exporter
          </button>
        </div>
      </div>

      {emprunts.length > 0 && <StatsBar emprunts={emprunts} />}

      <FiltersBar />

      {isLoading ? (
        <LoadingSkeleton />
      ) : displayedEmprunts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          {displayedEmprunts.map((emprunt) => (
            <EmpruntCard key={emprunt.id} emprunt={emprunt} />
          ))}
        </div>
      )}

      {emprunts.length > limit && (
        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Affichage de {displayedEmprunts.length} emprunts récents
            </div>
            <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
              Voir tous les emprunts
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
