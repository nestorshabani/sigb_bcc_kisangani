// src/app/auth/connexion/page.tsx

"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  User,
  Building2,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { QualiteUtilisateur } from "@prisma/client";

interface LoginCredentials {
  email: string;
  motDePasse: string;
}

function getDashboardPathByQualite(qualite: QualiteUtilisateur): string {
  const dashboardPaths: Record<QualiteUtilisateur, string> = {
    SUPER_ADMIN: "/directeur",
    DIRECTEUR: "/directeur",
    BIBLIOTHECAIRE: "/bibliothecaire",
    AGENT_BCC: "/agent-bcc",
    ETUDIANT: "/etudiant",
    ELEVE: "/eleve",
    EMPLOYEUR: "/employeur",
    EXTERNE: "/externe",
  };
  return dashboardPaths[qualite] || "/";
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");

  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: "",
    motDePasse: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastLoginAttempt, setLastLoginAttempt] = useState(0);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    const checkExistingAuth = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.user) {
            const dashboardPath = getDashboardPathByQualite(data.user.qualite);

            toast.success("Session active", {
              description: `Bienvenue ${data.user.nom} !`,
              duration: 1500,
              icon: <CheckCircle2 className="w-4 h-4" />,
            });

            setTimeout(() => {
              router.replace(dashboardPath);
            }, 1000);
            return;
          }
        }
      } catch {
        console.debug("Aucune session active détectée");
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkExistingAuth();
  }, [router]);

  useEffect(() => {
    if (errorParam === "auth-required") {
      toast.info("Authentification requise", {
        description: "Veuillez vous connecter pour accéder à cette ressource.",
        duration: 6000,
      });
    } else if (errorParam === "session-expired") {
      toast.warning("Session expirée", {
        description: "Votre session a expiré. Veuillez vous reconnecter.",
        duration: 5000,
      });
    }
  }, [errorParam]);

  useEffect(() => {
    const valid =
      credentials.email.trim().length > 0 &&
      credentials.motDePasse.length > 0 &&
      isValidEmail(credentials.email);
    setIsFormValid(valid);
  }, [credentials]);

  const canAttemptLogin = (): boolean => {
    const now = Date.now();
    const timeSinceLastAttempt = now - lastLoginAttempt;
    return timeSinceLastAttempt > 2000;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canAttemptLogin()) {
      toast.warning("Attendez avant de réessayer", {
        description: "Trop de tentatives rapides. Veuillez patienter.",
        duration: 3000,
      });
      return;
    }

    if (!isFormValid) {
      toast.error("Formulaire incomplet", {
        description: "Veuillez corriger les erreurs avant de continuer.",
      });
      return;
    }

    setIsLoading(true);
    setError("");
    setLastLoginAttempt(Date.now());

    try {
      const response = await fetch("/api/auth/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: credentials.email.trim().toLowerCase(),
          motDePasse: credentials.motDePasse,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // CORRECTION: utiliser data.user (pas data.utilisateur)
        const userName = `${data.user.nom} ${data.user.postNom || ""}`.trim();

        toast.success("Connexion réussie", {
          description: `Bienvenue à la BCC, ${userName} !`,
          duration: 3000,
          icon: <User className="w-4 h-4" />,
        });

        setTimeout(() => {
          const dashboardPath = getDashboardPathByQualite(data.user.qualite);
          router.push(dashboardPath);
        }, 1500);
      } else {
        const errorMessage = data.error || "Échec de l'authentification";
        setError(errorMessage);

        if (
          errorMessage.includes("bloqué") ||
          errorMessage.includes("verrouillé")
        ) {
          toast.error("Compte temporairement bloqué", {
            description: errorMessage,
            duration: 8000,
          });
        } else if (errorMessage.includes("désactivé")) {
          toast.warning("Compte désactivé", {
            description: "Contactez l'administrateur système.",
            duration: 6000,
          });
        } else if (errorMessage.includes("vérifié")) {
          toast.warning("Compte non vérifié", {
            description: errorMessage,
            duration: 6000,
          });
        } else {
          toast.error("Échec de connexion", {
            description: errorMessage,
            duration: 5000,
          });
        }
      }
    } catch {
      const errorMessage =
        "Erreur de connexion. Vérifiez votre accès internet.";
      setError(errorMessage);
      toast.error("Problème réseau", {
        description: errorMessage,
        duration: 6000,
        icon: <AlertCircle className="w-4 h-4" />,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-lg font-semibold text-gray-700">
              Vérification de sécurité
            </p>
            <p className="text-sm text-gray-500 max-w-xs">
              Vérification de votre session en cours...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-linear-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="hidden lg:flex lg:w-1/2 bg-linear-to-br from-blue-900 via-blue-800 to-indigo-900 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center text-white space-y-8 z-10">
            <div className="relative group">
              <div className="w-40 h-40 rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl flex items-center justify-center p-6 transform group-hover:scale-105 transition-all duration-500">
                <div className="w-32 h-32 bg-white rounded-2xl flex items-center justify-center">
                  <Building2 className="w-17 h-17 text-blue-900" />
                </div>
              </div>
              <div className="absolute -inset-4 bg-blue-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500 -z-10"></div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="text-5xl font-bold tracking-tight bg-linear-to-r from-white to-blue-100 bg-clip-text text-transparent">
                  BCC Kisangani
                </h1>
                <p className="text-2xl text-blue-100 opacity-90 font-light">
                  Banque Centrale du Congo
                </p>
                <p className="text-xl text-blue-200 opacity-80 max-w-md mx-auto leading-relaxed font-medium">
                  Système Intégré de Gestion de Bibliothèque
                </p>
              </div>
            </div>

            <div className="pt-8 border-t border-blue-500/30">
              <div className="grid grid-cols-1 gap-4 text-sm">
                <div className="flex items-center justify-center space-x-3 text-blue-200 bg-blue-800/40 py-3 px-6 rounded-2xl backdrop-blur-sm border border-blue-500/30">
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">
                    Environnement Sécurisé BCC
                  </span>
                </div>
                <div className="flex items-center justify-center space-x-3 text-blue-200 bg-blue-800/40 py-3 px-6 rounded-2xl backdrop-blur-sm border border-blue-500/30">
                  <Lock className="w-5 h-5" />
                  <span className="font-medium">Chiffrement AES-256</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 bg-linear-to-t from-black/10 to-transparent"></div>
        <div className="absolute top-10 left-10 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-delayed"></div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden text-center mb-8 space-y-6">
            <div className="relative mx-auto w-24 h-24">
              <div className="w-full h-full rounded-2xl bg-white/80 backdrop-blur-sm border border-blue-200 shadow-lg flex items-center justify-center p-3 transform hover:scale-105 transition-transform">
                <Building2 className="w-16 h-16 text-blue-600" />
              </div>
            </div>
            <div className="space-y-3">
              <Building2 className="w-10 h-10 mx-auto text-blue-600" />
              <h2 className="text-3xl font-bold text-gray-900">
                BCC Kisangani
              </h2>
              <p className="text-gray-600 text-base">
                Banque Centrale du Congo
              </p>
              <p className="text-sm text-gray-500 font-medium">
                Système de Gestion de Bibliothèque
              </p>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl border border-gray-200/60 p-8 transform hover:shadow-3xl transition-all duration-500">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="p-3 bg-blue-100 rounded-xl shadow-inner">
                  <Lock className="w-7 h-7 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Connexion Sécurisée
                </h2>
              </div>
              <p className="text-gray-600 text-sm font-medium">
                Accédez au portail documentaire de la BCC
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit} noValidate>
              <div className="space-y-5">
                <div className="relative group">
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-gray-700 mb-3"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors duration-300" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={credentials.email}
                      onChange={handleChange}
                      className="block w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-3 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 placeholder-gray-400 bg-white/70 backdrop-blur-sm text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                      placeholder="votre.email@bcc.cd"
                      disabled={isLoading}
                      autoFocus
                    />
                    {credentials.email && !isValidEmail(credentials.email) && (
                      <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500 w-5 h-5" />
                    )}
                  </div>
                  {credentials.email && !isValidEmail(credentials.email) && (
                    <p className="mt-2 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>Format d&apos;email invalide</span>
                    </p>
                  )}
                </div>

                <div className="relative group">
                  <div className="flex items-center justify-between mb-3">
                    <label
                      htmlFor="motDePasse"
                      className="block text-sm font-semibold text-gray-700"
                    >
                      Mot de Passe
                    </label>
                    <a
                      href="/mot-de-passe-oublie"
                      className="text-xs text-blue-600 hover:text-blue-500 transition-colors font-medium hover:underline"
                    >
                      Mot de passe oublié ?
                    </a>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors duration-300" />
                    <input
                      id="motDePasse"
                      name="motDePasse"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={credentials.motDePasse}
                      onChange={handleChange}
                      className="block w-full pl-12 pr-12 py-4 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-3 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 placeholder-gray-400 bg-white/70 backdrop-blur-sm text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                      placeholder="Votre mot de passe"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50"
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50/80 backdrop-blur-sm p-4 border border-red-200 transform animate-in fade-in duration-300">
                  <div className="flex items-center space-x-3 text-red-800">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm">
                        Erreur d&apos;authentification
                      </p>
                      <p className="text-sm opacity-90 mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !isFormValid}
                className="group relative w-full flex justify-center items-center py-4 px-6 border border-transparent rounded-xl shadow-lg text-white bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold text-base transform hover:scale-[1.02] active:scale-[0.98] disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-3">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Connexion en cours...</span>
                  </div>
                ) : (
                  <>
                    <Lock className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                    <span>Se Connecter</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 p-4 bg-blue-50/80 backdrop-blur-sm rounded-xl border border-blue-200 transform hover:scale-[1.01] transition-transform duration-300">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold">Environnement Sécurisé BCC</p>
                  <p className="mt-1 opacity-90 leading-relaxed">
                    Conformité aux standards de sécurité bancaire de la Banque
                    Centrale du Congo. Toutes les communications sont chiffrées.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500 font-medium">
              © {new Date().getFullYear()} Banque Centrale du Congo
              <br />
              <span className="opacity-70">
                Direction Provinciale de Kisangani • RDC
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
