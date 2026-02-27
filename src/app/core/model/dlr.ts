export interface DLRItem {
  dlrId: number;
  dlrNumber: string;
  partId: string;
  partName: string;
  repairDate: Date;
  definedLifeYears: number;
  nextActionDate: Date;
  repairMethod: string;
  repairCompletionStatus : string;
  status: 'Active' | 'Expired' | 'Pending Intervention';
  remainingLifeDays: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  notes?: string
}
