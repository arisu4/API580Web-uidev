export interface Part {
  partId : number,
  partName: string;  
}

/** Represents a detailed Probability of Failure (PoF) group from ra_part_pof_group */
export interface PofGroupDetail {
  damageMechanism: string;
  rateMean: number;
  rateSd: number;
  currentPof: number;
  currentPofCategory: number; // 1-5
  futurePof: number;
  futurePofCategory: number; // 1-5
  inspectionDate: Date | null;
  inspectionMethod: string | null;
}

/** Represents the full latest risk assessment detail from ra_part_risk_assessment */
export interface PartRiskAssessment extends Part {
	riskAssessmentId: number;
	
	assessmentDate : Date;
	
	currentPof : number; // value
	currentPofCategory: number; //1-5
	
	futurePof : number; //value
	futurePofCategory : number; // 1-5
	
	//A-E
	cofEconomic : string;
	cofSafety : string;
	cofEnvironment : string;

	// Risk Categories are value 5A, 1C etc
	currentRiskCategoryEconomic : string;
	currentRiskCategorySafety : string;
	currentRiskCategoryEnvironment : string;

  	futureRiskCategoryEconomic: string;
    futureRiskCategorySafety: string;
    futureRiskCategoryEnvironment: string;
		
	inspectionPlanRecommended: string;
    otherMitigationRecommended: string;
    assessmentStatus: string;
    nextReassessmentDate: Date;
	
	updateReason: string;
	updatedBy: string;
	
    pofGroups: PofGroupDetail[];
}

// Additional details requird for UI
export interface PartRiskAssessmentDetail extends PartRiskAssessment {
	currentPofLabel : string;
	futurePofLabel : string;
	
	//cof category - Slight - Major
	cofLabelEconomic : string;
	cofLabelSafety : string;
	cofLabelEnvironment : string;
	
	// Risk labels are string Low, Medium, ...
	currentRiskLabelEconomic? : string;
	currentRiskLabelSafety? : string;
	currentRiskLabelEnvironment? : string;

	futureRiskLabelEconomic?: string;
	futureRiskLabelSafety?: string;
	futureRiskLabelEnvironment?: string;
	
	//Influencing cofType and consolidated values
	cofType : string;
	cofValue : string; //A-E
	cof: string; // Consolidated cof category
	riskLevel: string; // Consolidated risk level  
}


