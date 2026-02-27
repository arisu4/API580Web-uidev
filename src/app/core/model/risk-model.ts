export interface PofCategory {
  pofCatId: number;         // Primary Key (1 to 5)
  levelName: string;        // e.g., 'High', 'Low'
  description: string;
  minFailureFreq: number;
  maxFailureFreq: number;
}

// src/app/models/cof-category.model.ts
export interface CofCategory {
  cofCatCode: string;       // Primary Key (A, B, C, D, E)
  description: string;
  economicRuleDesc: string;
  minEconomicCost: number;
  maxEconomicCost: number;
  safetyRuleDesc: string;
  maxFatalities: number;
  environRuleDesc: string;
  maxSpillVolumeUnits: string;
}

// src/app/models/risk-level.model.ts
export interface RiskLevel {
  riskLevelCode: string;    // Primary Key (e.g., '5A', '1C')
  pofCatId: number;         // Foreign Key
  cofCatCode: string;       // Foreign Key
  riskDescription: string;  // e.g., 'Low', 'High', 'Extreme'
}