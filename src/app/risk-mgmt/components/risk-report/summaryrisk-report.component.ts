/**
 * Consolidated Risk Report for all assets
 * 
 * Change History
 * ==============
 * 03 Sep, 2025: Placeholder created
 */
// src/app/risk-mgmt/components/risk-report/risk-report.component.ts

import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { RiskMgmtService } from '../../services/riskmgmt.service';
import { lastValueFrom } from 'rxjs';

// Import the Highcharts library and the standalone component
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent, ChartConstructorType  } from 'highcharts-angular';

import { PartRiskReportItem } from '../../services/riskmgmt.service';
import { PartRiskAssessment } from 'src/app/core/model/part';

@Component({
  selector: 'risk-report',
  standalone: true,
  imports: [
	RouterLink,
	
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatGridListModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatPaginatorModule,
    MatSortModule,
	MatProgressSpinnerModule,
	MatSnackBarModule,
    HighchartsChartComponent
  ],
  templateUrl: './summaryrisk-report.component.html',
  styleUrls: ['./summaryrisk-report.component.scss'],
})
export class SummaryRiskReportComponent implements OnInit {
  loading = false;

  // Table data source and columns
  dataSource: PartRiskReportItem[] = [];
  displayedColumns: string[] = ['partId', 'partName', 'pof', 'cof', 'riskScore', 'recommendedAction'];
  
  // Highcharts library reference and chart options
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  
  // Optional properties from the Highcharts-angular docs
  chartConstructor: ChartConstructorType = 'chart';
  updateFlag: boolean = false;
  oneToOneFlag: boolean = true;
  
  constructor(private riskService: RiskMgmtService, 
              private snackBar: MatSnackBar) {}

  
  async ngOnInit() {
	this.loading = true;

	try {
	  let risks = await lastValueFrom(this.riskService.getPartRiskRanking());
	  this.dataSource = this.map(risks);
	  this.setupRiskChart();
	} catch (error) {
	  console.error('Error loading risk report data:', error);
	  this.snackBar.open('Error loading risk report data.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.loading = false;
	}

  }

  setupRiskChart(): void {
    this.chartOptions = {
      chart: { type: 'scatter' },
      title: { text: 'API 580 Risk Matrix' },
      xAxis: { title: { text: 'Probability of Failure (POF)' } },
      yAxis: { title: { text: 'Consequence of Failure (COF)' } },
      series: [{
        name: 'Assets',
        type: 'scatter',
        data: this.dataSource.map(item => ({
          x: item.pof,
          y: item.cof,
          name: item.partName,
          custom: {
            assetId: item.partId,
            riskScore: item.riskScore
          }
        })),
        tooltip: {
          headerFormat: '<b>{series.name}</b><br>',
          pointFormat: 'Asset: {point.name}<br>POF: {point.x}<br>COF: {point.y}<br>Risk: {point.custom.riskScore}',
        },
      }],
    };
  }
  
  map(riskItems : PartRiskAssessment[]) : PartRiskReportItem[] {
	let items : PartRiskReportItem[] = [];
	
	riskItems.forEach(item  => {
		let reportItem = {
			partId: item.partId, 
			partName: item.partName, 
			pof: item.currentPof, 
			cof: item.cofEconomic.charCodeAt(0) - 'A'.charCodeAt(0), 
			riskScore: 0.72, 
			damageMechanisms: ['Corrosion Under Insulation'], 
			recommendedAction: 'Immediate inspection'
		};
		items.push(reportItem);
	});
	return items; 
  }//end map()
  
  
}//end SummaryRiskReport