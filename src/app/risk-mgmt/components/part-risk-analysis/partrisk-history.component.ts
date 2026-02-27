/**
 * Asset Risk History
 * 
 * Change History
 * ==============
 * 25 Oct, 2025: Load damange mechanisms
 * 03 Oct, 2025: Updated with details and history tabs
 * 01 Sep, 2025: Created
 * 
 */
import { Component, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';


import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { RiskHistoryEntry, RiskMgmtService } from '../../services/riskmgmt.service';
import { RiskMatrixService } from '../../services/risk-matrix.service';

import { lastValueFrom } from 'rxjs';

import {PofGroupDetail, PartRiskAssessmentDetail} from '../../../core/model/part';
import { RiskUtil } from '../risk-analysis/riskutil';

interface CofRiskRow {
    category: string;
    cof: string;
    currentRisk: string;
    futureRisk: string;
}


@Component({
  selector: 'part-risk-history',
  imports: [MatCardModule, MatTableModule, CommonModule, MatSnackBarModule,
		    MatTabsModule, MatGridListModule,
	        MatButtonModule, MatIconModule, RouterLink
  ],
  templateUrl: './partrisk-history.component.html',
  styleUrl: './partrisk-history.component.scss' 
})
export class PartRiskHistoryComponent implements OnInit {
  displayedColumns: string[] = ['date', 'pof', 'cofEconomic', 'cofSafety', 'cofEnvironment', 'riskLevel',
		'updateReason', 'updatedBy'];
  dataSource = new MatTableDataSource<PartRiskAssessmentDetail>([]);
  tableDataSource = new MatTableDataSource<RiskHistoryEntry>([]);
  linePath: string = '';
  dataPoints: any[] = [];
  
  partName? : string;
  latestAssessmentDate = new Date();
  
  cofRiskDataSource: any[] = []; // Data source for the CoF/Risk Table
  
  latestAssessment?: PartRiskAssessmentDetail;

  
  loading = false;
  private historyData: PartRiskAssessmentDetail[] = [];
  private historyTableData : RiskHistoryEntry[] = [];
  
  constructor(private route: ActivatedRoute,
			  private riskService: RiskMgmtService, 
			  private riskMatrixService: RiskMatrixService,
	          private snackBar: MatSnackBar) {}

  async ngOnInit() {
	const partId = this.route.snapshot.paramMap.get('id');
	if(partId) {
		this.loadHistoryData(partId);    			
	} else {
		console.error("Need part id...");
	}
  }
			  
  async loadHistoryData(partId : string) {	
	this.loading = true;

	try {
	  const rawData = await lastValueFrom(this.riskService.getPartRiskHistory(partId));	
	  //alert("Part history:" + JSON.stringify(rawData));
	  this.historyData = this.parseDates(rawData);
	  
	  this.historyTableData = this.map(this.historyData);
	  
	  if (this.historyData.length === 0) {
	    this.loading = false;
	    this.snackBar.open('No historical risk data found.', 'Close', { duration: 3000 });
	    return;
	  }
	  
	  this.tableDataSource.data = this.historyTableData;
	  this.generateChart();

	  // 2. Load Latest Assessment Detail
	  //const latestEntry = this.historyData[this.historyData.length - 1];
	  const latestEntry = this.historyData[0];
	  this.latestAssessmentDate = latestEntry.assessmentDate;
	  this.latestAssessment = latestEntry;
	  
	  this.createCofDataTable(this.latestAssessment);
	  this.loadDemangeMechanisms(this.latestAssessment);

	  //const latestDetail = await lastValueFrom(this.riskService.getLatestRiskDetail(assetId, latestEntry.assessment_id));
	  //this.latestAssessment = this.parseDatesForDetail(latestDetail);
	  this.partName = this.latestAssessment.partName;
	} catch (error) {
	  console.error('Error loading risk history data:', error);
	  this.snackBar.open('Error loading risk history data.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.loading = false;
	}
  }//end ngOnInit()

  getRiskColor(riskValue: string): string {
    return RiskUtil.getRiskColor(riskValue);
  }
  
  getPofColor(pofValue?: number): string {
	if(pofValue) {
      return RiskUtil.getRiskColor(pofValue.toString());
	}
	return '';
  }

  private generateChart() {
      const riskScoreMap: { [key: string]: number } = {
          'Low': 1, 'Medium': 2, 'Medium High': 3, 'High': 4
      };

      // 1. Extract and filter valid timestamps from historyData
      const validTimestamps = this.historyData
          .map(d => d.assessmentDate?.getTime())
          .filter((timestamp): timestamp is number => typeof timestamp === 'number');

      // 2. Safely determine minDate and maxDate
      //    If validTimestamps is empty, Math.min returns Infinity, Math.max returns -Infinity.
      //    Handle the empty array case gracefully (e.g., if historyData is empty or has no valid dates).
      if (validTimestamps.length === 0) {
          this.dataPoints = [];
          this.linePath = '';
          console.warn("No valid assessment dates found for chart generation.");
          return; // Exit the function if no valid dates exist
      }

      const minDate = Math.min(...validTimestamps);
      const maxDate = Math.max(...validTimestamps);
      const dateRange = maxDate - minDate;

      // Handle the case where minDate equals maxDate (only one point) to prevent division by zero
      const adjustedDateRange = dateRange > 0 ? dateRange : 1; // Use 1 as a placeholder range

      // Map data to SVG coordinates
      this.dataPoints = this.historyData.map(d => {
          // Ensure d.assessmentDate is a valid Date before calling getTime()
          const timestamp = d.assessmentDate instanceof Date && !isNaN(d.assessmentDate.getTime()) 
              ? d.assessmentDate.getTime() 
              : null;

          let x = 10; // Default x position
          if (timestamp !== null) {
              // Calculate x relative to the range
              x = 10 + (timestamp - minDate) / adjustedDateRange * 380;
          }
		  
		  const riskLevel = this.riskMatrixService.getRiskLevel(d.currentRiskCategoryEconomic);

          const riskScore = riskScoreMap[riskLevel] || 0;
          const y = 180 - (riskScore - 1) * 50;

          return { x, y, date: d.assessmentDate, riskLevel: riskLevel };
      });
	  
      // Generate the SVG path string
      this.linePath = this.dataPoints.map((point, i) =>
          `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
      ).join(' ');
  }//end generateChart()
  
  // Add this helper function to your component
  private parseDates(data: PartRiskAssessmentDetail[]): PartRiskAssessmentDetail[] {
    return data.map(entry => ({
      ...entry,
      assessmentDate: new Date(entry.assessmentDate)
    }));
  }

    
  private parseDatesForDetail(detail?: PartRiskAssessmentDetail): PartRiskAssessmentDetail | null {
      // The mock data already has Date objects, but this is good practice for real API calls
	  if(detail) {
	      return {
	        ...detail,
	        assessmentDate: new Date(detail?.assessmentDate ?? ''),
	        nextReassessmentDate: new Date(detail?.nextReassessmentDate ?? ''),
	        pofGroups: detail.pofGroups.map(group => ({
	          ...group,
	          inspectionDate: group.inspectionDate ? new Date(group.inspectionDate ?? '') : null
	        }))
	      };
	  }
	  
	  return null;
    }
	
  /** Converts Risk Level string to a hex color for SVG data points. */
  getRiskHexColor(riskLevel: string): string {
    const colorMap: { [key: string]: string } = {
      'High': '#dc2626', // Red 600
      'Medium High': '#ea580c', // Orange 600
      'Medium': '#ca8a04', // Yellow 600
      'Low': '#16a34a', // Green 600
    };
    return colorMap[riskLevel] || '#9ca3af';
  }
  
  createCofDataTable(detail?: PartRiskAssessmentDetail) {
	if(detail) {
		const cofRiskDataSource : CofRiskRow[] = [
		    { 
				category: 'Economic', 
				cof: detail.cofEconomic,
				currentRisk: detail.currentRiskCategoryEconomic,
				futureRisk: detail.futureRiskCategoryEconomic
			},
		    { 
				category: 'Safety',
				cof: detail.cofSafety,
				currentRisk: detail.currentRiskCategorySafety,
				futureRisk: detail.futureRiskCategorySafety
			},
		    { 
				category: 'Environment',
				cof: detail.cofEnvironment,
				currentRisk: detail.currentRiskCategoryEnvironment,
				futureRisk: detail.futureRiskCategoryEnvironment
			}
		];
		this.cofRiskDataSource = [...cofRiskDataSource]; 
	}
  }//end createCofDataTable()
  
  // To be deleted. Add mock damage mechanisms
  async loadDemangeMechanisms(detail?: PartRiskAssessmentDetail) {	
	if(detail) {
		try {
			const damageGroups = await lastValueFrom(this.riskService.getDamangeMechanisms(detail.riskAssessmentId));
			detail.pofGroups = damageGroups;	
		} catch (error) {
			  console.error('Error loading damage groups for assessments:', error);
		}
	}
  }//end loadDamageMechanisms
  
  //Map to history table entry
  map(historyData : PartRiskAssessmentDetail[]) : RiskHistoryEntry[] {
	let historyTableList : RiskHistoryEntry[] = [];
	
	historyData.forEach(partDetails => {		
		let historyEntry : RiskHistoryEntry = {
			date: partDetails.assessmentDate,
			partRisk : this.riskService.mapPart(partDetails)			
		};
		
		historyTableList.push(historyEntry);
	});
	
	return historyTableList;
  }
    
}//end PartRiskHistoryComponent
