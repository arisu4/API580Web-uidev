/**
 * Risk Matrix Definition
 * 
 * Change History
 * =============
 * 19 Sep, 2025: Created
 */
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';

import { PofCategory, CofCategory, RiskLevel } from '../../../core/model/risk-model';
import { Observable } from 'rxjs';

import { RiskMatrixService } from '../../services/risk-matrix.service';
import { RiskCell, RiskDefinition } from './risk-definition';

import { RiskUtil } from './riskutil';

interface PoFData {
  pof_level: string;
  description : string;
}

interface CoFData {
  cof_level: string;
  ecoDesc : string;
  safetyDesc : string;
  envDesc : string;
}

@Component({
  selector: 'asset-risk-matrix',
  imports: [MatCardModule, MatGridListModule, MatSnackBarModule, MatProgressSpinnerModule, 
	        CommonModule],
  templateUrl: './risk-matrixdef.component.html',
  styleUrl: './risk-matrixdef.component.scss'
})
export class RiskMatrixDefinitionComponent implements OnInit {
	loading = false;

	riskMatrixData : RiskCell[] =  JSON.parse(JSON.stringify(RiskDefinition.risks));
	
	// Expose the observables to the template using the async pipe
  	pofCategories$: Observable<PofCategory[]>;
  	cofCategories$: Observable<CofCategory[]>;
  	riskLevels$: Observable<RiskLevel[]>;
	
	// This will hold the aggregated data for the table
	aggregatedCoFData: CoFData[] = [];
	aggregatedPoFData: PoFData[] = [];

	pofLabels = RiskDefinition.pofLabels;
	cofLabels = RiskDefinition.cofLabels;
	
	// TO BE REPLACED BY DB Values
	public static readonly PofDescriptionMap: ReadonlyMap<string, string> = new Map<string, string>([
	    [RiskDefinition.POF_REMOTE, 'It is highly remote that an incident will occur. (<0.0001)'],
	    [RiskDefinition.POF_UNLIKELY, 'A rare combination of factors would be required for an incident to occur. (0.0001 to < 0.001)'],
	    [RiskDefinition.POF_POSSIBLE, 'An incident is unlikely to occur unless additional hazards are introduced. (0.001 to < 0.01)'],
	    [RiskDefinition.POF_LIKELY, 'It is likely an incident will occur. (0.01 to < 0.1)'],
	    [RiskDefinition.POF_VERY_LIKELY, 'It is almost inevitable that an incident will occur. (0.1 to < 1)']
	  ]);
	  
	public static readonly CofDescriptionEcoMap: ReadonlyMap<string, string> = new Map<string, string>([
	      [RiskDefinition.COF_SLIGHT, '< USD 50K or downtime < 2 hours'],
	      [RiskDefinition.COF_MINOR, 'USD 50K to 200K or downtime 2 to 4 hours'],
	      [RiskDefinition.COF_MODERATE, 'USD 200K to 1M or downtime 4 hours to 2 days'],
	      [RiskDefinition.COF_SERIOUS, 'USD 1M to 5M or downtime 2 to 12 days'],
	      [RiskDefinition.COF_MAJOR, '> USD 5M  or downtime > 12 days']
	    ]);

		
	public static readonly CofDescriptionSafetyMap: ReadonlyMap<string, string> = new Map<string, string>([
		[RiskDefinition.COF_SLIGHT, 'First Aid'],
		[RiskDefinition.COF_MINOR, 'Medical Treatment / Restricted Work Case'],
		[RiskDefinition.COF_MODERATE, 'Serious Injury'],
		[RiskDefinition.COF_SERIOUS, 'Serious Injury with possible permanent disability'],
		[RiskDefinition.COF_MAJOR, 'Fatality or multiple severe casualties']
	  ]);
		  
	public static readonly CofDescriptionEnvMap: ReadonlyMap<string, string> = new Map<string, string>([
		[RiskDefinition.COF_SLIGHT, 'Spill contained onboard (within bunds)'],
		[RiskDefinition.COF_MINOR, 'Spill contained onboard (bunds overfilled)'],
		[RiskDefinition.COF_MODERATE, 'Overboard Spill < 10 barrels'],
		[RiskDefinition.COF_SERIOUS, 'Overboard Spill 10 to 100 barrels'],
		[RiskDefinition.COF_MAJOR, 'Overboard Spill > 100 barrels']
	  ]);


	// Updated grid columns to be dynamic
	columns: number = 5;
	
	constructor(private riskMatrixService: RiskMatrixService, 
	            private snackBar: MatSnackBar) {
		this.pofCategories$ = this.riskMatrixService.pofCategories$;
    	this.cofCategories$ = this.riskMatrixService.cofCategories$;
    	this.riskLevels$ = this.riskMatrixService.riskLevels$;
	}
	
	async ngOnInit() {
		this.loadData();
	}
	
	async loadData() {
		this.loading = true;
	
		try {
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
			
	private aggregatePoFData(): void {
	  // Define the custom order for the 'risk_level'
	  const pofLevelOrder = [RiskDefinition.POF_VERY_LIKELY, RiskDefinition.POF_LIKELY, RiskDefinition.POF_POSSIBLE,
	  					 RiskDefinition.POF_UNLIKELY, RiskDefinition.POF_REMOTE];
	  pofLevelOrder.forEach(order => {
		this.aggregatedPoFData.push({
			pof_level: order,
			description : RiskMatrixDefinitionComponent.PofDescriptionMap.get(order) ?? 'NA'
		});
	  });
	}//end aggregatePoFData()
	
	private aggregateCoFData() : void {
	  // Define the custom order for the 'cof_level'
	  const cofLevelOrder = [RiskDefinition.COF_MAJOR, RiskDefinition.COF_SERIOUS, RiskDefinition.COF_MODERATE,
							 RiskDefinition.COF_MINOR, RiskDefinition.COF_SLIGHT];
	 
	  cofLevelOrder.forEach(order => {
		this.aggregatedCoFData.push({
			cof_level: order,
			ecoDesc : RiskMatrixDefinitionComponent.CofDescriptionEcoMap.get(order) ?? 'NA',
			safetyDesc: RiskMatrixDefinitionComponent.CofDescriptionSafetyMap.get(order) ?? 'NA',
			envDesc: RiskMatrixDefinitionComponent.CofDescriptionEnvMap.get(order) ?? 'NA'
		});
	  });
	  
	}//end aggregateCoFData

}