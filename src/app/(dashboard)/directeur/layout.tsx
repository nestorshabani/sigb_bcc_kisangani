// src/app/(dashboard)/directeur/layout.tsx
import { AuthServerService } from "@/lib/auth-server";
import { Toaster } from "sonner";
import { redirect } from "next/navigation";
import { QualiteUtilisateur } from "@prisma/client";

// Import des composants SPÉCIFIQUES du directeur
import DirecteurSidebar from "../components/sidebar";
import DirecteurHeader from "../components/header";
import DirecteurFooter from "../components/footer";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 1. AUTHENTIFICATION (utilise AuthServerService pour Server Components)
  const user = await AuthServerService.getCurrentUser();

  if (!user) {
    redirect("/auth/connexion?error=auth-required");
  }

  // 2. VÉRIFICATION : SEUL LE DIRECTEUR (et SUPER_ADMIN) PEUT UTILISER CE LAYOUT
  const estDirecteur = user.qualite === QualiteUtilisateur.DIRECTEUR;
  const estSuperAdmin = user.qualite === QualiteUtilisateur.SUPER_ADMIN;

  if (!estDirecteur && !estSuperAdmin) {
    // L'utilisateur n'est pas directeur → le rediriger vers SON dashboard
    const redirections: Partial<Record<QualiteUtilisateur, string>> = {
      [QualiteUtilisateur.BIBLIOTHECAIRE]: "/bibliothecaire",
      [QualiteUtilisateur.AGENT_BCC]: "/agent-bcc",
      [QualiteUtilisateur.ETUDIANT]: "/etudiant",
      [QualiteUtilisateur.ELEVE]: "/eleve",
      [QualiteUtilisateur.EMPLOYEUR]: "/employeur",
      [QualiteUtilisateur.EXTERNE]: "/externe",
    };

    const redirection = redirections[user.qualite] || "/non-autorise";
    redirect(redirection);
  }

  // 3. RENDU DU LAYOUT SPÉCIFIQUE DU DIRECTEUR
  return (
    <div className="flex h-screen bg-linear-to-br from-slate-50 to-blue-50">
      <DirecteurSidebar user={user} />
      <div className="flex-1 flex flex-col min-w-0">
        <DirecteurHeader user={user} />
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
        <DirecteurFooter />
      </div>
      <Toaster
        position="top-right"
        duration={4000}
        expand={true}
        closeButton
        richColors
        theme="light"
        toastOptions={{
          style: {
            background: "white",
            color: "#1f2937",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            fontSize: "14px",
            fontWeight: "500",
          },
        }}
      />
    </div>
  );
}
