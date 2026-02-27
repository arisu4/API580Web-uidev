import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

// Angular Material Imports (Standalone)
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

// --- Data Model for the Component ---

interface RiskData {
  component: string;
  rid: Date;
  currentRiskLevel: 'Low' | 'Medium' | 'High'; // Enforce specific types
  thinningRate: number; // mm/year
  highRiskThreshold: number; // Score where risk becomes 'High'
  nonComplianceDate: Date;
}

@Component({
  selector: 'app-risk-trends',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatDividerModule,
    MatIconModule,
    MatButtonModule,
    RouterLink
  ],
  templateUrl: './risk-trends.component.html',
  styleUrl: './risk-trends.component.scss',
  providers: [DatePipe]
})
export class RiskTrendsComponent implements OnInit {

  // --- Exposed Property to fix the template error ---
  /** Holds the current timestamp in milliseconds, used for template date comparison. */
  public currentTimestamp: number = new Date().getTime(); 
  
  // --- Mock Data: List of Assets --- (Public for template access)
  public riskDataList: RiskData[] = [
    {
      component: 'V-302 Shell Course 1',
      rid: new Date('2026-01-01'), 
      currentRiskLevel: 'Medium',
      thinningRate: 0.5,
      highRiskThreshold: 450,
      nonComplianceDate: new Date('2028-06-15'), 
    },
    {
      component: 'H-501 Tube Bundle B',
      rid: new Date('2024-02-15'), 
      currentRiskLevel: 'High',
      thinningRate: 1.2,
      highRiskThreshold: 500,
      nonComplianceDate: new Date('2024-08-01'), 
    },
    {
      component: 'P-101 Pump Casing',
      rid: new Date('2027-10-20'), 
      currentRiskLevel: 'Low',
      thinningRate: 0.1,
      highRiskThreshold: 300,
      nonComplianceDate: new Date('2030-05-01'), 
    },
    {
      component: 'T-801 Relief Valve',
      rid: new Date('2025-09-01'), 
      currentRiskLevel: 'High',
      thinningRate: 0.3,
      highRiskThreshold: 420,
      nonComplianceDate: new Date('2025-05-01'), // Overdue now
    },
  ];
  
  // --- Table Configuration ---
  public displayedColumns: string[] = ['component', 'currentRiskLevel', 'thinningRate', 'rid', 'nonComplianceDate', 'actions'];
  public dataSource: RiskData[] = [];

  constructor(private datePipe: DatePipe) {}

  ngOnInit(): void {
    // Assign the list directly to the data source
    this.dataSource = this.riskDataList;
  }
}