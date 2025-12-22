/* eslint-disable @typescript-eslint/no-empty-object-type */
// src/types/bibliotheque.ts

import {
  Prisma,
  StatutEmprunt,
  StatutReservation,
  TypePenalite,
  StatutPenalite,
  UrgenceAchat,
  StatutSuggestion,
  FormatLivre,
  TypeDocument,
  EtatExemplaire,
  EtatConservation,
  TypeIntervention,
} from "@prisma/client";

type FormatLivreEnum = FormatLivre;
type TypeDocumentEnum = TypeDocument;
type EtatExemplaireEnum = EtatExemplaire;
type EtatConservationEnum = EtatConservation;
type TypeInterventionEnum = TypeIntervention;

type UtilisateurModel = Prisma.UtilisateurGetPayload<{}>;
type RepertoireModel = Prisma.RepertoireGetPayload<{}>;
type CollectionModel = Prisma.CollectionGetPayload<{}>;
type OuvrageModel = Prisma.OuvrageGetPayload<{}>;
type ExemplaireModel = Prisma.ExemplaireGetPayload<{}>;
type EmpruntModel = Prisma.EmpruntGetPayload<{}>;
type ReservationModel = Prisma.ReservationGetPayload<{}>;
type FicheLectureModel = Prisma.FicheLectureGetPayload<{}>;
type PenaliteModel = Prisma.PenaliteGetPayload<{}>;
type SuggestionAchatModel = Prisma.SuggestionAchatGetPayload<{}>;
type HistoriqueMaintenanceModel = Prisma.HistoriqueMaintenanceGetPayload<{}>;

export interface HistoriqueMaintenanceType extends HistoriqueMaintenanceModel {
  typeIntervention: TypeInterventionEnum;
}

export type UtilisateurType = UtilisateurModel;

export interface RepertoireType extends RepertoireModel {
  parent?: RepertoireType;
  enfants?: RepertoireType[];
  ouvrages?: OuvrageType[];
  collections?: CollectionType[];
}

export interface CollectionType extends CollectionModel {
  repertoire?: RepertoireType;
  ouvrages?: OuvrageType[];
}

export interface OuvrageType extends OuvrageModel {
  typeDocument: TypeDocumentEnum | null;
  format: FormatLivreEnum | null;
  repertoire?: RepertoireType;
  collection?: CollectionType;
  exemplaires?: ExemplaireType[];
}

export interface ExemplaireType extends ExemplaireModel {
  historiqueMaintenance: HistoriqueMaintenanceType[];
  etat: EtatExemplaireEnum;
  etatConservation: EtatConservationEnum;
  ouvrage?: OuvrageType;
}

export interface EmpruntType extends EmpruntModel {
  statut: StatutEmprunt;
  utilisateur?: UtilisateurType;
  exemplaire?: ExemplaireType;
  bibliothecaire?: UtilisateurType;
  penalites?: PenaliteType[];
}

export interface ReservationType extends ReservationModel {
  statut: StatutReservation;
  utilisateur?: UtilisateurType;
  ouvrage?: OuvrageType;
}

export interface FicheLectureType extends FicheLectureModel {
  utilisateur?: UtilisateurType;
  exemplaire?: ExemplaireType;
  bibliothecaire?: UtilisateurType;
}

export interface PenaliteType extends PenaliteModel {
  type: TypePenalite;
  statut: StatutPenalite;
  utilisateur?: UtilisateurType;
  emprunt?: EmpruntType;
  validateur?: UtilisateurType;
}

export interface SuggestionAchatType extends SuggestionAchatModel {
  urgence: UrgenceAchat;
  statut: StatutSuggestion;
  utilisateur?: UtilisateurType;
  validateur?: UtilisateurType;
  ouvrageSuggestion?: OuvrageType;
  ouvrageLie?: OuvrageType;
}

export interface ExemplaireDetail extends ExemplaireType {
  ouvrage: OuvrageType;
}

export interface EmpruntList extends EmpruntType {
  exemplaire: ExemplaireDetail;
  utilisateur: UtilisateurType;
}
