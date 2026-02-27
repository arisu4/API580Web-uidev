/**
 * Asset Risk History
 * 
 * Change History
 * ==============
 * 01 Sep, 2025: Created
 * 
 */
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule, NgStyle } from '@angular/common';

import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { RiskHistoryEntry, RiskMgmtService } from '../../services/riskmgmt.service';

import { lastValueFrom } from 'rxjs';

import { RiskUtil } from '../risk-analysis/riskutil';

@Component({
  selector: 'asset-risk-history',
  standalone: true,
  imports: [MatCardModule, MatTableModule, CommonModule, NgStyle, MatSnackBarModule,],
  templateUrl: './assetrisk-history.component.html',
  styleUrl: './assetrisk-history.component.scss' 
})
export class AssetRiskHistoryComponent implements OnInit {
  displayedColumns: string[] = ['date', 'pof', 'cof', 'riskLevel'];
  dataSource = new MatTableDataSource<RiskHistoryEntry>([]);
  linePath: string = '';
  dataPoints: any[] = [];
  
  loading = false;
  private historyData: RiskHistoryEntry[] = [];
  
  constructor(private route: ActivatedRoute,
			  private riskService: RiskMgmtService, 
	          private snackBar: MatSnackBar) {}

  async ngOnInit() {
	const assetId = this.route.snapshot.paramMap.get('id');
	if(assetId) {
		this.loadHistoryData(assetId);    			
	} else {
		console.error("Need asset id...");
	}
  }
			  
  async loadHistoryData(assetId : string) {	
	this.loading = true;

	try {
	  const rawData = await lastValueFrom(this.riskService.getAssetRiskHistory(assetId));
	  // Parse the date strings into Date objects
	  this.historyData = this.parseDates(rawData);

	  this.dataSource.data = this.historyData;
	  this.generateChart();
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

  private generateChart() {
    const riskScoreMap: { [key: string]: number } = {
      'Low': 1, 'Medium': 2, 'High': 3, 'Extreme': 4
    };

    const minDate = Math.min(...this.historyData.map(d => d.date.getTime()));
    const maxDate = Math.max(...this.historyData.map(d => d.date.getTime()));
    const dateRange = maxDate - minDate;

    // Map data to SVG coordinates
    this.dataPoints = this.historyData.map(d => {
      const x = 10 + (d.date.getTime() - minDate) / dateRange * 380;
      const riskScore = riskScoreMap[d.partRisk.riskLevel] || 0;
      const y = 180 - (riskScore - 1) * 50;
      return { x, y, date: d.date, riskLevel: d.partRisk.riskLevel };
    });

    // Generate the SVG path string
    this.linePath = this.dataPoints.map((point, i) =>
      `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');
  }
  
  // Add this helper function to your component
  private parseDates(data: RiskHistoryEntry[]): RiskHistoryEntry[] {
    return data.map(entry => ({
      ...entry,
      date: new Date(entry.date)
    }));
  }
  
}
