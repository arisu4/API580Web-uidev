/**
 * Model classes related to inspection and inspection reports
 * 
 * Change History:
 * ===============
 * 30 Oct, 2025: Created
 */

export enum InspectionTaskStatus {
  /** Task has been assigned but work has not yet started. */
  Pending = 'Pending',

  /** Task work is currently in progress. */
  InProgress = 'In Progress',

  /** Task work has been finished by the inspector. */
  Completed = 'Completed',

  /** Task submission has been reviewed and accepted. */
  Approved = 'Approved',

  /** Task submission has been reviewed and denied/returned for correction. */
  Rejected = 'Rejected',

}

export interface InspectionTask {
  lineItemId : number;
  partId: number;
  partName: string;
  inspectionType: string;
  inspectionMethod : string;
  cost? : number,
  nextDueDate: string;
  inspector: string;
  inspectionStatus: string;
  priority: string;
  inspectionIntervalMonths : number;
  
  // Dimension fields for client-side filtering
  facilityName?: string;
  processUnitName?: string;
  circuitOrEquipmentName?: string;
  assetName?: string;
}


/**
 * @interface InspectionAnomaly - Represents a single defect or localized anomaly.
 * Used for detailed flaw recording in RT and localized thinning/pitting in UT.
 */
export interface InspectionAnomaly {
	anomalyId : number;	    
	// The type of the anomaly
	anomalyType : string;  // e.g., 'Internal Undercut' (RT), 'Pitting/Wall Loss' (UT)
	description: string;     
	severity: 'Low' | 'Medium' | 'High' | 'Critical';
	status: 'Open' | 'Closed' | 'Under Review';
	recommendedAction : string;
}

/** 
 * Unique measurement item and part of the inspection report
*/
export interface InspectionData {
    inspectionDataId: number;
    inspectionReportId?: number;
    cmlId: number;
    
    // NEW: Added to match the DTO and support table display
    cmlTag?: string; 

    measurementType: string;
    measurementUnit: string;
	
	feature? : string;
	remarks? : string;

    /**
     * Replaces measurementValue and measurementDegree.
     * Stores keys (e.g., '0', '90', 'Min') and their numeric values.
     * Example: { "0": 0.55, "90": 0.52 }
     */
    measurementReadings: { [key: string]: number | null };

    scanCoveragePercent: number;

    anomalies: InspectionAnomaly[];
}

// Define the interface for your data structure
export interface Anomaly extends InspectionAnomaly {
  inspectionDataId?: number;
  partId?: number;
  partName: string;
  location?: string;
  inspectionDate: Date;
  foundDate: Date;
  closureDate: Date;
  closureReference?: string | null;
  engineerNotes?: string | null;
}


/**
 * @interface InspectionMeasurement - Represents a single measurement reading.
 * Used for flaw sizing (RT) and CML thickness readings (UT).
 */
export interface InspectionMeasurement {
  // Common Fields
  measurementType: 'Flaw Length' | 'Flaw Depth' | 'Local Thickness' | 'Actual Thickness';
  measurementValue: number; // The measured value (e.g., thickness, length, depth)
  measurementUnit: 'mm' | 'in'; // Unit of measurement (Default 'mm' in provided forms)
  scanCoveragePercent: number; // Coverage, primarily for NDT to gauge inspection effectiveness.

  // UT Specific Field (Conditional/Optional)
  cmlId?: string; // CML Tag/ID (Specific to UT thickness measurements)
}

/**
 * @interface InspectionRecommendation - Represents the follow-up and planning section.
 * Shared across all three main inspection types.
 */
export interface InspectionRecommendation {
  remedialActionsTaken: string; // Description of any repair/remediation done on the spot
  nextRecommendedDueDate: Date | string | null; // Next scheduled inspection date
  intervalBasis: string; // e.g., 'FFS Calculation', 'Corrosion Rate Limit', 'Code Minimum'
}


export interface UploadedFile {
  fileId: number;
  fileName: string;
  filePath: string; // The URL to view/download the file
  contentType: string;
  fileSize: number;
  uploadTimestamp: Date;
}


/**
 * @interface BaseInspectionReport - Common fields for all RBI-relevant inspection reports.
 */
export interface BaseInspectionReport {
  inspectionReportId : number;
		
  // --- Header Fields ---
  reportNumber: string;
  inspectionDate: string;
  inspectorName: string;
  inspectorId: string; // User id of the inspector
  lineItemId: number; // The specific inspection line item being inspected
  drawingReference?: string; // Reference to the relevant P&ID or Isometrics
  inspectionMethodType: string;
  findings: string; // Overall Findings Summary
  
  // --- NEW: Condition and Status Fields ---
    description?: string; // Detailed description of the inspection scope or context
    insulated?: boolean; // Flag if the component is insulated
    insulationCondition?: string; // Condition of the insulation, if insulated is true
    internalCondition?: string; // Internal condition of Coating / Lining / Clad
    externalCondition?: string; // External condition of the component
    
    // Numeric fields (from NUMERIC(6, 2) in DB)
    temperature?: string; // Operating temperature in degrees Celsius (stored as string for DTO consistency)
    pressure?: string; // Operating pressure in bar (stored as string for DTO consistency)

    // Narrative Fields (from TEXT in DB)
    immediateActions?: string; // Actions taken or required immediately
    recommendations?: string; // Long-term recommendations (Moved from the old nested field)
    conclusion?: string; // Overall conclusion of the inspection

  // --- Recommendation Tab (Shared) ---
  remedialActionsTaken: string;
  //recommendations?: InspectionRecommendation;
  
  nextRecommendedDueDate : string;
  
  // TBD: Temporary patch till inspection data list is being populated
  inspectionDataId? : number;
  
  inspectionDataList: InspectionData[];

  // --- Attachments (Implicit/Placeholder) ---
  uploadedFiles?: UploadedFile[];

}

/**
 * @interface UTInspectionReport - Model for Ultrasonic Testing (UT) Thickness Survey.
 * Extends BaseInspectionReport with UT-specific CML and Pitting details.
 */
export interface UTInspectionReport extends BaseInspectionReport {
  inspectionMethodType: 'UT';

  // --- Thickness Measurements (CMLs) Tab ---
  // Note: The 'InspectionMeasurement' interface is used here, specifically utilizing the 'cmlId' field.
  measurements: InspectionMeasurement[];

}

/**
 * @interface PTInspectionReport 
 * Extends BaseInspectionReport with PT-specific CML and Pitting details.
 */
export interface PTInspectionReport extends BaseInspectionReport {
  inspectionMethodType: 'PT';

  // --- Thickness Measurements (CMLs) Tab ---
  // Note: The 'InspectionMeasurement' interface is used here, specifically utilizing the 'cmlId' field.
  measurements: InspectionMeasurement[];

}



/**
 * @interface RTInspectionReport - Model for Radiographic Testing (RT) Weld Flaw Assessment.
 * Extends BaseInspectionReport with RT-specific Weld Anomaly and Flaw Sizing data.
 */
export interface RTInspectionReport extends BaseInspectionReport {
  inspectionMethodType: 'RT';

  // --- Flaw Sizing Data Tab ---
  // Note: The 'InspectionMeasurement' interface is used here for flaw dimensions (Length/Depth).
  measurements: InspectionMeasurement[];
}



/**
 * @interface VisualInspectionReport - Model for General Visual Inspection (VI).
 * Uses generalized descriptive fields instead of the repeatable NDT arrays.
 */
export interface VisualInspectionReport extends BaseInspectionReport {
  inspectionMethodType: 'Visual';

  // --- Inspection Findings Tab (Descriptive Anomalies) ---
  partCondition: string; // Condition of the part (general summary)
  
  // --- Measured Data Tab (Single Key Measurements) ---
  minWallThickness: number;
  originalWallThickness: number;
  corrosionRate: number; // Calculated or assumed corrosion rate
  serviceFluid: string;

  // --- Recommendations Tab Specific Fields (Detailed) ---
  urgency: string;
  actions: string[]; // This will store the selected action options (Repair, Monitor, etc.)
  nextInspectionInterval: string;

}