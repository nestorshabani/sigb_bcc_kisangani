// src/providers/auth-provider.tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { QualiteUtilisateur } from "@prisma/client";

interface Utilisateur {
  id: string;
  email: string;
  nom: string;
  postNom: string;
  prenom?: string | null;
  qualite: QualiteUtilisateur;
  departement?: string | null;
  matricule?: string | null;
  estActif: boolean;
  estVerifie: boolean;
  dureeMaxEmprunt: number;
  quotaEmprunts: number;
  dateInscription: Date;
  dateDerniereConnexion?: Date | null;
}

interface AuthContextType {
  utilisateur: Utilisateur | null;
  isLoading: boolean;
  connexion: (email: string, motDePasse: string) => Promise<void>;
  deconnexion: () => Promise<void>;
  verifierAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const verifierAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          setUtilisateur(data.user);
        } else {
          setUtilisateur(null);
        }
      } else {
        setUtilisateur(null);
      }
    } catch {
      setUtilisateur(null);
    } finally {
      setIsLoading(false);
    }
  };

  const connexion = async (email: string, motDePasse: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, motDePasse }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur de connexion");
      }

      if (data.success && data.user) {
        setUtilisateur(data.user);
        router.push(getDashboardRoute(data.user.qualite));
      } else {
        throw new Error(data.error || "Erreur de connexion");
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deconnexion = async () => {
    try {
      await fetch("/api/auth/deconnexion", { method: "POST" });
      setUtilisateur(null);
      router.push("/auth/connexion");
    } catch (error) {
      console.error("Erreur déconnexion:", error);
    }
  };

  const getDashboardRoute = (qualite: QualiteUtilisateur) => {
    const routes: Record<QualiteUtilisateur, string> = {
      DIRECTEUR: "/directeur",
      BIBLIOTHECAIRE: "/bibliothecaire",
      AGENT_BCC: "/agent-bcc",
      ETUDIANT: "/etudiant",
      ELEVE: "/eleve",
      EMPLOYEUR: "/employeur",
      EXTERNE: "/externe",
      SUPER_ADMIN: "/directeur", // Fallback si jamais présent
    };
    return routes[qualite] || "/auth/connexion";
  };

  useEffect(() => {
    verifierAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        utilisateur,
        isLoading,
        connexion,
        deconnexion,
        verifierAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  }
  return context;
}
