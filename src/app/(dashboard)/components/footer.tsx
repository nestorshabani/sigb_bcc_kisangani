"use client";

import { Wifi, Clock } from "lucide-react";
import { useState, useEffect } from "react";

export default function DashboardFooter() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
    setCurrentTime(new Date());

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      clearInterval(timer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (!isMounted) {
    return (
      <footer className="bg-white border-t border-gray-200 px-6 py-3">
        <div className="flex items-center justify-center space-x-4">
          <div className="text-sm text-gray-500">Chargement...</div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-white border-t border-gray-200 px-6 py-3">
      <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0">
        {/* Connexion et heure */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <Wifi
              className={`w-4 h-4 ${
                isOnline ? "text-green-500" : "text-red-500"
              }`}
            />
            <span
              className={`font-medium ${
                isOnline ? "text-green-600" : "text-red-600"
              }`}
            >
              {isOnline ? "Connecté" : "Hors ligne"}
            </span>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="w-4 h-4 text-gray-500" />
            <span suppressHydrationWarning>
              {currentTime ? formatTime(currentTime) : "--:--"}
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline" suppressHydrationWarning>
              {currentTime ? formatDate(currentTime) : "Chargement..."}
            </span>
          </div>
        </div>

        {/* Texte système */}
        <div className="text-xs text-gray-400 text-center md:text-right">
          Système Intégré de Gestion de Bibliothèque • Conforme aux standards
          Unimarc et Dublin Core • Développement
        </div>
      </div>
    </footer>
  );
}
