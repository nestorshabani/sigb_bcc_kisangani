// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { QualiteUtilisateur } from "@prisma/client";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {}
): string {
  const defaultOptions: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  };
  return new Date(date).toLocaleDateString("fr-FR", defaultOptions);
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString("fr-FR", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const target = new Date(date);
  const diffInMs = now.getTime() - target.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  if (diffInMinutes < 1) return "À l'instant";
  if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
  if (diffInHours < 24) return `Il y a ${diffInHours} h`;
  if (diffInDays === 1) return "Hier";
  if (diffInDays < 7) return `Il y a ${diffInDays} j`;
  if (diffInDays < 30) return `Il y a ${Math.floor(diffInDays / 7)} sem`;
  return formatDate(date);
}

export function stringToColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = hash % 360;
  return `hsl(${hue}, 70%, 45%)`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
}

export function generateSecureToken(length: number = 32): string {
  const charset =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  const randomValues = new Uint8Array(length);
  crypto.getRandomValues(randomValues);
  for (let i = 0; i < length; i++) {
    token += charset[randomValues[i] % charset.length];
  }
  return token;
}

export function formatUserQualite(qualite: QualiteUtilisateur): string {
  const qualiteLabels: Record<QualiteUtilisateur, string> = {
    SUPER_ADMIN: "Super Administrateur",
    DIRECTEUR: "Directeur de la Bibliothèque",
    BIBLIOTHECAIRE: "Bibliothécaire",
    AGENT_BCC: "Agent BCC",
    ETUDIANT: "Étudiant",
    ELEVE: "Élève",
    EMPLOYEUR: "Employeur",
    EXTERNE: "Usager Externe",
  };
  return qualiteLabels[qualite] || qualite.replace(/_/g, " ");
}

export function formatEmpruntStatut(statut: string): {
  label: string;
  color: string;
} {
  const statuts: Record<string, { label: string; color: string }> = {
    EN_COURS: { label: "En cours", color: "bg-blue-100 text-blue-800" },
    RETOURNE: { label: "Retourné", color: "bg-green-100 text-green-800" },
    EN_RETARD: { label: "En retard", color: "bg-yellow-100 text-yellow-800" },
    PERDU: { label: "Perdu", color: "bg-red-100 text-red-800" },
    ANNULE: { label: "Annulé", color: "bg-gray-100 text-gray-800" },
  };
  return (
    statuts[statut] || { label: statut, color: "bg-gray-100 text-gray-800" }
  );
}

export function formatExemplaireEtat(etat: string): {
  label: string;
  color: string;
} {
  const etats: Record<string, { label: string; color: string }> = {
    DISPONIBLE: { label: "Disponible", color: "bg-green-100 text-green-800" },
    EMPRUNTE: { label: "Emprunté", color: "bg-blue-100 text-blue-800" },
    EN_RETARD: { label: "En retard", color: "bg-yellow-100 text-yellow-800" },
    PERDU: { label: "Perdu", color: "bg-red-100 text-red-800" },
    EN_RESTAURATION: {
      label: "En restauration",
      color: "bg-orange-100 text-orange-800",
    },
    HORS_PRET: { label: "Hors prêt", color: "bg-gray-100 text-gray-800" },
    RETIRE: { label: "Retiré", color: "bg-gray-100 text-gray-800" },
  };
  return etats[etat] || { label: etat, color: "bg-gray-100 text-gray-800" };
}

export function getInitials(nom: string, prenom?: string | null): string {
  if (prenom) return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  return nom.substring(0, 2).toUpperCase();
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("243")) return `+${cleaned}`;
  if (cleaned.length === 9) return `+243 ${cleaned}`;
  return phone;
}

export function isImageFile(filename: string): boolean {
  const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"];
  return imageExtensions.some((ext) => filename.toLowerCase().endsWith(ext));
}

export function formatFileSize(bytes: number): string {
  const sizes = ["Bytes", "KB", "MB", "GB"];
  if (bytes === 0) return "0 Bytes";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function generateReadableId(prefix: string = "BCC"): string {
  const now = new Date();
  const year = now.getFullYear();
  const timestamp = now.getTime().toString(36);
  const random = Math.random().toString(36).substring(2, 6);
  return `${prefix}-${year}-${timestamp}-${random}`.toUpperCase();
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

export function isLastWeek(date: Date): boolean {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  return date >= oneWeekAgo;
}

export function getProgressColor(progress: number): string {
  if (progress < 30) return "bg-red-500";
  if (progress < 70) return "bg-yellow-500";
  return "bg-green-500";
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h${mins.toString().padStart(2, "0")}`;
}

export function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  )
    age--;
  return age;
}

export function generateRandomColor(): string {
  const colors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-teal-500",
    "bg-orange-500",
    "bg-cyan-500",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  }
}

export function getQuotaEmprunts(qualite: QualiteUtilisateur): number {
  const quotas: Record<QualiteUtilisateur, number> = {
    SUPER_ADMIN: 10,
    DIRECTEUR: 10,
    BIBLIOTHECAIRE: 10,
    AGENT_BCC: 8,
    ETUDIANT: 5,
    ELEVE: 3,
    EMPLOYEUR: 5,
    EXTERNE: 2,
  };
  return quotas[qualite] || 0;
}

export function getDureeMaxEmprunt(qualite: QualiteUtilisateur): number {
  const durees: Record<QualiteUtilisateur, number> = {
    SUPER_ADMIN: 30,
    DIRECTEUR: 30,
    BIBLIOTHECAIRE: 21,
    AGENT_BCC: 21,
    ETUDIANT: 14,
    ELEVE: 7,
    EMPLOYEUR: 14,
    EXTERNE: 7,
  };
  return durees[qualite] || 14;
}

export function formatIsbn(isbn: string): string {
  const cleaned = isbn.replace(/[-\s]/g, "");
  if (cleaned.length === 13)
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 4)}-${cleaned.slice(
      4,
      7
    )}-${cleaned.slice(7, 12)}-${cleaned.slice(12)}`;
  if (cleaned.length === 10)
    return `${cleaned.slice(0, 1)}-${cleaned.slice(1, 4)}-${cleaned.slice(
      4,
      9
    )}-${cleaned.slice(9)}`;
  return isbn;
}
