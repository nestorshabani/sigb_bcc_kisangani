// src/app/(dashboard)/components/sidebar.tsx

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Users,
  BookOpen,
  Book,
  Calendar,
  Clock,
  FileText,
  BarChart3,
  DollarSign,
  Archive,
  Shield,
  Settings,
  LogOut,
  User,
  FolderOpen,
  Inbox,
  AlertTriangle,
  TrendingUp,
  UserPlus,
  Building,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FileCheck,
  Receipt,
  BookMarked,
  Newspaper,
} from "lucide-react";
import { getLibelleQualite } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { User as UserType } from "@/types/auth";
import { QualiteUtilisateur } from "@prisma/client";

interface SidebarProps {
  user: UserType;
}

interface NavigationItem {
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  qualites: QualiteUtilisateur[]; // Adapté à notre schéma
  badge?: number;
  children?: NavigationItem[];
}

export default function DirecteurSidebar({ user }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  // Navigation SPÉCIFIQUE BIBLIOTHÈQUE BCC - Cohérent avec le Cahier des Charges
  const navigationItems: NavigationItem[] = [
    // MODULE 1 - GESTION PATRIMONIALE
    {
      name: "Patrimoine",
      icon: BookMarked,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Ouvrages",
          href: "/directeur/ouvrages",
          icon: BookOpen,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Exemplaires",
          href: "/directeur/exemplaires",
          icon: Book,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Collections",
          href: "/directeur/collections",
          icon: FolderOpen,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Répertoires",
          href: "/directeur/repertoires",
          icon: Archive,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
      ],
    },

    // MODULE 3 - CIRCULATION ET PRÊT
    {
      name: "Circulation",
      icon: Inbox,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Prêts en cours",
          href: "/directeur/prets",
          icon: Calendar,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Réservations",
          href: "/directeur/reservations",
          icon: Clock,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Consultations sur place",
          href: "/directeur/consultations",
          icon: FileText,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Retards",
          href: "/directeur/retards",
          icon: AlertTriangle,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
          badge: 3, // À connecter avec les données réelles
        },
      ],
    },

    // MODULE 4 - GESTION BUDGÉTAIRE ET ACQUISITIONS
    {
      name: "Budget & Achats",
      icon: DollarSign,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Budget",
          href: "/directeur/budget",
          icon: DollarSign,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Commandes",
          href: "/directeur/commandes",
          icon: FileCheck,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
          badge: 2, // Commandes en attente de validation
        },
        {
          name: "Fournisseurs",
          href: "/directeur/fournisseurs",
          icon: Building,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Suggestions d'achat",
          href: "/directeur/suggestions",
          icon: Inbox,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
          badge: 5, // Suggestions en attente
        },
      ],
    },

    // MODULE 5 - PÉRIODIQUES
    {
      name: "Périodiques",
      icon: Newspaper,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Abonnements",
          href: "/directeur/abonnements",
          icon: Newspaper,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Numéros",
          href: "/directeur/numeros",
          icon: FileText,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
      ],
    },

    // MODULE 2 - GESTION DES USAGERS
    {
      name: "Personnel & Usagers",
      icon: Users,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Personnel BCC",
          href: "/directeur/personnel",
          icon: Users,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Usagers externes",
          href: "/directeur/usagers",
          icon: User,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Nouvel utilisateur",
          href: "/directeur/personnel/nouveau",
          icon: UserPlus,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Pénalités",
          href: "/directeur/penalites",
          icon: Receipt,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
      ],
    },

    // MODULE 5 - RAPPORTS ET STATISTIQUES (CDC Section 6)
    {
      name: "Rapports & Stats",
      icon: BarChart3,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Statistiques",
          href: "/directeur/statistiques",
          icon: TrendingUp,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Rapports",
          href: "/directeur/rapports",
          icon: FileText,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Indicateurs KPIs",
          href: "/directeur/indicateurs",
          icon: BarChart3,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
      ],
    },

    // ADMINISTRATION ET SÉCURITÉ
    {
      name: "Administration",
      icon: Shield,
      qualites: [QualiteUtilisateur.SUPER_ADMIN, QualiteUtilisateur.DIRECTEUR],
      children: [
        {
          name: "Audit & Logs",
          href: "/directeur/audit",
          icon: Shield,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
        {
          name: "Paramètres",
          href: "/directeur/parametres",
          icon: Settings,
          qualites: [
            QualiteUtilisateur.SUPER_ADMIN,
            QualiteUtilisateur.DIRECTEUR,
          ],
        },
      ],
    },
  ];

  // Filtrage selon la qualité de l'utilisateur
  const filteredNavigation = navigationItems.filter((item) =>
    item.qualites.includes(user.qualite)
  );

  const isActive = (href: string) => {
    if (!href) return false;
    if (href === "/directeur") {
      return pathname === "/directeur";
    }
    return pathname.startsWith(href);
  };

  const toggleMenu = (menuName: string) => {
    setExpandedMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((item) => item !== menuName)
        : [...prev, menuName]
    );
  };

  const isMenuExpanded = (menuName: string) => {
    return expandedMenus.includes(menuName);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/deconnexion", { method: "POST" });
      router.push("/auth/connexion");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    }
  };

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const Icon = item.icon;
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = isMenuExpanded(item.name);
    const isItemActive = item.href ? isActive(item.href) : false;
    const hasActiveChild = item.children?.some(
      (child) => child.href && isActive(child.href)
    );

    const itemContent = (
      <div
        className={cn(
          "flex items-center justify-between px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 group cursor-pointer border border-transparent",
          (isItemActive || hasActiveChild) && !hasChildren
            ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm"
            : "text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-200",
          level > 0 && "ml-3"
        )}
        onClick={() => {
          if (hasChildren) {
            toggleMenu(item.name);
          } else if (item.href) {
            router.push(item.href);
          }
        }}
      >
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <Icon
            className={cn(
              "shrink-0 transition-colors",
              isCollapsed ? "w-5 h-5" : "w-5 h-5",
              (isItemActive || hasActiveChild) && !hasChildren
                ? "text-blue-600"
                : "text-gray-400 group-hover:text-gray-600"
            )}
          />

          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{item.name}</span>

              {item.badge && (
                <span
                  className={cn(
                    "px-2 py-1 text-xs rounded-full font-semibold min-w-6 text-center",
                    isItemActive || hasActiveChild
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-600"
                  )}
                >
                  {item.badge > 99 ? "99+" : item.badge}
                </span>
              )}

              {hasChildren && (
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0",
                    isExpanded && "transform rotate-180"
                  )}
                />
              )}
            </>
          )}
        </div>
      </div>
    );

    return (
      <div key={item.name}>
        {item.href && !hasChildren ? (
          <Link href={item.href} className="block">
            {itemContent}
          </Link>
        ) : (
          itemContent
        )}

        {/* AFFICHAGE DES SOUS-MENUS - CORRECTION ICI */}
        {!isCollapsed && hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children
              ?.filter((child) => child.qualites.includes(user.qualite))
              .map((child) => renderNavigationItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // Fonction pour gérer le clic sur l'en-tête
  const handleHeaderClick = () => {
    router.push("/directeur");
  };

  return (
    <div
      className={cn(
        "flex flex-col bg-white border-r border-gray-100 transition-all duration-300 h-full shadow-sm",
        isCollapsed ? "w-20" : "w-80"
      )}
    >
      {/* En-tête Sidebar - Logo BCC - Maintenant cliquable */}
      <div
        className="flex items-center justify-between p-6 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
        onClick={handleHeaderClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleHeaderClick();
          }
        }}
        aria-label="Retour à l'accueil directeur"
      >
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-linear-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 hover:text-blue-700 transition-colors">
                SIGB BCC Kisangani
              </h1>
              <p className="text-sm text-gray-500 font-medium">
                Direction de la Bibliothèque
              </p>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="w-10 h-10 bg-linear-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg mx-auto hover:from-blue-700 hover:to-blue-900 transition-all duration-200">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation(); // Empêche le clic de se propager à l'en-tête
            setIsCollapsed(!isCollapsed);
          }}
          className="p-2 rounded-lg hover:bg-gray-50 transition-colors border border-gray-200"
          aria-label={isCollapsed ? "Élargir le menu" : "Réduire le menu"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-600" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation principale */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {filteredNavigation.map((item) => renderNavigationItem(item))}
      </nav>

      {/* Pied de sidebar - Profil utilisateur */}
      <div className="p-4 border-t border-gray-100 space-y-3">
        {!isCollapsed ? (
          <>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-linear-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center shadow-md">
                <span className="text-sm font-semibold text-white">
                  {user.prenom?.charAt(0).toUpperCase() ||
                    user.nom.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user.prenom ? `${user.prenom} ${user.nom}` : user.nom}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {getLibelleQualite(user.qualite)}
                </p>
                {user.departement && (
                  <p className="text-xs text-gray-400 truncate mt-0.5"></p>
                )}
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => router.push("/directeur/profil")}
                className="flex-1 flex items-center justify-center p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                title="Profil"
              >
                <User className="w-4 h-4" />
              </button>
              <button
                onClick={() => router.push("/directeur/parametres")}
                className="flex-1 flex items-center justify-center p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                title="Paramètres"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 flex items-center justify-center p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <div className="w-10 h-10 bg-linear-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center shadow-md">
              <span className="text-sm font-semibold text-white">
                {user.prenom?.charAt(0).toUpperCase() ||
                  user.nom.charAt(0).toUpperCase()}
              </span>
            </div>
            <button
              onClick={() => router.push("/directeur/profil")}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
              title="Profil"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              title="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
