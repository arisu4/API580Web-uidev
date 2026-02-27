export interface Asset {
  id : number,
  assetName: string;
  pof: string;
  cof: string;
  riskLevel: string;
}

export interface DBAsset {
  assetId : number,
  assetName: string;
  pofValue: number;
  cofValue: number;
  riskLevel: string;
}
