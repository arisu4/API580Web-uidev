export interface CML {
  cmlId: number;
  partId: number;
  partName? : string;
  cmlTag: string;
  description: string;
  locationDetails: string;
  materialOfConstruction: string;
  nominalThickness: number;
  minimumRequiredThickness: number;
}
