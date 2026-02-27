/**
 * Risk Matrix
 * 
 * Change History
 * =============
 * 20 Sep, 2025: Removed hard-coded data
 * 11 Sep, 2025: Created
 */
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';

import {RouterLink} from '@angular/router';

import { lastValueFrom } from 'rxjs';

import { RiskMgmtService } from '../../services/riskmgmt.service';
import { RiskCell, RiskDefinition } from '../risk-analysis/risk-definition';
import { Asset, DBAsset } from '../../../core/model/asset';

import { RiskUtil } from '../risk-analysis/riskutil';

interface RiskData {
  risk_level: string;
  count: number;
  riskLevelPercentage : number;
}

interface PoFData {
  pof_level: string;
  count: number;
  pofLevelPercentage : number;
}

interface CoFData {
  cof_level: string;
  count: number;
  cofLevelPercentage : number;
}

@Component({
  selector: 'asset-risk-matrix',
  imports: [MatCardModule, MatGridListModule, MatSnackBarModule, MatProgressSpinnerModule, 
	        CommonModule, RouterLink],
  templateUrl: './assetrisk-matrix.component.html',
  styleUrl: './assetrisk-matrix.component.scss'
})
export class AssetRiskMatrixComponent implements OnInit {
	loading = false;

	riskMatrixData : RiskCell[] =  JSON.parse(JSON.stringify(RiskDefinition.risks));
	
	// This will hold the aggregated data for the table
	aggregatedRiskData: RiskData[] = [];
	aggregatedCoFData: CoFData[] = [];
	aggregatedPoFData: PoFData[] = [];

	pofLabels = RiskDefinition.pofLabels;
	cofLabels = RiskDefinition.cofLabels;

	// Updated grid columns to be dynamic
	columns: number = 5;
	totalAssetCount : number = 0;
	
	constructor(private riskService: RiskMgmtService, 
	            private snackBar: MatSnackBar) {}
	
	async ngOnInit() {
		this.loadData();
	}
	
	async loadData() {
		this.loading = true;
	
		try {
		  let dbAssets = await lastValueFrom(this.riskService.getAssetRiskRanking());
		  let assets = RiskUtil.map(dbAssets);
	
		  if(assets) {
		  	this.totalAssetCount = assets.length;
		  }
		  
		  this.calculateRiskCount(assets);
		  
		  this.aggregateData();
		  this.aggregatePoFData();
		  this.aggregateCoFData();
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

	
    getRiskColor(riskLevel: string) {
    	return RiskUtil.getRiskColor(riskLevel);
  	}
	
	private calculateRiskCount(assets: Asset[]) : void {
		assets.forEach(asset => {
			let riskCell = this.riskMatrixData.find(risk => risk.probability === asset.pof 
													&& risk.consequence === asset.cof);
			if(riskCell) {
				if(riskCell.risk_count) {
					riskCell.risk_count++;
				} else {
					riskCell.risk_count = 1;
				}
			} else {
				console.error("Invalid pof, cof value for asset:" + JSON.stringify(asset));
			}
		});
	}//end calculateRiskCount()
	
	private aggregateData(): void {
	  const counts: { [key: string]: number } = {};
	  
	  // Sum counts for each unique risk level
	  this.riskMatrixData.forEach(risk => {
	    counts[risk.risk_level] = (counts[risk.risk_level] ?? 0) + (risk.risk_count ?? 0);
	  });

	  // Transform the object into an array for the table
	  this.aggregatedRiskData = Object.keys(counts).map(key => ({
	    risk_level: key,
	    count: counts[key],
		riskLevelPercentage : (counts[key]*100) / this.totalAssetCount
	  }));
	  
	  // Define the custom order for the 'risk_level'
	  const riskLevelOrder = [RiskDefinition.RISK_HIGH, RiskDefinition.RISK_MH, RiskDefinition.RISK_MEDIUM,
	  					 RiskDefinition.RISK_LOW];
	  // Sort the array based on the predefined order
	  this.aggregatedRiskData.sort((a, b) => {
	    const indexA = riskLevelOrder.indexOf(a.risk_level);
	    const indexB = riskLevelOrder.indexOf(b.risk_level);
	    return indexA - indexB;
	  });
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
		pofLevelPercentage : (counts[key]*100) / this.totalAssetCount
	  }));	  
	}//end aggregatePoFData()
	
	private aggregateCoFData(): void {
	  const counts: { [key: string]: number } = {};
	  
	  // Sum counts for each unique risk level
	  this.riskMatrixData.forEach(risk => {
	    counts[risk.consequence] = (counts[risk.consequence] || 0) + (risk.risk_count ?? 0);
	  });

	  // Transform the object into an array for the table
	  this.aggregatedCoFData = Object.keys(counts).map(key => ({
	    cof_level: key,
	    count: counts[key],
		cofLevelPercentage : (counts[key]*100) / this.totalAssetCount
	  }));
	  
	  // Define the custom order for the 'cof_level'
	  const cofLevelOrder = [RiskDefinition.COF_MAJOR, RiskDefinition.COF_SERIOUS, RiskDefinition.COF_MODERATE,
							 RiskDefinition.COF_MINOR, RiskDefinition.COF_SLIGHT];
	  // Sort the array based on the predefined order
	  this.aggregatedCoFData.sort((a, b) => {
	    const indexA = cofLevelOrder.indexOf(a.cof_level);
	    const indexB = cofLevelOrder.indexOf(b.cof_level);
	    return indexA - indexB;
	  });
	  
	}//end aggregateCoFData

}