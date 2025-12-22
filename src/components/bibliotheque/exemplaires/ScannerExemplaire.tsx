"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Scan,
  Camera,
  Radio,
  Barcode,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Book,
  Loader2,
  Volume2,
  Zap,
  Settings,
  Maximize2,
  Minimize2,
  History,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { ScanResult, Exemplaire } from "@/types/exemplaires";

// Types
interface ScannerConfig {
  sonActif: boolean;
  vibrationActif: boolean;
  scanAuto: boolean;
  flashActif: boolean;
  delaiScanMs: number;
  sensibilite: number;
  typeScan: "CODE_BARRE" | "RFID" | "AUTO";
}

interface ScanHistoryItem {
  id: string;
  code: string;
  type: "CODE_BARRE" | "RFID";
  date: Date;
  success: boolean;
  exemplaire?: Exemplaire;
  action?: string;
}

interface ScannerExemplaireProps {
  onScanComplete: (result: ScanResult) => void;
  onExemplaireSelect?: (exemplaire: Exemplaire) => void;
  onClose?: () => void;
  mode?: "EMPRUNT" | "RETOUR" | "CONTROLE" | "INVENTAIRE";
}

// Données mockées pour démonstration
const MOCK_EXEMPLAIRES: Exemplaire[] = [
  {
    id: "ex-scan-001",
    codeBarre: "BCC-ECON-001-A",
    codeRFID: "RFID-ECON-001-A",
    numeroInventaire: "INV-2024-001-A",
    etat: "DISPONIBLE",
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-01-15"),
    dateDernierControle: new Date("2024-06-01"),
    dateProchainControle: new Date("2025-01-15"),
    valeurAssurance: 45.5,
    notes: "Nouvel exemplaire",
    estEmpruntable: true,
    localisation: "Salle Économie • Rayon A3 • Position 12",
    ouvrageId: "ouv-001",
    ouvrage: {
      id: "ouv-001",
      titre: "Économie Monétaire et Bancaire en Afrique",
      auteur: "Dr. Pierre Mbayo",
      isbn: "978-2-08-151234-5",
      editeur: "Presses Universitaires du Congo",
      anneePublication: 2023,
      langue: "français",
      cote: "330.1 MBA",
      format: "RELIÉ",
      estRare: false,
      estNumerique: false,
    },
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-06-01"),
  },
  {
    id: "ex-scan-002",
    codeBarre: "BCC-FIN-012-B",
    codeRFID: "RFID-FIN-012-B",
    numeroInventaire: "INV-2024-012-B",
    etat: "EMPRUNTE",
    etatConservation: "EXCELLENT",
    dateAcquisition: new Date("2024-02-20"),
    dateDernierControle: new Date("2024-05-15"),
    dateProchainControle: new Date("2025-02-20"),
    valeurAssurance: 32.0,
    notes: "Très demandé",
    estEmpruntable: true,
    localisation: "Salle Finance • Rayon B2 • Position 8",
    ouvrageId: "ouv-002",
    ouvrage: {
      id: "ouv-002",
      titre: "Systèmes Financiers Internationaux",
      auteur: "Prof. Sophie Nzuzi",
      isbn: "978-2-91-456789-0",
      editeur: "Éditions Afrique Économie",
      anneePublication: 2024,
      langue: "français",
      cote: "332.1 NZU",
      format: "BROCHÉ",
      estRare: false,
      estNumerique: false,
    },
    createdAt: new Date("2024-02-20"),
    updatedAt: new Date("2024-08-10"),
  },
];

export default function ScannerExemplaire({
  onScanComplete,
  onExemplaireSelect,
  onClose,
  mode = "INVENTAIRE",
}: ScannerExemplaireProps) {
  // États
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [config, setConfig] = useState<ScannerConfig>({
    sonActif: true,
    vibrationActif: true,
    scanAuto: false,
    flashActif: false,
    delaiScanMs: 1000,
    sensibilite: 50,
    typeScan: "AUTO",
  });
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>("scanner");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [lastScans, setLastScans] = useState<ScanResult[]>([]);
  const [scanCount, setScanCount] = useState<number>(0); // Remplace scanCountRef

  // Références
  const videoRef = useRef<HTMLVideoElement>(null);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const handleSimulateScanRef = useRef<() => void | undefined>(undefined);

  const getActionRecommandee = useCallback(
    (exemplaire?: Exemplaire): ScanResult["actionRecommandee"] => {
      if (!exemplaire) return undefined;

      switch (mode) {
        case "EMPRUNT":
          return exemplaire.etat === "DISPONIBLE" ? "EMPRUNT" : "CONTROLE";
        case "RETOUR":
          return exemplaire.etat === "EMPRUNTE" ? "RETOUR" : "CONTROLE";
        case "CONTROLE":
          return "CONTROLE";
        default:
          if (exemplaire.etat === "EN_RETARD") return "MAINTENANCE";
          if (exemplaire.etatConservation === "MAUVAIS") return "MAINTENANCE";
          return undefined;
      }
    },
    [mode]
  );

  const playScanSound = useCallback((success: boolean) => {
    const AudioContext =
      window.AudioContext ||
      (window as { webkitAudioContext?: typeof window.AudioContext })
        .webkitAudioContext;

    if (!AudioContext) return;

    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = success ? 800 : 300;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.5
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  }, []);

  // Simulation de scan (remplace par vraie API scanner)
  const handleSimulateScan = useCallback(() => {
    if (isScanning) return;

    setIsScanning(true);
    setScanCount((prev) => prev + 1);

    // Simulation du délai de scan
    setTimeout(() => {
      const mockCodes = [
        { code: "BCC-ECON-001-A", type: "CODE_BARRE" as const },
        { code: "RFID-FIN-012-B", type: "RFID" as const },
        { code: "BCC-COMPTA-032-F", type: "CODE_BARRE" as const },
        { code: "INVALID-CODE", type: "CODE_BARRE" as const },
      ];

      const randomCode =
        mockCodes[Math.floor(Math.random() * mockCodes.length)];
      const exemplaireTrouve = MOCK_EXEMPLAIRES.find(
        (e) => e.codeBarre === randomCode.code || e.codeRFID === randomCode.code
      );

      const result: ScanResult = {
        success: !!exemplaireTrouve,
        code: randomCode.code,
        type: randomCode.type,
        exemplaire: exemplaireTrouve || undefined,
        message: exemplaireTrouve
          ? `${exemplaireTrouve.ouvrage?.titre || "Titre inconnu"} - ${
              exemplaireTrouve.etat
            }`
          : "Code non reconnu dans la base",
        actionRecommandee: getActionRecommandee(exemplaireTrouve),
      };

      // Feedback utilisateur
      if (config.sonActif) {
        playScanSound(result.success);
      }
      if (config.vibrationActif && "vibrate" in navigator) {
        navigator.vibrate(result.success ? 100 : 300);
      }

      // Mettre à jour l'état
      setScanResult(result);
      setIsScanning(false);

      // Ajouter à l'historique
      const historyItem: ScanHistoryItem = {
        id: `scan-${Date.now()}`,
        code: randomCode.code,
        type: randomCode.type,
        date: new Date(),
        success: result.success,
        exemplaire: exemplaireTrouve,
        action: result.actionRecommandee,
      };

      setScanHistory((prev) => [historyItem, ...prev.slice(0, 49)]);
      setLastScans((prev) => [result, ...prev.slice(0, 4)]);

      // Notifier le parent
      onScanComplete(result);

      // Toast de confirmation
      toast.success(result.success ? "Scan réussi !" : "Scan échoué", {
        description: result.message,
      });

      // Scan auto si activé
      if (config.scanAuto) {
        scanTimeoutRef.current = setTimeout(() => {
          setScanResult(null);
          if (config.scanAuto && handleSimulateScanRef.current) {
            handleSimulateScanRef.current();
          }
        }, config.delaiScanMs);
      }
    }, 500); // Délai de simulation
  }, [isScanning, config, getActionRecommandee, playScanSound, onScanComplete]);

  // Mettre à jour la référence
  useEffect(() => {
    handleSimulateScanRef.current = handleSimulateScan;
  }, [handleSimulateScan]);

  // Événements clavier pour simulation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleSimulateScan();
      }
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSimulateScan, onClose]);

  // Statistiques
  const stats = {
    totalScans: scanHistory.length,
    successScans: scanHistory.filter((s) => s.success).length,
    failedScans: scanHistory.filter((s) => !s.success).length,
    successRate:
      scanHistory.length > 0
        ? Math.round(
            (scanHistory.filter((s) => s.success).length / scanHistory.length) *
              100
          )
        : 0,
    scansToday: scanHistory.filter(
      (s) => s.date.toDateString() === new Date().toDateString()
    ).length,
  };

  const handleConfigChange = <K extends keyof ScannerConfig>(
    key: K,
    value: ScannerConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearHistory = () => {
    setScanHistory([]);
    toast.info("Historique des scans effacé");
  };

  const handleExemplaireClick = (exemplaire: Exemplaire) => {
    onExemplaireSelect?.(exemplaire);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const getModeColor = () => {
    switch (mode) {
      case "EMPRUNT":
        return "border-blue-200 bg-blue-50";
      case "RETOUR":
        return "border-green-200 bg-green-50";
      case "CONTROLE":
        return "border-amber-200 bg-amber-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  const getModeIcon = (props?: React.SVGProps<SVGSVGElement>) => {
    switch (mode) {
      case "EMPRUNT":
        return <Book {...props} />;
      case "RETOUR":
        return <Clock {...props} />;
      case "CONTROLE":
        return <Eye {...props} />;
      default:
        return <Scan {...props} />;
    }
  };

  const modeIcon = getModeIcon({ className: "w-6 h-6 text-blue-600" });

  return (
    <div
      className={cn(
        "flex flex-col bg-white rounded-2xl border shadow-lg overflow-hidden",
        isFullscreen ? "fixed inset-4 z-50" : "w-full",
        getModeColor()
      )}
    >
      {/* En-tête */}
      <div className="flex items-center justify-between p-6 border-b">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white rounded-xl border shadow-sm">
            {modeIcon}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Scanner d&apos;exemplaires
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="capitalize">
                {mode.toLowerCase()}
              </Badge>
              <span className="text-sm text-gray-600">
                • {scanCount} scan
                {scanCount !== 1 ? "s" : ""} effectué
                {scanCount !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </Button>

          {onClose && (
            <Button variant="outline" onClick={onClose}>
              Fermer
            </Button>
          )}
        </div>
      </div>

      {/* Contenu principal */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <div className="px-6 pt-4">
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="scanner">
              <Scan className="w-4 h-4 mr-2" />
              Scanner
            </TabsTrigger>
            <TabsTrigger value="historique">
              <History className="w-4 h-4 mr-2" />
              Historique
            </TabsTrigger>
            <TabsTrigger value="parametres">
              <Settings className="w-4 h-4 mr-2" />
              Paramètres
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: SCANNER */}
        <TabsContent value="scanner" className="flex-1 p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Zone de scan */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-2 border-dashed border-gray-300 bg-gray-50/50">
                <CardContent className="p-8">
                  <div className="text-center space-y-6">
                    {/* Caméra simulée */}
                    <div className="relative mx-auto w-full max-w-2xl aspect-video bg-linear-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden border-4 border-gray-700 shadow-2xl">
                      {/* Reticule de scan */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative w-64 h-64">
                          {/* Cadre animé */}
                          <div className="absolute inset-0 border-2 border-blue-400/50 rounded-lg animate-pulse" />

                          {/* Ligne de scan animée */}
                          <div
                            className="absolute left-0 right-0 h-1 bg-linear-to-r from-transparent via-blue-500 to-transparent animate-[scan_2s_ease-in-out_infinite]"
                            style={{ top: "50%" }}
                          />

                          {/* Points de repère */}
                          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-blue-500 rounded-tl" />
                          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-blue-500 rounded-tr" />
                          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-blue-500 rounded-bl" />
                          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-blue-500 rounded-br" />
                        </div>
                      </div>

                      {/* Indicateur de scan */}
                      {isScanning && (
                        <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500" />
                        </div>
                      )}

                      <video
                        ref={videoRef}
                        className="absolute inset-0 w-full h-full object-cover opacity-0"
                        playsInline
                      />
                    </div>

                    {/* Indications */}
                    <div className="space-y-3">
                      <p className="text-gray-600">
                        Placez le code-barre ou l&apos;étiquette RFID dans le
                        cadre
                      </p>

                      <div className="flex items-center justify-center gap-4">
                        <div className="flex items-center gap-2">
                          <Barcode className="w-5 h-5 text-gray-400" />
                          <span className="text-sm text-gray-500">
                            Code-barre
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Radio className="w-5 h-5 text-gray-400" />
                          <span className="text-sm text-gray-500">RFID</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Camera className="w-5 h-5 text-gray-400" />
                          <span className="text-sm text-gray-500">QR Code</span>
                        </div>
                      </div>
                    </div>

                    {/* Bouton de scan */}
                    <Button
                      size="lg"
                      onClick={handleSimulateScan}
                      disabled={isScanning}
                      className={cn(
                        "px-8 py-6 text-lg font-semibold transition-all duration-200",
                        isScanning
                          ? "bg-blue-400 cursor-not-allowed"
                          : "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      )}
                    >
                      {isScanning ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                          Scan en cours...
                        </>
                      ) : (
                        <>
                          <Scan className="w-5 h-5 mr-3" />
                          Scanner l&apos;exemplaire
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-gray-500">
                      Appuyez sur{" "}
                      <kbd className="px-2 py-1 bg-gray-100 rounded border">
                        ESPACE
                      </kbd>{" "}
                      ou{" "}
                      <kbd className="px-2 py-1 bg-gray-100 rounded border">
                        ENTRÉE
                      </kbd>{" "}
                      pour scanner
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Derniers scans */}
              {lastScans.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Derniers scans</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {lastScans.map((scan, index) => (
                        <div
                          key={index}
                          className={cn(
                            "p-3 rounded-lg border transition-colors cursor-pointer",
                            scan.success
                              ? "bg-green-50 border-green-200 hover:bg-green-100"
                              : "bg-red-50 border-red-200 hover:bg-red-100"
                          )}
                          onClick={() =>
                            scan.exemplaire &&
                            handleExemplaireClick(scan.exemplaire)
                          }
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {scan.success ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
                              <div>
                                <div className="font-mono font-semibold">
                                  {scan.code}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {scan.type} • {scan.message}
                                </div>
                              </div>
                            </div>
                            <Badge variant="outline">{scan.type}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Résultat du scan */}
            <div className="space-y-6">
              {scanResult ? (
                <Card
                  className={cn(
                    "border-2 transition-all duration-300",
                    scanResult.success
                      ? "border-green-300 bg-green-50"
                      : "border-red-300 bg-red-50"
                  )}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {scanResult.success ? (
                        <>
                          <CheckCircle className="w-6 h-6 text-green-600" />
                          <span className="text-green-800">Scan réussi</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-6 h-6 text-red-600" />
                          <span className="text-red-800">Scan échoué</span>
                        </>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm text-gray-600">Code scanné</div>
                        <div className="font-mono text-lg font-bold bg-white px-3 py-2 rounded border">
                          {scanResult.code}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm text-gray-600">Type</div>
                        <Badge variant="outline" className="mt-1">
                          {scanResult.type === "CODE_BARRE" ? (
                            <Barcode className="w-3 h-3 mr-1" />
                          ) : (
                            <Radio className="w-3 h-3 mr-1" />
                          )}
                          {scanResult.type}
                        </Badge>
                      </div>

                      <div>
                        <div className="text-sm text-gray-600">Résultat</div>
                        <div className="mt-1 font-medium">
                          {scanResult.message}
                        </div>
                      </div>

                      {scanResult.exemplaire && (
                        <>
                          <Separator />

                          <div className="space-y-3">
                            <div className="text-sm font-semibold text-gray-900">
                              Exemplaire trouvé
                            </div>
                            <div
                              className="p-3 bg-white rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() =>
                                handleExemplaireClick(scanResult.exemplaire!)
                              }
                            >
                              <div className="space-y-2">
                                <div className="font-medium text-gray-900">
                                  {scanResult.exemplaire.ouvrage?.titre ||
                                    "Titre inconnu"}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {scanResult.exemplaire.ouvrage?.auteur ||
                                    "Auteur inconnu"}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">
                                    {scanResult.exemplaire.etat}
                                  </Badge>
                                  <Badge variant="outline">
                                    {scanResult.exemplaire.etatConservation}
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            {scanResult.actionRecommandee && (
                              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <div className="flex items-center gap-2">
                                  <AlertTriangle className="w-4 h-4 text-blue-600" />
                                  <div className="text-sm font-medium text-blue-800">
                                    Action recommandée:{" "}
                                    {scanResult.actionRecommandee}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setScanResult(null)}
                      >
                        Nouveau scan
                      </Button>
                      {scanResult.exemplaire && (
                        <Button
                          variant="default"
                          className="flex-1"
                          onClick={() =>
                            handleExemplaireClick(scanResult.exemplaire!)
                          }
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Voir détails
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      En attente de scan
                    </CardTitle>
                    <CardDescription>Aucun scan effectué</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center p-6">
                      <Scan className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">
                        Scannez un exemplaire pour voir les détails ici
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Statistiques rapides */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Statistiques</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total scans</span>
                      <span className="font-bold">{stats.totalScans}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Scans aujourd&apos;hui
                      </span>
                      <span className="font-bold">{stats.scansToday}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Taux de réussite
                      </span>
                      <span className="font-bold">{stats.successRate}%</span>
                    </div>
                    <div className="pt-2">
                      <Progress value={stats.successRate} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: HISTORIQUE */}
        <TabsContent value="historique" className="p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Historique des scans</CardTitle>
                  <CardDescription>
                    {scanHistory.length} scan
                    {scanHistory.length !== 1 ? "s" : ""} enregistré
                    {scanHistory.length !== 1 ? "s" : ""}
                  </CardDescription>
                </div>
                {scanHistory.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearHistory}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Effacer
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {scanHistory.length === 0 ? (
                <div className="text-center py-12">
                  <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    Aucun historique
                  </h4>
                  <p className="text-gray-600 mt-1">
                    Les scans apparaîtront ici
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scanHistory.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "p-4 rounded-lg border transition-colors cursor-pointer",
                        item.success
                          ? "bg-white hover:bg-gray-50 border-gray-200"
                          : "bg-red-50 hover:bg-red-100 border-red-200"
                      )}
                      onClick={() =>
                        item.exemplaire &&
                        handleExemplaireClick(item.exemplaire)
                      }
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {item.success ? (
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                          )}
                          <div className="space-y-2">
                            <div>
                              <div className="font-mono font-semibold">
                                {item.code}
                              </div>
                              <div className="text-sm text-gray-600">
                                {item.type} •{" "}
                                {item.date.toLocaleString("fr-FR")}
                              </div>
                            </div>

                            {item.exemplaire && (
                              <div className="space-y-1">
                                <div className="font-medium text-gray-900">
                                  {item.exemplaire.ouvrage?.titre ||
                                    "Titre inconnu"}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {item.exemplaire.ouvrage?.auteur ||
                                    "Auteur inconnu"}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">
                                    {item.exemplaire.etat}
                                  </Badge>
                                  {item.action && (
                                    <Badge variant="secondary">
                                      {item.action}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            )}

                            {!item.success && (
                              <div className="text-sm text-red-600">
                                Code non reconnu dans la base
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <Badge variant="outline">{item.type}</Badge>
                          <div className="text-xs text-gray-500">
                            {item.date.toLocaleTimeString("fr-FR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: PARAMÈTRES */}
        <TabsContent value="parametres" className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration du scanner</CardTitle>
              <CardDescription>
                Personnalisez le comportement du scanner
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4" />
                      Son de confirmation
                    </Label>
                    <p className="text-sm text-gray-500">
                      Émet un son à chaque scan
                    </p>
                  </div>
                  <Switch
                    checked={config.sonActif}
                    onCheckedChange={(checked: boolean) =>
                      handleConfigChange("sonActif", checked)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Vibration
                    </Label>
                    <p className="text-sm text-gray-500">
                      Vibration sur téléphone/tablette
                    </p>
                  </div>
                  <Switch
                    checked={config.vibrationActif}
                    onCheckedChange={(checked: boolean) =>
                      handleConfigChange("vibrationActif", checked)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="flex items-center gap-2">
                      <Scan className="w-4 h-4" />
                      Scan automatique
                    </Label>
                    <p className="text-sm text-gray-500">
                      Scan continu après délai
                    </p>
                  </div>
                  <Switch
                    checked={config.scanAuto}
                    onCheckedChange={(checked: boolean) =>
                      handleConfigChange("scanAuto", checked)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      Flash
                    </Label>
                    <p className="text-sm text-gray-500">
                      Active le flash en faible lumière
                    </p>
                  </div>
                  <Switch
                    checked={config.flashActif}
                    onCheckedChange={(checked: boolean) =>
                      handleConfigChange("flashActif", checked)
                    }
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Délai entre scans</Label>
                    <span className="text-sm text-gray-600">
                      {config.delaiScanMs}ms
                    </span>
                  </div>
                  <Slider
                    defaultValue={[config.delaiScanMs]}
                    min={500}
                    max={5000}
                    step={100}
                    onValueChange={([value]) =>
                      handleConfigChange("delaiScanMs", value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Sensibilité</Label>
                    <span className="text-sm text-gray-600">
                      {config.sensibilite}%
                    </span>
                  </div>
                  <Slider
                    defaultValue={[config.sensibilite]}
                    min={10}
                    max={100}
                    step={5}
                    onValueChange={([value]) =>
                      handleConfigChange("sensibilite", value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Type de scan privilégié</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["CODE_BARRE", "RFID", "AUTO"] as const).map((type) => (
                      <Button
                        key={type}
                        type="button"
                        variant={
                          config.typeScan === type ? "default" : "outline"
                        }
                        className="justify-start"
                        onClick={() => handleConfigChange("typeScan", type)}
                      >
                        {type === "CODE_BARRE" && (
                          <Barcode className="w-4 h-4 mr-2" />
                        )}
                        {type === "RFID" && <Radio className="w-4 h-4 mr-2" />}
                        {type === "AUTO" && <Scan className="w-4 h-4 mr-2" />}
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Style pour l'animation de scan */}
      <style jsx global>{`
        @keyframes scan {
          0% {
            transform: translateY(-32px);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(32px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
