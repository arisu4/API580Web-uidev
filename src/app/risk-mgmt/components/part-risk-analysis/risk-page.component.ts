/**
 * Reusable Risk Page
 * 
 * Change History
 * =============
 * 05 Nov, 2025: Created
 */
import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

import { RiskUtil } from '../risk-analysis/riskutil';

import {RouterLink} from '@angular/router';

import { RiskCell, RiskData, PoFData, CoFData } from '../risk-analysis/risk-definition';
import { RiskMatrixComponent } from '../risk-analysis/risk-matrix.component';
import { PieChartComponent } from '../../../chart/pie-chart/pie-chart.component'; 

interface ChartData {
  labels: string[];
  data: number[];
  colors: string[];
}

interface RiskChartGroup {
    current: ChartData;
    future: ChartData;
}

type RiskCategory = 'Economic' | 'Safety' | 'Environment';

// Define your risk levels for labels and associated colors
const riskLevels = ['High', 'Medium High', 'Medium', 'Low'];

// Helper function to get colors based on labels
const getRiskColors = (levels: string[]): string[] => {
  return levels.map(level => RiskUtil.getRiskColor(level) || '#CCCCCC');
};

@Component({
  selector: 'risk-page',
  imports: [MatCardModule, MatGridListModule,
	        MatIconModule, CommonModule, RouterLink, RiskMatrixComponent, PieChartComponent],
  templateUrl: './risk-page.component.html',
  styleUrl: './risk-page.component.scss'
})
export class RiskPageComponent implements OnInit {
	@Input() type : string = '';
	@Input() riskData!: RiskCell[]; // The specific risk matrix data for this CoF
	@Input() futureRiskData!: RiskCell[]; // The specific risk matrix data for this CoF

	@Input() selectedCells: string[] = [];
	
	@Input() aggregatedRiskData : RiskData[] = [];
	@Input() aggregatedFutureRiskData : RiskData[] = [];
	@Input() aggregatedCoFData : CoFData[] = [];
	@Input() aggregatedPoFData : PoFData[] = [];
	
	pofCategories = ['5', '4', '3', '2', '1'];
	cofCategories = ['A', 'B', 'C', 'D', 'E'];
	
	// Chart Data Structure
	chartData : RiskChartGroup = { 
	    current: {
	      data: [],
	      labels: riskLevels,
	      colors: getRiskColors(riskLevels)
	    },
	    future: {
	      data: [],
	      labels: riskLevels,
	      colors: getRiskColors(riskLevels)
	    }
	};
			
	constructor(private router: Router) {}
	
	ngOnInit() : void {
		let currentData : number[] = [];
		let futureData : number[] = [];
		
		if(this.aggregatedRiskData) {
			this.aggregatedRiskData.forEach(riskData => {
				currentData.push(riskData.count);
			});
		}
		
		//TBD: Use Future risk data
		if(this.aggregatedFutureRiskData) {
			this.aggregatedFutureRiskData.forEach(riskData => {
				futureData.push(riskData.count);
			});
		}
		
		this.chartData.current.data = currentData;
		this.chartData.future.data = futureData;
	}//end ngOnInit()
	
	getRiskColor(riskLevel: string) {
		return RiskUtil.getRiskColor(riskLevel);
	}

}//end RiskPageComponent