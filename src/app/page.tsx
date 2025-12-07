//src/app/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Building2, Loader } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(
    "Initialisation du système..."
  );

  useEffect(() => {
    const loadingSteps = [
      { progress: 10, message: "Initialisation du système..." },
      { progress: 20, message: "Vérification de sécurité..." },
      { progress: 35, message: "Chargement des modules..." },
      { progress: 50, message: "Connexion à la base de données..." },
      { progress: 65, message: "Configuration de l'environnement..." },
      { progress: 80, message: "Préparation de l'interface..." },
      { progress: 90, message: "Finalisation..." },
      { progress: 100, message: "Prêt !" },
    ];

    let currentIndex = 0;

    const progressTimer = setInterval(() => {
      if (currentIndex < loadingSteps.length) {
        const step = loadingSteps[currentIndex];
        setProgress(step.progress);
        setCurrentStep(step.message);
        currentIndex++;
      } else {
        clearInterval(progressTimer);
      }
    }, 400);

    const redirectTimer = setTimeout(() => {
      router.push("/auth/connexion");
    }, loadingSteps.length * 400 + 1000);
    return () => {
      clearInterval(progressTimer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  // COULEURS DU DRAPEAU DE LA RDC : Bleu - Jaune - Rouge
  const progressGradient =
    "linear-gradient(90deg, #007FFF 0%, #007FFF 33%, #F7D618 33%, #F7D618 66%, #CE1021 66%, #CE1021 100%)";

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="text-center space-y-8 w-full max-w-md mx-4">
        {/* Logo et identité visuelle */}
        <div className="relative group">
          <div className="w-32 h-32 rounded-3xl bg-white/90 backdrop-blur-sm border border-blue-200 shadow-2xl flex items-center justify-center p-4 transform group-hover:scale-105 transition-all duration-500 mx-auto">
            <Image
              src="/images/logo_bcc.png"
              alt="Logo Banque Centrale du Congo"
              width={80}
              height={80}
              className="object-contain drop-shadow-md"
              priority
            />
          </div>
          {/* Effet de halo */}
          <div className="absolute -inset-4 bg-blue-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500 -z-10"></div>
        </div>

        {/* Texte institutionnel */}
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <Building2 className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
              BCC Kisangani
            </h1>
          </div>
        </div>

        {/* Indicateur de progression avancé */}
        <div className="space-y-4 bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/60 shadow-lg">
          <div className="space-y-3">
            {/* Barre de progression - ÉPAISSEUR RÉDUITE */}
            <div className="w-full bg-gray-200/80 rounded-full h-2 overflow-hidden shadow-inner">
              <div
                className="h-2 rounded-full transition-all duration-500 ease-out shadow-lg"
                style={{
                  width: `${progress}%`,
                  background: progressGradient,
                  boxShadow: "0 1px 2px rgba(0, 127, 255, 0.3)",
                }}
              />
            </div>

            {/* Informations de progression - TEXTE SIMPLIFIÉ */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 font-medium flex items-center space-x-2">
                <Loader className="w-4 h-4 animate-spin" />
                <span>{currentStep}</span>
              </span>
              <span className="text-blue-600 font-bold tabular-nums">
                {progress}%
              </span>
            </div>
          </div>
        </div>

        {/* Message de statut - SIMPLIFIÉ */}
        <div className="text-center">
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">
            Système de Gestion de la Bibliothèque de la BCC •{" "}
            {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
