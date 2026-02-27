import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { AssetDashboardService, AssetTotals, FacilityDistribution, ProcessUnitDistribution } from '../../services/asset-dashboard.service';

/**
 * Asset Manager Dashboard Component
 * 
 * Change History
 * ==============
 * 24 Dec, 2025: Created
 * 03 Jan, 2026: Added process unit distribution with facility filtering
 */
@Component({
  selector: 'app-asset-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    RouterModule,
    HighchartsChartComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './asset-dashboard.component.html',
  styleUrls: ['./asset-dashboard.component.scss']
})
export class AssetDashboardComponent implements OnInit {

  Highcharts: typeof Highcharts = Highcharts;
  partsChartOptions: Highcharts.Options = {};
  processUnitsChartOptions: Highcharts.Options = {};
  loading: boolean = false;

  // Selected facility for filtering
  selectedFacilityName: string | null = null;

  // Asset totals
  assetTotals: AssetTotals = {
    totalFacilities: 0,
    totalSystems: 0,
    totalEquipments: 0,
    totalCorrosionLoops: 0,
    totalTags: 0,
    totalParts: 0
  };

  // Facility-wise distribution
  facilityDistribution: FacilityDistribution[] = [];

  // Process unit-wise distribution (all and filtered)
  allProcessUnitDistribution: ProcessUnitDistribution[] = [];
  filteredProcessUnitDistribution: ProcessUnitDistribution[] = [];

  displayedColumns: string[] = ['facilityName', 'systems', 'equipments', 'corrosionLoops', 'tags', 'parts'];
  processUnitColumns: string[] = ['facilityName', 'unitName', 'equipments', 'corrosionLoops', 'tags', 'parts'];
  totalsDisplayedColumns: string[] = ['label', 'facilities', 'systems', 'equipments', 'corrosionLoops', 'tags', 'parts'];

  constructor(
    private dashboardService: AssetDashboardService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  /**
   * Load dashboard data from backend
   */
  private loadDashboardData(): void {
    this.loading = true;
    
    this.dashboardService.getDashboardStatistics().subscribe({
      next: (data) => {
        this.assetTotals = data.totals;
        this.facilityDistribution = data.facilityDistribution;
        this.allProcessUnitDistribution = data.processUnitDistribution;
        this.filteredProcessUnitDistribution = data.processUnitDistribution;
        this.initializePartsChart();
        this.initializeProcessUnitsChart();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.snackBar.open('Failed to load dashboard data. Please try again.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  /**
   * Handle facility selection from chart
   */
  onFacilitySelected(facilityName: string): void {
    if (this.selectedFacilityName === facilityName) {
      // Deselect if clicking same facility
      this.selectedFacilityName = null;
      this.filteredProcessUnitDistribution = this.allProcessUnitDistribution;
    } else {
      this.selectedFacilityName = facilityName;
      this.filteredProcessUnitDistribution = this.allProcessUnitDistribution.filter(
        pu => pu.facilityName === facilityName
      );
    }
    this.initializeProcessUnitsChart();
  }

  /**
   * Clear facility filter
   */
  clearFacilityFilter(): void {
    this.selectedFacilityName = null;
    this.filteredProcessUnitDistribution = this.allProcessUnitDistribution;
    this.initializeProcessUnitsChart();
  }

  private initializePartsChart(): void {
    // Only initialize chart if we have data
    if (!this.facilityDistribution || this.facilityDistribution.length === 0) {
      return;
    }

    const chartData = this.facilityDistribution.map(facility => ({
      name: facility.facilityName,
      y: facility.parts
    }));

    const component = this;

    this.partsChartOptions = {
      chart: {
        type: 'pie',
        height: 400
      },
      title: {
        text: 'Parts Distribution by Facility',
        style: {
          fontSize: '16px',
          fontWeight: '500'
        }
      },
      tooltip: {
        pointFormat: '<b>{point.y}</b> parts ({point.percentage:.1f}%)'
      },
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true,
            format: '{point.name}: {point.y} ({point.percentage:.1f}%)'
          },
          showInLegend: false,
          point: {
            events: {
              click: function(event: any) {
                component.onFacilitySelected(event.point.name);
              }
            }
          }
        }
      },
      series: [{
        name: 'Parts',
        type: 'pie',
        data: chartData
      }],
      credits: {
        enabled: false
      }
    };
  }

  private initializeProcessUnitsChart(): void {
    // Only initialize chart if we have data
    if (!this.filteredProcessUnitDistribution || this.filteredProcessUnitDistribution.length === 0) {
      this.processUnitsChartOptions = {};
      return;
    }

    const chartData = this.filteredProcessUnitDistribution.map(pu => ({
      name: pu.unitName,
      y: pu.parts
    }));

    const titleText = this.selectedFacilityName 
      ? `Process Unit Parts Distribution - ${this.selectedFacilityName}`
      : 'Process Unit Parts Distribution - All Facilities';

    this.processUnitsChartOptions = {
      chart: {
        type: 'column',
        height: 400
      },
      title: {
        text: titleText,
        style: {
          fontSize: '16px',
          fontWeight: '500'
        }
      },
      xAxis: {
        categories: this.filteredProcessUnitDistribution.map(pu => pu.unitName),
        title: {
          text: 'Process Units'
        }
      },
      yAxis: {
        min: 0,
        title: {
          text: 'Number of Parts'
        }
      },
      tooltip: {
        pointFormat: '<b>{point.y}</b> parts'
      },
      plotOptions: {
        column: {
          dataLabels: {
            enabled: true
          }
        }
      },
      series: [{
        name: 'Parts',
        type: 'column',
        data: chartData
      }],
      credits: {
        enabled: false
      },
      legend: {
        enabled: false
      }
    };
  }

}
