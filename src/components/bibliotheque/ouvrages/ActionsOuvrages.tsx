"use client";

import { useState } from "react";
import {
  Download,
  Printer,
  Archive,
  Trash2,
  CheckSquare,
  Square,
  MoreVertical,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ActionsOuvragesProps {
  selectedCount: number;
  totalCount: number;
  onExport: (format: "csv" | "excel" | "pdf") => void;
  onPrint?: () => void;
  onArchive?: (ids: string[]) => void;
  onDelete?: (ids: string[]) => void;
  onSelectAll?: () => void;
  onDeselectAll?: () => void;
  isLoading?: boolean;
}

export default function ActionsOuvrages({
  selectedCount,
  totalCount,
  onExport,
  onPrint,
  onArchive,
  onDelete,
  onSelectAll,
  isLoading = false,
}: ActionsOuvragesProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleAction = async (
    action: string,
    callback?: (ids: string[]) => void
  ) => {
    if (!callback) return;

    setActionLoading(action);
    try {
      // Simuler un délai pour l'UX
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // Dans la vraie app, on passerait les IDs sélectionnés
      callback([]);
    } finally {
      setActionLoading(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
        </div>
        <span className="text-sm text-gray-500">Chargement...</span>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50/50 rounded-t-xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onSelectAll}
              className="h-8 w-8"
              disabled={actionLoading !== null}
            >
              {selectedCount === totalCount ? (
                <CheckSquare className="w-4 h-4 text-blue-600" />
              ) : (
                <Square className="w-4 h-4 text-gray-400" />
              )}
            </Button>
            <span className="text-sm font-medium text-gray-700">
              {selectedCount} sur {totalCount} sélectionnés
            </span>
          </div>

          {selectedCount > 0 && (
            <Badge variant="default" className="bg-blue-100 text-blue-800">
              {selectedCount} sélectionné{selectedCount > 1 ? "s" : ""}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Export */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="border-gray-300"
                disabled={actionLoading !== null}
              >
                {actionLoading === "export" ? (
                  <div className="flex items-center gap-2">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100" />
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200" />
                    </div>
                    <span>Export...</span>
                  </div>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    <span>Exporter</span>
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Format d&apos;export</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleAction("export", () => onExport("csv"))}
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                CSV (Excel)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleAction("export", () => onExport("excel"))}
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Excel (XLSX)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleAction("export", () => onExport("pdf"))}
              >
                <FileText className="w-4 h-4 mr-2" />
                PDF Rapport
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Print */}
          {onPrint && (
            <Button
              variant="outline"
              className="border-gray-300"
              onClick={onPrint}
              disabled={actionLoading !== null}
            >
              <Printer className="w-4 h-4 mr-2" />
              Imprimer
            </Button>
          )}

          {/* Menu actions pour sélection */}
          {selectedCount > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-gray-300">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Actions groupées</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {onArchive && (
                    <DropdownMenuItem
                      onClick={() => setShowArchiveDialog(true)}
                      className="text-amber-600"
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      Archiver
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      onClick={() => setShowDeleteDialog(true)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Dialog de confirmation suppression */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Vous êtes sur le point de supprimer {selectedCount} ouvrage
              {selectedCount > 1 ? "s" : ""}. Cette action est irréversible. Les
              données seront définitivement perdues.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                handleAction("delete", onDelete);
                setShowDeleteDialog(false);
              }}
            >
              {actionLoading === "delete" ? (
                <div className="flex items-center gap-2">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-100" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-200" />
                  </div>
                  Suppression...
                </div>
              ) : (
                "Supprimer définitivement"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog de confirmation archivage */}
      <AlertDialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer l&apos;archivage</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedCount} ouvrage{selectedCount > 1 ? "s" : ""} sera
              {selectedCount > 1 ? "ont" : ""} archivé
              {selectedCount > 1 ? "s" : ""} et marqué
              {selectedCount > 1 ? "s" : ""} comme hors prêt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-amber-600 hover:bg-amber-700"
              onClick={() => {
                handleAction("archive", onArchive);
                setShowArchiveDialog(false);
              }}
            >
              {actionLoading === "archive" ? (
                <div className="flex items-center gap-2">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-100" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-200" />
                  </div>
                  Archivage...
                </div>
              ) : (
                "Archiver"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
