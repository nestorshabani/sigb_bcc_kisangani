// src/app/(dashboard)/directeur/page.tsx
"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  Users,
  AlertTriangle,
  BarChart3,
  FileText,
  Eye,
  ChevronRight,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { QualiteUtilisateur } from "@prisma/client";
import Link from "next/link";

import RecentEmprunts from "../components/EmpruntsRecents";
import AlertsRetards from "../components/AlertesRetards";
import QuickStatsGrid from "../components/GrilleStatsRapides";
import ModalCreationAgent from "../components/ModalCreationAgent";

export default function DirecteurDashboardPage() {
  const [] = useState<{
    qualite: QualiteUtilisateur;
    nom: string;
    prenom?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateAgentModal, setShowCreateAgentModal] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(false);
  }, []);

  const statsDirecteur = {
    budgetTotal: 125000,
    budgetDepense: 87450,
    budgetRestant: 37550,
    tauxDepense: 70,
    totalPersonnel: 8,
    bibliothecairesActifs: 3,
    agentsActifs: 2,
    ouvragesTotaux: 1254,
    exemplairesDisponibles: 1120,
    tauxDisponibilite: 89.3,
    empruntsMois: 347,
    nouveauxUsagersMois: 28,
    tauxRetard: 4.2,
    commandesEnCours: 5,
    suggestionsEnAttente: 12,
    penalitesActives: 8,
    montantPenalites: 42.5,
  };

  const handleRefresh = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLastRefresh(new Date());
  };

  const handleExport = (format: "csv" | "json" | "pdf") => {
    console.log(`Export ${format} du dashboard`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 min-h-screen bg-linear-to-b from-gray-50 to-white">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-xl">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Tableau de Bord Directionnel
              </h1>
              <p className="text-gray-600">
                Bibliothèque BCC - Direction Provinciale de Kisangani
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Système opérationnel</span>
            </div>
            <span>•</span>
            <span>
              MAJ:{" "}
              {lastRefresh.toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <span>•</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              Directeur
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRefresh}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Rafraîchir
          </button>

          <button
            onClick={() => setShowCreateAgentModal(true)}
            className="px-4 py-2 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Nouvel agent
          </button>
        </div>
      </div>

      <QuickStatsGrid
        title="Indicateurs de Performance Clés"
        description="Vue synthétique des performances du système"
        columns={4}
        variant="modern"
        onRefresh={handleRefresh}
        onExport={handleExport}
        showActions={true}
      />

      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 bg-linear-to-r from-white to-gray-50/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-xl">
                <BookOpen className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  État du Patrimoine Documentaire
                </h2>
                <p className="text-sm text-gray-600">
                  Répartition des ouvrages par collection, répertoire et état
                </p>
              </div>
            </div>
            <Link
              href="/directeur/patrimoine"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              Analyse détaillée
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm text-gray-700 mb-2">
                <span className="font-medium">Collection Scientifique</span>
                <span className="font-semibold">
                  450 ouvrages <span className="text-gray-500">(36%)</span>
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-linear-to-r from-indigo-500 to-indigo-600 h-2.5 rounded-full transition-all duration-700"
                  style={{ width: "36%" }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>15 collections spécialisées</span>
                <span className="text-green-600 font-medium">
                  ✓ +32 cette année
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm text-gray-700 mb-2">
                <span className="font-medium">
                  Répertoire Économie & Finance
                </span>
                <span className="font-semibold">
                  280 ouvrages <span className="text-gray-500">(22%)</span>
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-linear-to-r from-emerald-500 to-emerald-600 h-2.5 rounded-full transition-all duration-700"
                  style={{ width: "22%" }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>8 sous-répertoires</span>
                <span className="text-blue-600 font-medium">
                  ↻ Mise à jour récente
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm text-gray-700 mb-2">
                <span className="font-medium">Exemplaires en Bon État</span>
                <span className="font-semibold">
                  1,120 exemplaires <span className="text-gray-500">(89%)</span>
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-linear-to-r from-green-500 to-green-600 h-2.5 rounded-full transition-all duration-700"
                  style={{ width: "89%" }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>12 en restauration • 22 en contrôle</span>
                <span className="text-amber-600 font-medium">
                  ⚠️ 5 requièrent attention
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-linear-to-br from-indigo-50 to-blue-50/50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white rounded-xl border border-indigo-100">
              <div className="text-2xl font-bold text-indigo-900">
                {statsDirecteur.ouvragesTotaux.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Ouvrages catalogués
              </div>
            </div>
            <div className="text-center p-4 bg-white rounded-xl border border-indigo-100">
              <div className="text-2xl font-bold text-emerald-900">24</div>
              <div className="text-sm text-gray-600 mt-1">
                Collections actives
              </div>
            </div>
            <div className="text-center p-4 bg-white rounded-xl border border-indigo-100">
              <div className="text-2xl font-bold text-blue-900">98.5%</div>
              <div className="text-sm text-gray-600 mt-1">
                Exactitude catalogage
              </div>
            </div>
            <div className="text-center p-4 bg-white rounded-xl border border-indigo-100">
              <div className="text-2xl font-bold text-amber-900">45</div>
              <div className="text-sm text-gray-600 mt-1">Nouveaux/mois</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-xl">
                  <BookOpen className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Activité Récente - Prêts & Retours
                  </h3>
                  <p className="text-sm text-gray-600">
                    Dernières transactions du système
                  </p>
                </div>
              </div>
              <Link
                href="/rapports/detailles"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                Voir tous
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <RecentEmprunts />
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Gestion du Personnel
                  </h3>
                  <p className="text-sm text-gray-600">
                    {statsDirecteur.totalPersonnel} membres •{" "}
                    {statsDirecteur.bibliothecairesActifs} bibliothécaires
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateAgentModal(true)}
                className="px-4 py-2 bg-linear-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all shadow hover:shadow-lg flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                Ajouter un membre
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-linear-to-br from-blue-50 to-blue-100/50 rounded-xl border border-blue-200">
                <div className="text-2xl font-bold text-blue-900">
                  {statsDirecteur.bibliothecairesActifs}
                </div>
                <div className="text-sm text-gray-700">
                  Bibliothécaires actifs
                </div>
                <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  +1 cette année
                </div>
              </div>

              <div className="p-4 bg-linear-to-br from-green-50 to-green-100/50 rounded-xl border border-green-200">
                <div className="text-2xl font-bold text-green-900">
                  {statsDirecteur.agentsActifs}
                </div>
                <div className="text-sm text-gray-700">Agents BCC</div>
                <div className="flex items-center gap-1 mt-2 text-xs text-blue-600">
                  Stable
                </div>
              </div>

              <div className="p-4 bg-linear-to-br from-amber-50 to-amber-100/50 rounded-xl border border-amber-200">
                <div className="text-2xl font-bold text-amber-900">
                  {statsDirecteur.nouveauxUsagersMois}
                </div>
                <div className="text-sm text-gray-700">
                  Nouveaux usagers (mois)
                </div>
                <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  +12.5%
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Alertes Requérant Attention
                </h3>
                <p className="text-sm text-gray-600">
                  Actions prioritaires à traiter
                </p>
              </div>
            </div>

            <div className="mb-4">
              <AlertsRetards
                compact={false}
                limit={4}
                showStats={false}
                filterByType="ALL"
                filterBySeverity="ALL"
              />
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Validations en attente
                </span>
                <span className="font-semibold text-blue-600">3 commandes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Remises de pénalités
                </span>
                <span className="font-semibold text-amber-600">2 demandes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Suggestions à traiter
                </span>
                <span className="font-semibold text-purple-600">
                  {statsDirecteur.suggestionsEnAttente} suggestions
                </span>
              </div>
            </div>
          </div>

          <div className="bg-linear-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-xl">
                <Eye className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-900">
                  Indicateurs Stratégiques
                </h3>
                <p className="text-sm text-blue-700">
                  Performance institutionnelle
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { label: "Satisfaction usagers", value: "94%", trend: "+2.3%" },
                {
                  label: "Exactitude catalogage",
                  value: "98.5%",
                  trend: "+0.5%",
                },
                {
                  label: "Taux disponibilité",
                  value: `${statsDirecteur.tauxDisponibilite}%`,
                  trend: "+1.2%",
                },
                { label: "Croissance usage", value: "+15%", trend: "+3.8%" },
                { label: "Réduction retards", value: "-12%", trend: "-4.2%" },
              ].map((indicator, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-blue-700">
                      {indicator.label}
                    </div>
                    <div className="text-xs text-blue-500">
                      {indicator.trend} vs trim. dernier
                    </div>
                  </div>
                  <span className="font-semibold text-blue-900">
                    {indicator.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gray-100 rounded-xl">
                <FileText className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Rapports Exécutifs
                </h3>
                <p className="text-sm text-gray-600">
                  Documents de prise de décision
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                {
                  title: "Rapport Trimestriel Q4 2025",
                  desc: "Performance et budget",
                  status: "validé",
                },
                {
                  title: "Analyse Acquisitions 2025",
                  desc: "Optimisation budget 15%",
                  status: "en révision",
                },
                {
                  title: "Plan Stratégique 2026-2028",
                  desc: "Feuille de route numérique",
                  status: "en cours",
                },
                {
                  title: "Audit de Sécurité",
                  desc: "Conformité RGPD et sécurité",
                  status: "programmé",
                },
              ].map((report, idx) => (
                <Link
                  key={idx}
                  href="#"
                  className="block p-3 rounded-xl border border-gray-200 hover:bg-blue-50 hover:border-blue-200 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 group-hover:text-blue-700">
                        {report.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {report.desc}
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        report.status === "validé"
                          ? "bg-green-100 text-green-800"
                          : report.status === "en révision"
                          ? "bg-amber-100 text-amber-800"
                          : report.status === "en cours"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {report.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ModalCreationAgent
        isOpen={showCreateAgentModal}
        onClose={() => setShowCreateAgentModal(false)}
        onSuccess={() => {
          handleRefresh();
        }}
      />
    </div>
  );
}
