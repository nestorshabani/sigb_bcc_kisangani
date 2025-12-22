// src/app/(dashboard)/directeur/components/ModalCreationAgent.tsx
"use client";

import React, { useState } from "react";
import {
  X,
  UserPlus,
  Mail,
  Phone,
  User,
  Key,
  Building,
  Badge,
  Shield,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  GraduationCap,
  Briefcase,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QualiteUtilisateur } from "@prisma/client";
import { toast } from "sonner";

type ModalCreationAgentProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
  description?: string;
  variant?: "default" | "minimal" | "fullscreen";
};

type AgentFormData = {
  // Informations personnelles
  prenom: string;
  nom: string;
  postNom: string;
  email: string;
  telephone: string;
  sexe: "MASCULIN" | "FEMININ";
  dateNaissance: string;
  adresse: string;

  // Informations professionnelles
  qualite: QualiteUtilisateur;
  departement: string;
  matricule: string;

  // Sécurité
  motDePasse: string;
  confirmerMotDePasse: string;
  genererMotDePasse: boolean;

  // Permissions additionnelles
  estVerifie: boolean;
  quotaEmprunts: number;
  dureeMaxEmprunt: number;

  // Métadonnées
  notes: string;
  centresInteret: string[];
};

const QUALITES_UTILISATEUR = [
  {
    value: QualiteUtilisateur.BIBLIOTHECAIRE,
    label: "Bibliothécaire",
    icon: BookOpen,
    color: "text-blue-600 bg-blue-50",
  },
  {
    value: QualiteUtilisateur.AGENT_BCC,
    label: "Agent BCC",
    icon: Briefcase,
    color: "text-purple-600 bg-purple-50",
  },
  {
    value: QualiteUtilisateur.ETUDIANT,
    label: "Étudiant",
    icon: GraduationCap,
    color: "text-green-600 bg-green-50",
  },
  {
    value: QualiteUtilisateur.ELEVE,
    label: "Élève",
    icon: GraduationCap,
    color: "text-amber-600 bg-amber-50",
  },
  {
    value: QualiteUtilisateur.EMPLOYEUR,
    label: "Employeur",
    icon: Briefcase,
    color: "text-indigo-600 bg-indigo-50",
  },
  {
    value: QualiteUtilisateur.EXTERNE,
    label: "Usager externe",
    icon: User,
    color: "text-gray-600 bg-gray-50",
  },
];

const DEPARTEMENTS_BCC = [
  "Direction Générale",
  "Service Bibliothèque",
  "Ressources Humaines",
  "Finances et Comptabilité",
  "Technologies de l'Information",
  "Communication",
  "Juridique",
  "Sécurité",
  "Logistique",
  "Maintenance",
];

export default function ModalCreationAgent({
  isOpen,
  onClose,
  onSuccess,
  title = "Créer un nouvel agent",
  description = "Ajoutez un nouveau membre du personnel ou usager au système",
  variant = "default",
}: ModalCreationAgentProps) {
  const [formData, setFormData] = useState<AgentFormData>({
    prenom: "",
    nom: "",
    postNom: "",
    email: "",
    telephone: "",
    sexe: "MASCULIN",
    dateNaissance: "",
    adresse: "",
    qualite: QualiteUtilisateur.AGENT_BCC,
    departement: "",
    matricule: "",
    motDePasse: "",
    confirmerMotDePasse: "",
    genererMotDePasse: true,
    estVerifie: true,
    quotaEmprunts: 5,
    dureeMaxEmprunt: 14,
    notes: "",
    centresInteret: [],
  });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [generatedPassword, setGeneratedPassword] = useState("");

  // États pour la génération de matricule
  const [autoGenerateMatricule, setAutoGenerateMatricule] = useState(true);
  const [matriculePreview, setMatriculePreview] = useState("");

  // Calculer l'âge à partir de la date de naissance
  const calculateAge = (dateString: string): number => {
    if (!dateString) return 0;
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  // Générer un mot de passe sécurisé
  const generateSecurePassword = () => {
    const length = 12;
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setGeneratedPassword(password);
    setFormData((prev) => ({
      ...prev,
      motDePasse: password,
      confirmerMotDePasse: password,
    }));
    setShowPassword(true);
    setShowConfirmPassword(true);
  };

  // Vérifier la force du mot de passe
  const checkPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  // Générer un matricule automatique
  const generateMatricule = () => {
    const prefix = formData.departement
      ? formData.departement.substring(0, 3).toUpperCase()
      : "BCC";
    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    const matricule = `${prefix}-${year}-${random}`;
    setMatriculePreview(matricule);
    setFormData((prev) => ({ ...prev, matricule }));
  };

  // Gérer le changement des champs
  const handleInputChange = (
    field: keyof AgentFormData,
    value: AgentFormData[keyof AgentFormData]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "motDePasse") {
      checkPasswordStrength(value as string);
    }

    if (field === "departement" && autoGenerateMatricule) {
      generateMatricule();
    }
  };

  // Valider le formulaire
  const validateForm = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // Étape 1 : Informations personnelles
    if (step === 1) {
      if (!formData.prenom.trim()) errors.push("Le prénom est requis");
      if (!formData.nom.trim()) errors.push("Le nom est requis");
      if (!formData.postNom.trim()) errors.push("Le post-nom est requis");
      if (!formData.email.trim()) errors.push("L'email est requis");
      if (!formData.email.includes("@")) errors.push("Format d'email invalide");
      if (!formData.telephone.trim()) errors.push("Le téléphone est requis");
      if (formData.dateNaissance && calculateAge(formData.dateNaissance) < 16) {
        errors.push("L'âge minimum est de 16 ans");
      }
    }

    // Étape 2 : Informations professionnelles
    if (step === 2) {
      if (!formData.qualite) errors.push("La qualité est requise");
      if (!formData.departement.trim())
        errors.push("Le département est requis");
      if (!formData.matricule.trim()) errors.push("Le matricule est requis");
    }

    // Étape 3 : Sécurité
    if (step === 3) {
      if (!formData.genererMotDePasse) {
        if (!formData.motDePasse.trim())
          errors.push("Le mot de passe est requis");
        if (passwordStrength < 3) errors.push("Mot de passe trop faible");
        if (formData.motDePasse !== formData.confirmerMotDePasse) {
          errors.push("Les mots de passe ne correspondent pas");
        }
      }
    }

    return { valid: errors.length === 0, errors };
  };

  // Soumettre le formulaire
  const handleSubmit = async () => {
    if (step < 3) {
      const { valid, errors } = validateForm();
      if (!valid) {
        errors.forEach((error) => toast.error(error));
        return;
      }
      setStep((prev) => (prev + 1) as 1 | 2 | 3);
      return;
    }

    // Validation finale
    const { valid, errors } = validateForm();
    if (!valid) {
      errors.forEach((error) => toast.error(error));
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulation d'appel API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Préparation des données pour l'API
      const agentData = {
        ...formData,
        dateNaissance: formData.dateNaissance || null,
        adresse: formData.adresse || null,
        notes: formData.notes || null,
        centresInteret: formData.centresInteret,
        estActif: true,
        estVerifie: formData.estVerifie,
      };

      console.log("Données agent à créer:", agentData);

      toast.success(
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Agent créé avec succès</p>
            <p className="text-sm text-gray-600">
              {formData.prenom} {formData.nom} a été ajouté au système.
              {!formData.genererMotDePasse && (
                <span className="block mt-1">
                  Un email de confirmation a été envoyé à {formData.email}
                </span>
              )}
            </p>
          </div>
        </div>,
        { duration: 5000 }
      );

      // Réinitialisation
      setFormData({
        prenom: "",
        nom: "",
        postNom: "",
        email: "",
        telephone: "",
        sexe: "MASCULIN",
        dateNaissance: "",
        adresse: "",
        qualite: QualiteUtilisateur.AGENT_BCC,
        departement: "",
        matricule: "",
        motDePasse: "",
        confirmerMotDePasse: "",
        genererMotDePasse: true,
        estVerifie: true,
        quotaEmprunts: 5,
        dureeMaxEmprunt: 14,
        notes: "",
        centresInteret: [],
      });
      setStep(1);
      onSuccess?.();
      onClose();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error(
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Erreur lors de la création</p>
            <p className="text-sm text-gray-600">
              Une erreur est survenue. Veuillez réessayer.
            </p>
          </div>
        </div>
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Si le modal n'est pas ouvert
  if (!isOpen) return null;

  // Indicateur de force du mot de passe
  const PasswordStrengthIndicator = () => {
    const strengthLabels = [
      "Très faible",
      "Faible",
      "Moyen",
      "Fort",
      "Très fort",
    ];
    const strengthColors = [
      "bg-red-500",
      "bg-orange-500",
      "bg-yellow-500",
      "bg-green-500",
      "bg-emerald-600",
    ];

    return (
      <div className="space-y-2">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-all duration-300",
                level <= passwordStrength
                  ? strengthColors[passwordStrength - 1]
                  : "bg-gray-200"
              )}
            />
          ))}
        </div>
        <div className="text-xs text-gray-600 flex justify-between">
          <span>
            Force du mot de passe:{" "}
            {strengthLabels[passwordStrength - 1] || "Non défini"}
          </span>
          <span
            className={cn(
              "font-medium",
              passwordStrength >= 4
                ? "text-green-600"
                : passwordStrength >= 3
                ? "text-yellow-600"
                : passwordStrength >= 2
                ? "text-orange-600"
                : "text-red-600"
            )}
          >
            {passwordStrength}/5
          </span>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-all duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center p-4",
          variant === "fullscreen" && "p-0"
        )}
      >
        <div
          className={cn(
            "bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden",
            "transform transition-all duration-300",
            isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0",
            variant === "fullscreen" &&
              "max-w-none max-h-none h-full rounded-none"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* En-tête */}
          <div className="sticky top-0 z-10 bg-linear-to-r from-blue-600 to-indigo-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{title}</h2>
                  <p className="text-blue-100 text-sm">{description}</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Indicateur de progression */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium">Étape {step} sur 3</div>
                <div className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  {step === 1 && "Informations personnelles"}
                  {step === 2 && "Informations professionnelles"}
                  {step === 3 && "Sécurité et accès"}
                </div>
              </div>
              <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-white h-full rounded-full transition-all duration-500"
                  style={{ width: `${(step / 3) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Contenu */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="space-y-8">
              {/* Étape 1 : Informations personnelles */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-3">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <User className="w-5 h-5 text-blue-600" />
                        Informations personnelles
                      </h3>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Prénom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.prenom}
                        onChange={(e) =>
                          handleInputChange("prenom", e.target.value)
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="Jean"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.nom}
                        onChange={(e) =>
                          handleInputChange("nom", e.target.value)
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="Mbala"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Post-nom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.postNom}
                        onChange={(e) =>
                          handleInputChange("postNom", e.target.value)
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="Marie"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            handleInputChange("email", e.target.value)
                          }
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          placeholder="jean.mbala@bcc.cd"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Téléphone <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="tel"
                          value={formData.telephone}
                          onChange={(e) =>
                            handleInputChange("telephone", e.target.value)
                          }
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          placeholder="+243 81 234 5678"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sexe
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleInputChange("sexe", "MASCULIN")}
                          className={cn(
                            "flex-1 px-4 py-2.5 rounded-xl border transition-all",
                            formData.sexe === "MASCULIN"
                              ? "bg-blue-50 border-blue-500 text-blue-700"
                              : "border-gray-300 text-gray-700 hover:border-gray-400"
                          )}
                        >
                          Masculin
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInputChange("sexe", "FEMININ")}
                          className={cn(
                            "flex-1 px-4 py-2.5 rounded-xl border transition-all",
                            formData.sexe === "FEMININ"
                              ? "bg-pink-50 border-pink-500 text-pink-700"
                              : "border-gray-300 text-gray-700 hover:border-gray-400"
                          )}
                        >
                          Féminin
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date de naissance
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="date"
                          value={formData.dateNaissance}
                          onChange={(e) =>
                            handleInputChange("dateNaissance", e.target.value)
                          }
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          max={new Date().toISOString().split("T")[0]}
                        />
                      </div>
                      {formData.dateNaissance && (
                        <div className="text-xs text-gray-500 mt-1">
                          Âge: {calculateAge(formData.dateNaissance)} ans
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Adresse
                      </label>
                      <textarea
                        value={formData.adresse}
                        onChange={(e) =>
                          handleInputChange("adresse", e.target.value)
                        }
                        rows={2}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="Avenue de la Paix, Kisangani"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Étape 2 : Informations professionnelles */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Building className="w-5 h-5 text-blue-600" />
                        Rôle et département
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Qualité <span className="text-red-500">*</span>
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {QUALITES_UTILISATEUR.map((qualite) => {
                              const Icon = qualite.icon;
                              return (
                                <button
                                  key={qualite.value}
                                  type="button"
                                  onClick={() =>
                                    handleInputChange("qualite", qualite.value)
                                  }
                                  className={cn(
                                    "p-3 rounded-xl border transition-all text-left",
                                    formData.qualite === qualite.value
                                      ? `${
                                          qualite.color.split(" ")[1]
                                        } border-current`
                                      : "border-gray-300 hover:border-gray-400"
                                  )}
                                >
                                  <div className="flex items-center gap-2">
                                    <Icon className="w-4 h-4" />
                                    <span className="text-sm font-medium">
                                      {qualite.label}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Département <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={formData.departement}
                            onChange={(e) =>
                              handleInputChange("departement", e.target.value)
                            }
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          >
                            <option value="">
                              Sélectionnez un département
                            </option>
                            {DEPARTEMENTS_BCC.map((dept) => (
                              <option key={dept} value={dept}>
                                {dept}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Badge className="w-5 h-5 text-blue-600" />
                        Identification
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Matricule <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id="autoGenerateMatricule"
                                checked={autoGenerateMatricule}
                                onChange={(e) => {
                                  setAutoGenerateMatricule(e.target.checked);
                                  if (e.target.checked) {
                                    generateMatricule();
                                  }
                                }}
                                className="w-4 h-4 text-blue-600 rounded"
                              />
                              <label
                                htmlFor="autoGenerateMatricule"
                                className="text-xs text-gray-600"
                              >
                                Générer automatiquement
                              </label>
                            </div>
                          </div>
                          <div className="relative">
                            <Badge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="text"
                              value={formData.matricule}
                              onChange={(e) =>
                                handleInputChange("matricule", e.target.value)
                              }
                              disabled={autoGenerateMatricule}
                              className={cn(
                                "w-full pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all",
                                autoGenerateMatricule
                                  ? "bg-gray-100 border-gray-300 text-gray-500"
                                  : "border-gray-300 text-gray-900"
                              )}
                              placeholder="BCC-2024-1234"
                            />
                          </div>
                          {autoGenerateMatricule && matriculePreview && (
                            <div className="text-xs text-green-600 mt-1">
                              Matricule généré: {matriculePreview}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Quota emprunts
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="20"
                              value={formData.quotaEmprunts}
                              onChange={(e) =>
                                handleInputChange(
                                  "quotaEmprunts",
                                  parseInt(e.target.value)
                                )
                              }
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                            <div className="text-xs text-gray-500 mt-1">
                              Nombre maximum d&apos;emprunts simultanés
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Durée max emprunt (jours)
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="30"
                              value={formData.dureeMaxEmprunt}
                              onChange={(e) =>
                                handleInputChange(
                                  "dureeMaxEmprunt",
                                  parseInt(e.target.value)
                                )
                              }
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                            <div className="text-xs text-gray-500 mt-1">
                              Durée maximale par emprunt
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl">
                          <Shield className="w-5 h-5 text-blue-600" />
                          <div className="text-sm text-blue-800">
                            <span className="font-medium">Compte vérifié</span>{" "}
                            - L&lsquo;utilisateur pourra accéder immédiatement
                            au système
                          </div>
                          <input
                            type="checkbox"
                            checked={formData.estVerifie}
                            onChange={(e) =>
                              handleInputChange("estVerifie", e.target.checked)
                            }
                            className="ml-auto w-4 h-4 text-blue-600 rounded"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes additionnelles
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) =>
                        handleInputChange("notes", e.target.value)
                      }
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="Informations complémentaires sur l'agent..."
                    />
                  </div>
                </div>
              )}

              {/* Étape 3 : Sécurité et accès */}
              {step === 3 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-blue-600" />
                    Sécurité du compte
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Mot de passe
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="genererMotDePasse"
                            checked={formData.genererMotDePasse}
                            onChange={(e) => {
                              handleInputChange(
                                "genererMotDePasse",
                                e.target.checked
                              );
                              if (e.target.checked) {
                                generateSecurePassword();
                              }
                            }}
                            className="w-4 h-4 text-blue-600 rounded"
                          />
                          <label
                            htmlFor="genererMotDePasse"
                            className="text-sm text-gray-600"
                          >
                            Générer automatiquement
                          </label>
                        </div>
                      </div>

                      {!formData.genererMotDePasse && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Mot de passe{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type={showPassword ? "text" : "password"}
                                value={formData.motDePasse}
                                onChange={(e) =>
                                  handleInputChange(
                                    "motDePasse",
                                    e.target.value
                                  )
                                }
                                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                placeholder="Créez un mot de passe sécurisé"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              >
                                {showPassword ? (
                                  <EyeOff className="w-5 h-5" />
                                ) : (
                                  <Eye className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                            <PasswordStrengthIndicator />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Confirmer le mot de passe{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmerMotDePasse}
                                onChange={(e) =>
                                  handleInputChange(
                                    "confirmerMotDePasse",
                                    e.target.value
                                  )
                                }
                                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                placeholder="Confirmez le mot de passe"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowConfirmPassword(!showConfirmPassword)
                                }
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="w-5 h-5" />
                                ) : (
                                  <Eye className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                            {formData.motDePasse &&
                              formData.confirmerMotDePasse && (
                                <div
                                  className={cn(
                                    "text-xs mt-1",
                                    formData.motDePasse ===
                                      formData.confirmerMotDePasse
                                      ? "text-green-600"
                                      : "text-red-600"
                                  )}
                                >
                                  {formData.motDePasse ===
                                  formData.confirmerMotDePasse
                                    ? "✓ Les mots de passe correspondent"
                                    : "✗ Les mots de passe ne correspondent pas"}
                                </div>
                              )}
                          </div>

                          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                            <div className="text-sm text-amber-800">
                              <span className="font-medium">
                                Conseil de sécurité :
                              </span>
                              <ul className="list-disc list-inside mt-1 space-y-1">
                                <li>Minimum 8 caractères</li>
                                <li>Majuscules et minuscules</li>
                                <li>Chiffres et caractères spéciaux</li>
                                <li>Évitez les informations personnelles</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {formData.genererMotDePasse && generatedPassword && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                          <div className="text-sm font-medium text-green-800 mb-2">
                            Mot de passe généré automatiquement
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-white px-3 py-2 rounded-lg border border-green-300 font-mono text-sm break-all">
                              {generatedPassword}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                navigator.clipboard.writeText(generatedPassword)
                              }
                              className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                              Copier
                            </button>
                          </div>
                          <div className="text-xs text-green-700 mt-2">
                            Ce mot de passe sera envoyé par email à
                            l&apos;utilisateur
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">
                        Récapitulatif
                      </h4>

                      <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Nom complet:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {formData.prenom} {formData.nom} {formData.postNom}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Email:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {formData.email}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Qualité:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {
                              QUALITES_UTILISATEUR.find(
                                (q) => q.value === formData.qualite
                              )?.label
                            }
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Département:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {formData.departement}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Matricule:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {formData.matricule}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Quota emprunts:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {formData.quotaEmprunts} ouvrages
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Durée max emprunt:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {formData.dureeMaxEmprunt} jours
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Compte vérifié:
                          </span>
                          <span
                            className={cn(
                              "text-sm font-medium",
                              formData.estVerifie
                                ? "text-green-600"
                                : "text-amber-600"
                            )}
                          >
                            {formData.estVerifie ? "Oui" : "Non"}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                        <div className="text-sm text-blue-800">
                          <span className="font-medium">Information :</span>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            <li>
                              L&apos;agent recevra un email de confirmation
                            </li>
                            <li>Le compte sera immédiatement actif</li>
                            <li>
                              Les permissions seront basées sur la qualité
                              sélectionnée
                            </li>
                            <li>
                              Vous pourrez modifier ces paramètres
                              ultérieurement
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pied de page */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>
                  Tous les champs marqués d&apos;un{" "}
                  <span className="text-red-500">*</span> sont obligatoires
                </span>
              </div>

              <div className="flex items-center gap-3">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
                    className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
                  >
                    Retour
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className={cn(
                    "px-6 py-2.5 rounded-xl font-medium transition-all",
                    step === 3
                      ? "bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl"
                      : "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Création en cours...
                    </span>
                  ) : step === 3 ? (
                    "Créer l'agent"
                  ) : (
                    "Continuer"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
