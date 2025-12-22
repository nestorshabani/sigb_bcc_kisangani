// src/app/(dashboard)/components/Header.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Mail,
  Search,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { QualiteUtilisateur } from "@prisma/client";
import { getInitials } from "@/lib/utils";

interface HeaderProps {
  user: {
    id: string;
    nom: string;
    postNom: string;
    prenom?: string | null;
    email: string;
    qualite: QualiteUtilisateur;
    departement?: string | null;
    matricule?: string | null;
  };
}

export default function Header({ user }: HeaderProps) {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Notifications mock
  const notifications = [
    {
      id: 1,
      title: "Rapport mensuel disponible",
      description: "Rapport d'activité janvier 2024",
      time: "2h",
      unread: true,
      icon: "📊",
      color: "text-blue-600 bg-blue-50",
    },
    {
      id: 2,
      title: "Nouvel agent ajouté",
      description: "Marie Kabasele - Bibliothécaire",
      time: "5h",
      unread: true,
      icon: "👤",
      color: "text-green-600 bg-green-50",
    },
    {
      id: 3,
      title: "Budget validé",
      description: "Budget Q1 2024 approuvé",
      time: "Hier",
      unread: false,
      icon: "💰",
      color: "text-purple-600 bg-purple-50",
    },
    {
      id: 4,
      title: "Maintenance programmée",
      description: "Samedi 10 février, 8h-12h",
      time: "2j",
      unread: false,
      icon: "🔧",
      color: "text-amber-600 bg-amber-50",
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Gestion thème
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const isDark = savedTheme === "dark" || (!savedTheme && prefersDark);

    setIsDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);

    if (newDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }

    toast.success(`Mode ${newDarkMode ? "sombre" : "clair"} activé`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/recherche?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      const { AuthService } = await import("@/lib/auth");
      await AuthService.clientLogout();
      window.location.href = "/auth/connexion?logout=success";
    } catch (error) {
      console.error("Erreur déconnexion:", error);
      toast.error("Erreur lors de la déconnexion");
      window.location.href = "/auth/connexion";
    }
  };

  const formatQualite = (qualite: QualiteUtilisateur): string => {
    const qualites: Record<QualiteUtilisateur, string> = {
      [QualiteUtilisateur.SUPER_ADMIN]: "Super Admin",
      [QualiteUtilisateur.DIRECTEUR]: "Directeur",
      [QualiteUtilisateur.BIBLIOTHECAIRE]: "Bibliothécaire",
      [QualiteUtilisateur.AGENT_BCC]: "Agent BCC",
      [QualiteUtilisateur.ETUDIANT]: "Étudiant",
      [QualiteUtilisateur.ELEVE]: "Élève",
      [QualiteUtilisateur.EMPLOYEUR]: "Employeur",
      [QualiteUtilisateur.EXTERNE]: "Usager",
    };
    return qualites[qualite] || qualite;
  };

  const libelleQualite = formatQualite(user.qualite);

  // Fermer tous les dropdowns
  const closeAllDropdowns = () => {
    setIsProfileOpen(false);
    setIsNotificationsOpen(false);
    setIsSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Section gauche : Logo et Recherche */}
          <div className="flex items-center space-x-8 flex-1">
            {/* Barre de recherche */}
            <div className="flex-1 max-w-2xl">
              <form onSubmit={handleSearch} className="relative">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  <input
                    type="text"
                    placeholder="Rechercher un ouvrage, auteur, ISBN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-white hover:border-gray-300 focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 transition-all duration-200 text-gray-900 placeholder-gray-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    </button>
                  )}
                </div>

                {/* Suggestions de recherche (optionnel) */}
                {searchQuery && (
                  <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-40">
                    <div className="p-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-700">
                        Suggestions
                      </p>
                    </div>
                    <div className="py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery(`${searchQuery} ISBN`);
                          document.querySelector("input")?.focus();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm text-gray-700"
                      >
                        Rechercher par ISBN: &ldquo;
                        <span className="font-medium">{searchQuery}</span>&quot;
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery(`${searchQuery} auteur`);
                          document.querySelector("input")?.focus();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm text-gray-700"
                      >
                        Rechercher par auteur: &rdquo;
                        <span className="font-medium">{searchQuery}</span>&quot;
                      </button>
                      <button
                        type="submit"
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm text-blue-600 font-medium"
                      >
                        🔍 Recherche avancée dans le catalogue
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Section droite : Actions utilisateur */}
          <div className="flex items-center space-x-3">
            {/* Thème */}
            <button
              onClick={toggleDarkMode}
              onMouseDown={closeAllDropdowns}
              className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow"
              title={isDarkMode ? "Mode clair" : "Mode sombre"}
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5 text-amber-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onMouseDown={() => {
                  closeAllDropdowns();
                  setIsNotificationsOpen(!isNotificationsOpen);
                }}
                className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5 text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold border-2 border-white shadow">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown notifications */}
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-3 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50">
                  <div className="p-5 border-b border-gray-100 bg-linear-to-r from-blue-50 to-white">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 text-lg">
                        Notifications
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {unreadCount} non lues
                        </span>
                        <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
                          Tout voir
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="max-h-[400px] overflow-y-auto">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                          notification.unread ? "bg-blue-50/50" : ""
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`w-12 h-12 flex items-center justify-center rounded-xl ${
                              notification.color.split(" ")[1]
                            } text-2xl`}
                          >
                            {notification.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <h4 className="font-semibold text-gray-900">
                                {notification.title}
                              </h4>
                              <span className="text-xs text-gray-500 whitespace-nowrap">
                                {notification.time}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {notification.description}
                            </p>
                            {notification.unread && (
                              <div className="flex items-center gap-2 mt-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span className="text-xs text-blue-600 font-medium">
                                  Non lue
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-gray-50">
                    <button
                      onClick={() => {
                        router.push("/notifications");
                        setIsNotificationsOpen(false);
                      }}
                      className="w-full py-3 text-center text-blue-600 font-medium hover:text-blue-700 hover:bg-white rounded-lg transition-colors"
                    >
                      Voir toutes les notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Email/Messages */}
            <button
              onMouseDown={closeAllDropdowns}
              onClick={() => router.push("/messages")}
              className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow relative"
              title="Messages"
            >
              <Mail className="w-5 h-5 text-gray-600" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-bold border-2 border-white shadow">
                2
              </span>
            </button>

            {/* Séparateur */}
            <div className="h-8 w-px bg-gray-200"></div>

            {/* Profil utilisateur */}
            <div className="relative">
              <button
                onMouseDown={() => {
                  closeAllDropdowns();
                  setIsProfileOpen(!isProfileOpen);
                }}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors group"
              >
                <div className="relative">
                  <div className="w-12 h-12 bg-linear-to-br from-slate-600 to-slate-800 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">
                      {getInitials(user.nom, user.prenom)}
                    </span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-3 border-white rounded-full shadow"></div>
                </div>

                <div className="text-left hidden lg:block">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-gray-900">
                      {user.prenom ? user.prenom : user.nom}
                    </p>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isProfileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                  <p className="text-sm text-gray-500">{libelleQualite}</p>
                </div>
              </button>

              {/* Dropdown profil */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50">
                  {/* En-tête profil */}
                  <div className="p-6 bg-linear-to-br from-slate-600 to-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                        <span className="text-white font-bold text-2xl">
                          {getInitials(user.nom, user.prenom)}
                        </span>
                      </div>
                      <div className="flex-1 text-white">
                        <h3 className="font-bold text-xl truncate">
                          {user.prenom}
                        </h3>
                        <p className="text-sm text-slate-200 truncate">
                          {user.email}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
                            {libelleQualite}
                          </span>
                          {user.matricule && (
                            <span className="text-xs text-slate-200">
                              {user.matricule}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Menu */}
                  <div className="p-2">
                    <button
                      onClick={() => {
                        router.push("/mon-profil");
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-slate-100">
                        <User className="w-5 h-5 text-gray-600 group-hover:text-slate-700" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">Mon profil</p>
                        <p className="text-sm text-gray-500">
                          Gérer votre compte
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        router.push("/parametres");
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-slate-100">
                        <Settings className="w-5 h-5 text-gray-600 group-hover:text-slate-700" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">Paramètres</p>
                        <p className="text-sm text-gray-500">
                          Préférences système
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Déconnexion */}
                  <div className="p-4 border-t border-gray-100">
                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-linear-to-r from-red-50 to-white border border-red-100 text-red-600 rounded-xl hover:bg-red-50 hover:border-red-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-semibold">
                        {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fermer dropdowns quand on clique ailleurs */}
      {(isProfileOpen || isNotificationsOpen || isSearchOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAllDropdowns} />
      )}
    </header>
  );
}
