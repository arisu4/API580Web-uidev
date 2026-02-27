/**
 * Cost Analysis Component
 * 
 * Change History
 * ===============
 * 02 Jan, 2026: What id analysis, optimization
 * 32 Dec, 2025: Created
*/
import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table'; // <--- IMPORT THIS
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { SelectionModel } from '@angular/cdk/collections';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { lastValueFrom } from 'rxjs';

import { RiskMgmtService } from 'src/app/risk-mgmt/services/riskmgmt.service';
import { RBICostService } from '../../services/risk-cost.service';
import { PartRiskAssessment } from '../../../core/model/part';

import * as Highcharts from 'highcharts'; // Import Highcharts core
import { HighchartsChartComponent, ChartConstructorType  } from 'highcharts-angular';


interface PartRiskAnalysisItem {
  id: number | string;
  partName: string;
  pof: number;
  pofCategory: number,
  cofEconomic : string;
  cofEconomicCost: number;
  maxWallLoss?: number;
  inspectionCost: number;
  netAvoidedLoss : number;
}

interface OptimizationPoint {
  budget: number;
  gain: number;
  efficiency: number;
  assetName: string;
}

@Component({
  selector: 'risk-cost-analysis',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatCardModule, MatIconModule, FormsModule, ReactiveFormsModule,
    MatTooltipModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule,
	MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule,
	HighchartsChartComponent
  ],
  templateUrl: './cost-analysis.component.html',
  styleUrls: ['./cost-analysis.component.scss']
})
export class CostAnalysisComponent implements OnInit {
  loading = false;
  
  // Define columns for the table
  displayedColumns: string[] = ['select', 'partName', 'pof', 'cof', 'cofCost', 'taskCost', 'netAvoidedLoss'];

  // 1. Fixed: Class reference for MatTableDataSource
  dataSource = new MatTableDataSource<PartRiskAnalysisItem>([]);
  
  selection = new SelectionModel<PartRiskAnalysisItem>(true, []);

  totalRiskExposure = 0;
  totalPostInspectionRisk = 0;
  totalBudgetRequired = 0;
  netAvoidedLoss = 0;
  budgetLimit: number = 50000;
  
  // The threshold for filtering high-consequence assets
  minCofThreshold: number = 0; 

  // The form control for the Risk Level dropdown
  riskFilter = new FormControl<string[]>([]);
  
  Highcharts: typeof Highcharts = Highcharts; // Reference to Highcharts
  chartOptions: Highcharts.Options = {}; // Chart configuration object
  // Optional properties from the Highcharts-angular docs
  chartConstructor: ChartConstructorType = 'chart';
  updateFlag: boolean = false;
  oneToOneFlag: boolean = true;

  
  constructor(private riskService: RiskMgmtService, 
			  private rbiCostService: RBICostService,
			private snackBar: MatSnackBar) {}

  async ngOnInit() {
	  // 1. Set up the listener FIRST
	  this.selection.changed.subscribe(() => {
	    //alert('Selection changed event received');
	    this.calculateSummaryTotals();
	  });
	  
      await this.loadData();
  }

  async loadData() {
    this.loading = true;
    try {
	  // 1. Fetch both the parts and the CoF cost lookup table simultaneously
      const [parts, cofLookupMap, inspectionCostMap] = await Promise.all([
        lastValueFrom(this.riskService.getPartRiskRanking()),
        lastValueFrom(this.rbiCostService.getCofCostMap()),
		lastValueFrom(this.rbiCostService.getCostMap())
      ]);

      // 2. Pass the map into the revised mapping method
      const mappedData = this.mapParts(parts, cofLookupMap, inspectionCostMap);
      
      this.dataSource.data = mappedData;
      this.calculateSummaryTotals();
	  
	  this.renderOptimizationChart();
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
  }//end loadData()
  
  calculateSummaryTotals() {
    // Reset everything to start fresh
    this.totalRiskExposure = 0;
    this.totalBudgetRequired = 0;
    this.netAvoidedLoss = 0;

    // 2. Calculate impact based on user selection
    if (this.selection.hasValue()) {
      // What-If Mode: Only sum what the user has checked
      this.selection.selected.forEach((part) => {
        this.totalBudgetRequired += (part.inspectionCost || 0);
        this.netAvoidedLoss += this.getPartNetAvoidedLoss(part);
		this.totalRiskExposure += this.getPartRisk(part);
      });
    } else {
      this.dataSource.data.forEach((part) => {
        this.totalBudgetRequired += (part.inspectionCost || 0);
        this.netAvoidedLoss += this.getPartNetAvoidedLoss(part);
		this.totalRiskExposure += this.getPartRisk(part);
      });
    }
  }//end calculateSummaryTotals()

  getPartRisk(part: PartRiskAnalysisItem): number {
    return (part.cofEconomicCost || 0) * part.pof;
  }

  
  /**
   * Calculates the Net Avoided Loss for a specific row.
   * Matches your UI logic: (Risk * 75% Effectiveness) - Cost
   */
  getPartNetAvoidedLoss(element: PartRiskAnalysisItem): number {
    const risk = element.pof * element.cofEconomicCost;
    const avoidedRisk = risk * 0.75; // Assuming 75% risk reduction via inspection
    return avoidedRisk - element.inspectionCost;
  }
  
  /**
   * Maps raw risk data to analysis items, performing a lookup for Economic Cost 
   * based on the CoF Category (A, B, C, etc.)
   */
  mapParts(parts: PartRiskAssessment[], cofLookup: Map<string, number>, 
    				inspectionCostMap: Map<string, number>): PartRiskAnalysisItem[] {
    return parts.map(part => {
      const economicCost = cofLookup.get(part.cofEconomic) || 0;
      // Get cost from the map we pre-filled
      const inspectionCost = inspectionCostMap.get(part.inspectionPlanRecommended) || 0;

      return {
        id: part.partId,
        partName: part.partName || 'Unknown Asset',
        pof: part.currentPof,
        pofCategory: part.currentPofCategory,
        cofEconomic: part.cofEconomic,
        cofEconomicCost: economicCost,
        inspectionCost: inspectionCost,
		netAvoidedLoss: (part.currentPof * 0.75) - inspectionCost
      };
    });
  }//end mapParts()  
  
  generateOptimizedPlan() {
    // 1. Get all assets that meet your basic "High Impact" criteria
    const candidates = this.dataSource.data.filter(part => 
      part.pof >= 3 || part.cofEconomicCost >= this.minCofThreshold
    );

    // 2. Sort by Efficiency Ratio: (Avoided Loss / Cost)
    // Higher ratio means better "Bang for your Buck"
    const rankedCandidates = candidates.sort((a, b) => {
      const ratioA = this.getPartNetAvoidedLoss(a) / a.inspectionCost;
      const ratioB = this.getPartNetAvoidedLoss(b) / b.inspectionCost;
      return ratioB - ratioA; 
    });

    // 3. Fill the "Bucket"
    const optimizedPlan: PartRiskAnalysisItem[] = [];
    let spentSoFar = 0;

    for (const part of rankedCandidates) {
      // Only add if it's profitable AND fits in the remaining budget
      if (this.getPartNetAvoidedLoss(part) > 0 && (spentSoFar + part.inspectionCost) <= this.budgetLimit) {
        optimizedPlan.push(part);
        spentSoFar += part.inspectionCost;
      }
    }

    this.highlightSuggestedActions(optimizedPlan); 
  }

  highlightSuggestedActions(optimizedParts: PartRiskAnalysisItem[]): void {
    // 1. Clear existing selection
    this.selection.clear();

    // 2. Select the high-benefit parts programmatically
    optimizedParts.forEach(part => this.selection.select(part));

    // 3. APPLY FILTER: Only show the selected IDs in the table
    const selectedIds = optimizedParts.map(p => p.id);
    
    this.dataSource.filterPredicate = (data: PartRiskAnalysisItem) => {
      return selectedIds.includes(data.id);
    };

    // Trigger the table update
    this.dataSource.filter = 'optimization-mode-' + Math.random();

    // 4. Recalculate totals based on this view
    this.calculateSummaryTotals();

    this.snackBar.open(
      `Showing ${optimizedParts.length} optimized suggestions.`, 
      'Reset View', 
      { duration: 5000 }
    ).onAction().subscribe(() => {
      this.resetPlan(); // Method to go back to full list
    });
  }  

  /**
   * Filter logic for the toolbar
   */
  applyFilters(): void {
    const selectedRiskLevels = this.riskFilter.value as string[]; // e.g., ['5', '4']
    
    this.dataSource.filterPredicate = (data: PartRiskAnalysisItem) => {
      const matchesRisk = selectedRiskLevels.length === 0 || 
                          selectedRiskLevels.includes(String(data.pofCategory));
      const matchesCof = data.cofEconomicCost >= (this.minCofThreshold || 0);
      
      return matchesRisk && matchesCof;
    };

    // Trigger the filter
    this.dataSource.filter = 'trigger'; 
  }

  /**
   * Checkbox helpers for the table header
   */
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() ?
        this.selection.clear() :
        this.dataSource.data.forEach(row => this.selection.select(row));
    
    this.calculateSummaryTotals();
  }
  
  /**
   * Triggers the drill-down view for a specific asset.
   * This satisfies the (click)="viewDrillDown(element)" in your HTML.
   */
  viewDrillDown(element: PartRiskAnalysisItem): void {
    this.selection.clear();
    this.selection.select(element);
  }
  
  resetPlan(): void {
    this.selection.clear();
    this.minCofThreshold = 0;
    this.riskFilter.setValue([]);
    
    // Reset the filter predicate to show everything again
    this.dataSource.filterPredicate = (data: PartRiskAnalysisItem, filter: string) => true;
    this.dataSource.filter = '';
    
    this.calculateSummaryTotals();
  }
  
  /**
   * Generates data points for the Budget Optimization Curve.
   * Useful for plotting Budget (X) vs. Net Gain (Y).
   */
  calculateOptimizationCurve(): OptimizationPoint[] {
    // 1. Get all assets where gain > 0
    const allProfitable = this.dataSource.data
      .filter(p => this.getPartNetAvoidedLoss(p) > 0)
      // 2. Sort by Efficiency (ROI)
      .sort((a, b) => {
        const roiA = this.getPartNetAvoidedLoss(a) / a.inspectionCost;
        const roiB = this.getPartNetAvoidedLoss(b) / b.inspectionCost;
        return roiB - roiA;
      });

    const curvePoints: OptimizationPoint[] = []; // <--- Explicitly typed
    let runningBudget = 0;
    let runningGain = 0;

    allProfitable.forEach(part => {
      runningBudget += part.inspectionCost;
      runningGain += this.getPartNetAvoidedLoss(part);
      
      curvePoints.push({
        budget: runningBudget,
        gain: runningGain,
        efficiency: runningGain / runningBudget,
        assetName: part.partName
      });
    });

    return curvePoints;
  }
  
  suggestOptimalBudget() {
    const curve = this.calculateOptimizationCurve();
    
    // Find the point where the next dollar spent returns less than $2.00 in risk reduction
    // This is a common industry "Hurdle Rate" for maintenance.
    const hurdleRate = 2.0; 
    
    const optimalPoint = curve.find((point, index) => {
      if (index === curve.length - 1) return true;
      const nextAsset = curve[index + 1];
      const marginalRoi = (nextAsset.gain - point.gain) / (nextAsset.budget - point.budget);
      return marginalRoi < hurdleRate;
    });

    if (optimalPoint) {
      this.budgetLimit = Math.round(optimalPoint.budget);
      this.snackBar.open(`Optimal budget detected at $${this.budgetLimit.toLocaleString()} based on 2x Hurdle Rate.`, 'Set Budget');
    }
  }
  
  renderOptimizationChart(): void {
    const curvePoints = this.calculateOptimizationCurve();
    if (!curvePoints.length) return;

    // Cast colors to any to avoid Gradient/PatternObject errors (TS 2322)
    const colors: any = Highcharts.getOptions().colors;
    const primaryColor = colors[0];
    const secondaryColor = colors[1];

    // Prepare data with asset metadata for tooltips
    const gainData = curvePoints.map(p => ({
      x: p.budget,
      y: p.gain,
      assetName: p.assetName
    }));

    const efficiencyData = curvePoints.map(p => ({
      x: p.budget,
      y: p.efficiency
    }));

    this.chartOptions = {
      chart: {
        type: 'line',
        zooming: {
          type: 'x' // Modern replacement for zoomType
        },
        height: 400,
        backgroundColor: '#ffffff'
      },
      title: {
        text: 'RBI Investment Optimization Curve',
        style: { fontWeight: 'bold' }
      },
      subtitle: {
        text: 'Total Gain vs. Required Budget (Click points to set limit)'
      },
      xAxis: {
        title: { text: 'Total Budget Invested ($)' },
        labels: { 
          formatter: (ctx) => `$${Highcharts.numberFormat(Number(ctx.value), 0)}` 
        },
        crosshair: true
      },
      yAxis: [
        { // Primary Axis (Left)
          title: { 
            text: 'Total Net Avoided Loss ($)', 
            style: { color: primaryColor } 
          },
          labels: { 
            style: { color: primaryColor },
            formatter: (ctx) => `$${Highcharts.numberFormat(Number(ctx.value), 0)}` 
          },
          min: 0
        },
        { // Secondary Axis (Right)
          title: { 
            text: 'Efficiency Ratio (Gain / $1 Spent)', 
            style: { color: secondaryColor } 
          },
          labels: { 
            style: { color: secondaryColor },
            formatter: (ctx) => Highcharts.numberFormat(Number(ctx.value), 2)
          },
          opposite: true,
          min: 0,
          plotLines: [{
            value: 1.0,
            color: '#d32f2f',
            dashStyle: 'Dash',
            width: 2,
            label: { text: 'Break-even', align: 'right', style: { color: '#d32f2f' } }
          }]
        }
      ],
      tooltip: {
        shared: true,
        useHTML: true,
        formatter: function (this: any) {
          const point = this.points[0].point;
          let s = `<div style="padding: 5px;">`;
          s += `<b>Cumulative Budget: $${Highcharts.numberFormat(this.x, 0)}</b><br/>`;
          s += `<span style="color: #666">Latest Asset: ${point.assetName}</span><br/>`;
          s += `<hr style="margin: 5px 0; border: 0; border-top: 1px solid #ccc;">`;
          
          this.points.forEach((p: any) => {
            const isGain = p.series.name === 'Total Net Gain';
            const val = isGain ? `$${Highcharts.numberFormat(p.y, 0)}` : Highcharts.numberFormat(p.y, 2);
            s += `<span style="color:${p.color}">\u25CF</span> ${p.series.name}: <b>${val}</b><br/>`;
          });
          
          s += `</div>`;
          return s;
        }
      },
      plotOptions: {
        series: {
          cursor: 'pointer',
          point: {
            events: {
              click: (event: any) => {
                // Automatically sync the UI with the clicked budget point
                this.budgetLimit = Math.round(event.point.x);
                this.generateOptimizedPlan();
                this.snackBar.open(`Budget limit set to $${this.budgetLimit.toLocaleString()}`, 'Dismiss', { duration: 2000 });
              }
            }
          }
        }
      },
      series: [
        {
          name: 'Total Net Gain',
          type: 'line',
          yAxis: 0,
          data: gainData as any,
          color: primaryColor,
          zIndex: 2
        },
        {
          name: 'Efficiency Ratio',
          type: 'line',
          yAxis: 1,
          data: efficiencyData as any,
          color: secondaryColor,
          dashStyle: 'ShortDash',
          zIndex: 1
        }
      ],
      credits: { enabled: false }
    };
  }
  
}//end CostAnalysisComponent