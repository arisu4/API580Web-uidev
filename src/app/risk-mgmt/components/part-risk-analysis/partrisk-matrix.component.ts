/**
 * Risk Matrix
 * 
 * Change History
 * =============
 * 15 Dec, 2025: Calculating Aggregated Future Risk Data for Future
 * 05 Nov, 2025: Support for tabs for different types of COF
 * 20 Oct, 2025: Mark the risk matrix, inspection plan for selected cells
 * 20 Sep, 2025: Removed hard-coded data
 * 11 Sep, 2025: Created
 */
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs'; 

import { lastValueFrom } from 'rxjs';

import { RiskMgmtService } from '../../services/riskmgmt.service';
import { InspectionService } from '../../../inspection-mgmt/services/inspection.service';
import { RiskCell, RiskData, PoFData, CoFData, RiskDefinition } from '../risk-analysis/risk-definition';
import { RiskPageComponent } from './risk-page.component';
import { PartRiskAssessmentDetail } from '../../../core/model/part';

const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));
type CofKeys = 'cof' | 'cofLabelEconomic' | 'cofLabelSafety' | 'cofLabelEnvironment';
type PofKeys = 'currentPofLabel' | 'futurePofLabel';
type RiskKeys = 'currentRiskCategoryEconomic' | 'currentRiskCategorySafety' | 'currentRiskCategoryEnvironment';

@Component({
  selector: 'part-risk-matrix',
  imports: [MatCardModule, MatGridListModule, MatSnackBarModule, MatProgressSpinnerModule, MatTabsModule,
	        MatButtonModule, MatIconModule, CommonModule, RiskPageComponent],
  templateUrl: './partrisk-matrix.component.html',
  styleUrl: './partrisk-matrix.component.scss'
})
export class PartRiskMatrixComponent implements OnInit {
	loading = false;
	
	parts : PartRiskAssessmentDetail[] = [];
	
	riskMatrixData: RiskCell[] = deepClone(RiskDefinition.risks);
	economicRiskData: RiskCell[] = deepClone(RiskDefinition.risks);
	safetyRiskData: RiskCell[] = deepClone(RiskDefinition.risks);
	environmentRiskData: RiskCell[] = deepClone(RiskDefinition.risks);	

	futureEconomicRiskData: RiskCell[] = deepClone(RiskDefinition.risks);
	futureSafetyRiskData: RiskCell[] = deepClone(RiskDefinition.risks);
	futureEnvironmentRiskData: RiskCell[] = deepClone(RiskDefinition.risks);	
	
	// This will hold the aggregated data for the table
	aggregatedRiskDataEconomic: RiskData[] = [];
	aggregatedRiskDataSafety: RiskData[] = [];
	aggregatedRiskDataEnvironment: RiskData[] = [];
	
	aggregatedFutureRiskDataEconomic: RiskData[] = [];
	aggregatedFutureRiskDataSafety: RiskData[] = [];
	aggregatedFutureRiskDataEnvironment: RiskData[] = [];
	
	//aggregatedCoFData: CoFData[] = [];
	aggregatedPoFData: PoFData[] = [];
	
	aggregatedCoFDataEconomic: CoFData[] = [];
	aggregatedCoFDataSafety: CoFData[] = [];
	aggregatedCoFDataEnvironment: CoFData[] = [];

	pofLabels = RiskDefinition.pofLabels;
	cofLabels = RiskDefinition.cofLabels;
	
	// Updated grid columns to be dynamic
	columns: number = 5;
	totalPartsCount : number = 0;
	
	// TO DO: Save in System Configuration Table
	selectedInspectionCells: string[] = ['5A', '5B', '5C', '5D', '5E', '4C', '4D', '4E', '3D', '3E', '2E'];
	
	constructor(private riskService: RiskMgmtService,
				private inspectionService: InspectionService, 
	            private snackBar: MatSnackBar,
				private router: Router) {}
	
	async ngOnInit() {
		this.loadData();
	}
	
	async loadData() {
		this.loading = true;
	
		try {
		  let dbParts = await lastValueFrom(this.riskService.getPartRiskRanking());
		  this.parts = this.riskService.mapParts(dbParts);
	
		  if(this.parts) {
		  	this.totalPartsCount = this.parts.length;
		  }
		  
		  this.calculateRiskCount(this.parts, this.riskMatrixData, 'currentPofLabel', 'cof');
		  this.calculateRiskCount(this.parts, this.economicRiskData, 'currentPofLabel', 'cofLabelEconomic');
		  this.calculateRiskCount(this.parts, this.safetyRiskData, 'currentPofLabel', 'cofLabelSafety');
		  this.calculateRiskCount(this.parts, this.environmentRiskData, 'currentPofLabel', 'cofLabelEnvironment');
		  
		  this.calculateRiskCount(this.parts, this.futureEconomicRiskData, 'futurePofLabel', 'cofLabelEconomic');
		  this.calculateRiskCount(this.parts, this.futureSafetyRiskData, 'futurePofLabel', 'cofLabelSafety');
		  this.calculateRiskCount(this.parts, this.futureEnvironmentRiskData, 'futurePofLabel', 'cofLabelEnvironment');
		  
		  this.aggregatedRiskDataEconomic = this.aggregateData(this.economicRiskData);
		  this.aggregatedRiskDataSafety = this.aggregateData(this.safetyRiskData);
		  this.aggregatedRiskDataEnvironment = this.aggregateData(this.environmentRiskData);

		  this.aggregatedFutureRiskDataEconomic = this.aggregateData(this.futureEconomicRiskData);
		  this.aggregatedFutureRiskDataSafety = this.aggregateData(this.futureSafetyRiskData);
		  this.aggregatedFutureRiskDataEnvironment = this.aggregateData(this.futureEnvironmentRiskData);
		  		  
		  this.aggregatePoFData();
		  
		  this.aggregatedCoFDataEconomic = this.aggregateCoFData(this.economicRiskData);
		  this.aggregatedCoFDataSafety = this.aggregateCoFData(this.safetyRiskData);
		  this.aggregatedCoFDataEnvironment = this.aggregateCoFData(this.environmentRiskData);
		  
		  this.loading = false;
		  
		} catch (error) {
		  console.error('Error loading risk ranking data:', error);
		  this.snackBar.open('Error loading risk ranking data.', 'Close', {
		    duration: 5000,
		    horizontalPosition: 'center',
		    verticalPosition: 'top'
		  });
		} finally {
		  this.loading = false;
		}
	}//loadData()

	
	private calculateRiskCount(parts: PartRiskAssessmentDetail[], riskData : RiskCell[], 
								pofProf: PofKeys, cofProp : CofKeys) : void {
		parts.forEach(part => {
			let riskCell = riskData.find(risk => risk.probability === part[pofProf] 
													&& risk.consequence === part[cofProp]);
			if(riskCell) {
				if(riskCell.risk_count) {
					riskCell.risk_count++;
				} else {
					riskCell.risk_count = 1;
				}
			} else {
				console.error("Invalid pof, cof value for asset:" + JSON.stringify(part));
			}
		});
	}//end calculateRiskCount()
	
	private aggregateData(riskData : RiskCell[]): RiskData[] {
	  let aggregatedRiskData: RiskData[] = [];
		
	  const counts: { [key: string]: number } = {};
	  
	  // Sum counts for each unique risk level
	  riskData.forEach(risk => {
	    counts[risk.risk_level] = (counts[risk.risk_level] ?? 0) + (risk.risk_count ?? 0);
	  });

	  // Transform the object into an array for the table
	  aggregatedRiskData = Object.keys(counts).map(key => ({
	    risk_level: key,
	    count: counts[key],
		riskLevelPercentage : (counts[key]*100) / this.totalPartsCount
	  }));
	  
	  // Define the custom order for the 'risk_level'
	  const riskLevelOrder = [RiskDefinition.RISK_HIGH, RiskDefinition.RISK_MH, RiskDefinition.RISK_MEDIUM,
	  					 RiskDefinition.RISK_LOW];
	  // Sort the array based on the predefined order
	  aggregatedRiskData.sort((a, b) => {
	    const indexA = riskLevelOrder.indexOf(a.risk_level);
	    const indexB = riskLevelOrder.indexOf(b.risk_level);
	    return indexA - indexB;
	  });
	  
	  return aggregatedRiskData;
	}//end aggregateData
	
	private aggregatePoFData(): void {
	  const counts: { [key: string]: number } = {};
	  
	  // Sum counts for each unique probability level
	  this.riskMatrixData.forEach(risk => {
	    counts[risk.probability] = (counts[risk.probability] || 0) + (risk.risk_count ?? 0);
	  });

	  // Transform the object into an array for the table
	  this.aggregatedPoFData = Object.keys(counts).map(key => ({
	    pof_level: key,
	    count: counts[key],
		pofLevelPercentage : (counts[key]*100) / this.totalPartsCount
	  }));	  
	}//end aggregatePoFData()
	
	private aggregateCoFData(riskData : RiskCell[]): CoFData[]  {
	  let aggregatedCoFData : CoFData[] = [];
	  
	  const counts: { [key: string]: number } = {};
	  
	  // Sum counts for each unique risk level
	  riskData.forEach(risk => {
	    counts[risk.consequence] = (counts[risk.consequence] || 0) + (risk.risk_count ?? 0);
	  });

	  // Transform the object into an array for the table
	  aggregatedCoFData = Object.keys(counts).map(key => ({
	    cof_level: key,
	    count: counts[key],
		cofLevelPercentage : (counts[key]*100) / this.totalPartsCount
	  }));
	  
	  // Define the custom order for the 'cof_level'
	  const cofLevelOrder = [RiskDefinition.COF_MAJOR, RiskDefinition.COF_SERIOUS, RiskDefinition.COF_MODERATE,
							 RiskDefinition.COF_MINOR, RiskDefinition.COF_SLIGHT];
	  // Sort the array based on the predefined order
	  aggregatedCoFData.sort((a, b) => {
	    const indexA = cofLevelOrder.indexOf(a.cof_level);
	    const indexB = cofLevelOrder.indexOf(b.cof_level);
	    return indexA - indexB;
	  });
	  
	  return aggregatedCoFData;
	  
	}//end aggregateCoFData
	
	async createInspectionPlan() {
		let partsForInspection: PartRiskAssessmentDetail[] = [];
		this.parts.forEach( part => {
			let cell = part.currentPofCategory + part.cofValue;
			if( this.selectedInspectionCells.includes(cell)) {
				partsForInspection.push(part);
			}
		});
		//alert(partsForInspection.length + " parts seleced for inspection..");
		//alert("Selected parts for inspection:" + JSON.stringify(partsForInspection));
		
		this.loading = true;
		try {
	  	    // Use lastValueFrom to convert the Observable to a Promise
	  	    await lastValueFrom(this.inspectionService.createInspectionPlans(partsForInspection));
	  	    this.snackBar.open('Inspection plan saved successfully! ✅', 'Close', { 
	  	        duration: 5000,
	  	        horizontalPosition: 'center',
	  	        verticalPosition: 'top'
	  	    });
			  
			this.router.navigate(['/inspection/planning'])
	
	  	} catch (error) {
	  	    console.error('Error saving inspection plan data:', error);
	  	    this.snackBar.open('Error saving inspection plan data. Please try again.', 'Close', {
	  	        duration: 5000,
	  	        horizontalPosition: 'center',
	  	        verticalPosition: 'top'
	  	    });
	  	} finally {
	  	    this.loading = false;
	  	}
	}//end createInspectionPlan()

}//end PartRiskMatrixComponent