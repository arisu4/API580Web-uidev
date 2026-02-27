/**
 * Risk Report for individual asset
 * 
 * Change History
 * ==============
 * 03 Sep, 2025: Placeholder created
 */

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatGridListModule } from '@angular/material/grid-list'; // Import the module
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';

// Import the Highcharts library and the standalone component
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent, ChartConstructorType  } from 'highcharts-angular';

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { AssetRiskReport } from '../../services/riskmgmt.service';

var document : any;

@Component({
  selector: 'asset-risk-report',
  standalone: true,
  imports: [
	CommonModule,
	MatCardModule,
	MatTableModule,
	MatGridListModule,
	MatListModule,
	MatIconModule,
	MatButtonModule,
	MatPaginatorModule,
	MatSortModule,
	HighchartsChartComponent
  ],
  templateUrl: './assetrisk-report.component.html',
  styleUrls: ['./assetrisk-report.component.scss'],
})
export class AssetRiskReportComponent implements OnInit {

  asset?: AssetRiskReport; // Single asset object

  // Table data source and columns
  displayedColumns: string[] = ['assetId', 'assetName', 'pof', 'cof', 'riskScore', 'recommendedAction'];
  
  // Highcharts library reference and chart options
  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  
  // Optional properties from the Highcharts-angular docs
  chartConstructor: ChartConstructorType = 'chart';
  updateFlag: boolean = false;
  oneToOneFlag: boolean = true;
  
    ngOnInit(): void {
      this.asset = this.getMockData();
      this.setupRiskChart();
    }

    setupRiskChart(): void {
      if (!this.asset) return;

      // This is a more appropriate chart for a single asset's risk evolution.
      this.chartOptions = {
        chart: { type: 'scatter' },
        title: { text: 'Risk Matrix Progression' },
        xAxis: {
          categories: ['Very Low', 'Low', 'Medium', 'High', 'Very High'],
          title: { text: 'Probability of Failure (POF)' }
        },
        yAxis: {
          categories: ['Very Low', 'Low', 'Medium', 'High', 'Very High'],
          title: { text: 'Consequence of Failure (COF)' }
        },
        series: [{
          name: 'Initial Risk',
          type: 'scatter',
          data: [{ x: this.getRiskIndex(this.asset.initialPoF), y: this.getRiskIndex(this.asset.initialCoF), name: 'Initial' }]
        }, {
          name: 'Updated Risk',
          type: 'scatter',
          data: [{ x: this.getRiskIndex(this.asset.updatedPoF), y: this.getRiskIndex(this.asset.updatedCoF), name: 'Updated' }]
        }]
      };
    }

    // Helper function to map PoF/CoF strings to a numerical index for the chart
    getRiskIndex(riskLevel: string): number {
      const levels = ['Very Low', 'Low', 'Medium', 'High', 'Very High'];
      return levels.indexOf(riskLevel);
    }
  
  private getMockData(): AssetRiskReport {
    return {
      reportNo: 'RR-001',
      dateOfAssessment: new Date(),
      riskAnalyst: 'Jane Doe',
      assetName: 'Pressure Vessel A',
      assetId: 'EQ-001',
      refInspectionReportNo: 'IR-12345',
      initialPoF: 'High',
      initialCoF: 'Medium',
      initialRiskScore: 0.72,
      updatedPoF: 'Very High',
      updatedCoF: 'Medium',
      finalRiskScore: 0.90,
      pofBasis: 'Measured wall thinning of 3mm, exceeding predicted corrosion rate.',
      cofBasis: 'No change to operating fluid or pressure.',
      mitigationActions: 'Reduce operating pressure by 10% and perform immediate repair.',
      justification: 'The increased probability of failure due to wall thinning requires immediate action to prevent rupture.',
      revisedInspectionInterval: '6 months after repair.',
      approver: 'John Smith, Plant Manager',
    };
  }
  
  generatePdf() {
	const data = document.getElementById('report-container'); // 1. Get the HTML element by its ID

	if (data) {
	  // 2. Use html2canvas to render the HTML as a canvas image
	  html2canvas(data, { scale: 2 }).then(canvas => {
	    const imgData = canvas.toDataURL('image/png');
	    const pdf = new jsPDF('p', 'mm', 'a4'); // 'p' for portrait, 'mm' for units, 'a4' for size
	    const imgWidth = 210; // A4 width in mm
	    const pageHeight = 295; // A4 height in mm
	    const imgHeight = canvas.height * imgWidth / canvas.width;
	    let heightLeft = imgHeight;
	    let position = 0;

	    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
	    heightLeft -= pageHeight;

	    // 3. Handle multi-page content if the report is long
	    while (heightLeft >= 0) {
	      position = heightLeft - imgHeight;
	      pdf.addPage();
	      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
	      heightLeft -= pageHeight;
	    }

	    // 4. Save the PDF file
	    pdf.save('risk-report.pdf');
	  });
	} else {
		alert("Report container not found...");
	}
  }//generate PDF

  
}