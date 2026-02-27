/**
 * Risk management related service calls
 * 
 * Change history
 * ===============
 * 11 Sep, 2025: Using environment variable to get the API url
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

import { RiskMatrixService } from './risk-matrix.service';

import { DBAsset } from '../../core/model/asset';
import { Part, PofGroupDetail, PartRiskAssessment, PartRiskAssessmentDetail } from '../../core/model/part';

export interface RiskHistoryEntry {
  date: Date;
  partRisk : PartRiskAssessmentDetail;
}

export interface AssetRiskReport {
  reportNo: string;
  dateOfAssessment: Date;
  riskAnalyst: string;
  assetName: string;
  assetId: string;
  refInspectionReportNo: string;
  initialPoF: string;
  initialCoF: string;
  initialRiskScore: number;
  updatedPoF: string;
  updatedCoF: string;
  finalRiskScore: number;
  pofBasis: string;
  cofBasis: string;
  mitigationActions: string;
  justification: string;
  revisedInspectionInterval: string;
  approver: string;
}

export interface AssetRiskReportItem {
  assetId: number;
  assetName: string;
  pof: number;
  cof: number;
  riskScore: number;
  damageMechanisms: string[];
  recommendedAction: string;
}

export interface PartRiskReportItem {
  partId: number;
  partName: string;
  pof: number;
  cof: number;
  riskScore: number;
  damageMechanisms: string[];
  recommendedAction: string;
}

export interface InspectionRequest {
  id: number;
  name: string;
  description: string;
  facilityName: string;
  status: 'PENDING' | 'In Progress' | 'Completed' | 'Failed';
  progress: number;
  initiatedBy : string;
  initiatedOn : Date;
}

export interface RiskTableElement {
  systemProcessUnit: string;
  corrosionCircuit: string;
  assetTagId: string;
  part: string;
  [key: string]: any; // Allows dynamic risk properties (pof, cof, etc.)
}


@Injectable({
  providedIn: 'root'
})
export class RiskMgmtService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/ra`;
  riskMatrixService = inject(RiskMatrixService);

  constructor(private http: HttpClient) { }

  initiatePreInspection(request: InspectionRequest): Observable<void> {
   	return this.http.post<void>(this.apiUrl + "/preinspection", request);
  }
  
  getPreInspectionRequests(): Observable<InspectionRequest[]> {
  	return this.http.get<InspectionRequest[]>(this.apiUrl + "/preinspection");
  }

  getPreInspectionRequestDetails(id : number): Observable<InspectionRequest> {
  	return this.http.get<InspectionRequest>(this.apiUrl + "/preinspection/" + id);
  }
   
  getAssetRiskHistory(assetId: string): Observable<RiskHistoryEntry[]> {
  	return this.http.get<RiskHistoryEntry[]>(this.apiUrl + "/risk-assessment/assets/" + assetId);
  }
  
  getPartRiskHistory(partId: string): Observable<PartRiskAssessmentDetail[]> {
  	return this.http.get<PartRiskAssessmentDetail[]>(this.apiUrl + "/risk-assessment/parts/" + partId);
  }
  
  // Get damage group list for the specific part risk assessment
  getDamangeMechanisms(assessmentId: number): Observable<PofGroupDetail[]> {
    	return this.http.get<PofGroupDetail[]>(this.apiUrl + "/part-damage-groups/" + assessmentId);
  }
  
  getAssetRiskRanking(): Observable<DBAsset[]> {
  	return this.http.get<DBAsset[]>(this.apiUrl + "/risk-assessment/assets");
  }

  getPartRiskRanking(): Observable<PartRiskAssessment[]> {
  	return this.http.get<PartRiskAssessment[]>(this.apiUrl + "/risk-assessment/parts");
  }

  getRiskSummaryReport(): Observable<PartRiskReportItem[]> {
  	return this.http.get<PartRiskReportItem[]>(this.apiUrl + "/report");
  }
  
  /**
   * API to save the updated risk ranking data.
   * @param updatedAssets The list of assets with updated risk scores.
   */
  saveAssetRiskRanking(updatedAssets: DBAsset[]): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/risk-assessment/save-asset-ranking`, updatedAssets);
  }

  savePartRiskRanking(updatedParts: PartRiskAssessmentDetail[]): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/risk-assessment/parts/save-list`, updatedParts);
  }
  
  // Get consolidated risk data
  getRiskData(): Observable<RiskTableElement[]> {
          return this.http.get<RiskTableElement[]>(this.apiUrl + '/risktable').pipe(
              // Map the keys from the backend to ensure consistency if necessary, 
              // but for simplicity, we assume backend keys match the RiskElement interface.
              map(data => data)
          );
  }

	// Utility functions
	
	mapParts(parts : PartRiskAssessment[]) {
		let result :PartRiskAssessmentDetail[] = [];
		parts.forEach(part => {
			result.push(this.mapPart(part));
		});	
		return result;
	}//end map parts
	
	mapPart(part : PartRiskAssessment) : PartRiskAssessmentDetail {
		let pofLabel = this.riskMatrixService.getPofCategory(part.currentPofCategory);
		let futurePofLabel = this.riskMatrixService.getPofCategory(part.futurePofCategory);
		
		// Use the dominant value for cof
		let cof = part.cofEconomic;
		let cofType = 'Economic';
		
		let risk = part.currentRiskCategoryEconomic;
		if( part.cofSafety > cof ) {
			cof = part.cofSafety;
			risk = part.currentRiskCategorySafety;
			cofType = 'Safety';
		}
		if( part.cofEnvironment > cof ) {
			cof = part.cofEnvironment;
			risk = part.currentRiskCategoryEnvironment;
			cofType = 'Environment';
		}
		
		let cofCat = this.riskMatrixService.getCofCategory(cof);
		let riskLevel = this.riskMatrixService.getRiskLevel(risk);
		
		let dto : PartRiskAssessmentDetail = {
			...part, // Copies all fields from PartRiskAssessment
		  currentPofLabel: pofLabel,
		  futurePofLabel: futurePofLabel,
		  
		  cofLabelEconomic: this.riskMatrixService.getCofCategory(part.cofEconomic),
		  cofLabelSafety: this.riskMatrixService.getCofCategory(part.cofSafety),
		  cofLabelEnvironment: this.riskMatrixService.getCofCategory(part.cofEnvironment),
		  
		  currentRiskLabelEconomic : this.riskMatrixService.getRiskLevel(part.currentRiskCategoryEconomic),
		  currentRiskLabelSafety : this.riskMatrixService.getRiskLevel(part.currentRiskCategorySafety),
		  currentRiskLabelEnvironment : this.riskMatrixService.getRiskLevel(part.currentRiskCategoryEnvironment),
		  
		  cof: cofCat,
		  cofValue: cof,
		  cofType : cofType,
		  riskLevel: riskLevel
		};
		
		return dto;
	}//end map part

	/**
	 * Upload historical risk assessment data from Excel file
	 * 
	 * @param file The Excel file to upload
	 * @returns Observable with upload response details
	 */
	uploadHistoricalData(file: File): Observable<any> {
		const formData = new FormData();
		formData.append('file', file);

		return this.http.post(`${this.apiUrl}/historical-data/upload`, formData);
	}
	
}
