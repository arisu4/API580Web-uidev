import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

// Angular Material Imports (Standalone)
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

// --- Data Model for the Component ---

interface RiskData {
  component: string;
  rid: Date;
  currentRiskLevel: string;
  thinningRate: number; // mm/year
  highRiskThreshold: number; // Score where risk becomes 'High'
  nonComplianceDate: Date;
}

@Component({
  selector: 'risk-trend-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatDividerModule,
    MatIconModule,
	  // HighchartsChartComponent has been removed from imports
  ],
  templateUrl: './trend-details.component.html',
  styleUrl: './trend-details.component.scss',
  providers: [DatePipe]
})
export class TrendDetailsComponent implements OnInit {

  // --- Mock Data --- (Public for template access)
  public currentRiskData: RiskData = {
    component: 'V-302 Shell Course 1',
    // FIX: Removed duplicate 'new' keyword
    rid: new Date('2026-01-01'), // Recommended Inspection Date (Overdue)
    currentRiskLevel: 'Medium',
    thinningRate: 0.5, // mm/year
    highRiskThreshold: 450, // The score where risk flips to High
    // FIX: Removed duplicate 'new' keyword
    nonComplianceDate: new Date('2028-06-15'), // Projected crossing into High Risk
  };
  
  // Data for the risk trend line (kept as mock data for potential future chart re-integration)
  public trendData: [number, number][] = [
    // FIX: Removed duplicate 'new' keywords from all date initializations
    [new Date('2024-01-01').getTime(), 100],
    [new Date('2025-01-01').getTime(), 180],
    [new Date('2026-01-01').getTime(), 240], // RID Passed
    [new Date('2027-01-01').getTime(), 320],
    [new Date('2028-01-01').getTime(), 400],
    [new Date('2028-06-15').getTime(), 450], // PND: Crosses Threshold
    [new Date('2029-01-01').getTime(), 500],
  ];

  // --- Table Configuration ---
  public displayedColumns: string[] = ['metric', 'value', 'status'];
  public dataSource: { metric: string, value: any, status?: string }[] = [];

  constructor(private datePipe: DatePipe) {}

  ngOnInit(): void {
    this.setupTableData();
  }

  private setupTableData(): void {
    // FIX: Removed duplicate 'new' keyword
    const today = new Date();
    const isOverdue = today.getTime() > this.currentRiskData.rid.getTime();
    const overdueStatus = isOverdue ? 'Overdue' : 'Compliant';

    this.dataSource = [
      { metric: 'Component Tag', value: this.currentRiskData.component },
      { metric: 'RID (Recommended Insp. Date)', value: this.datePipe.transform(this.currentRiskData.rid, 'MMM d, y'), status: overdueStatus },
      { metric: 'Time Overdue', value: isOverdue ? this.calculateTimeDifference(this.currentRiskData.rid, today) : 'N/A' },
      { metric: 'Thinning Rate', value: `${this.currentRiskData.thinningRate} mm/year` },
      { metric: 'Current Risk Level', value: this.currentRiskData.currentRiskLevel },
      { metric: 'Projected Non-Compliance Date (PND)', value: this.datePipe.transform(this.currentRiskData.nonComplianceDate, 'MMM d, y'), status: 'High Risk' },
    ];
  }

  private calculateTimeDifference(d1: Date, d2: Date): string {
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = Math.floor(diffDays / 30.44); // Average month length
    return `${diffMonths} months (${diffDays} days)`;
  }
}