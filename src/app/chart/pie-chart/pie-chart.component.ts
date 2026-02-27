import { Component, Input, OnInit, OnChanges, ElementRef, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

import * as Highcharts from 'highcharts';
import { HighchartsChartComponent, ChartConstructorType  } from 'highcharts-angular';

//HC3D(Highcharts); // Now should be callable

// Define an interface for the incoming data structure
interface ChartDataPoint {
    name: string;
    y: number;
    color: string;
}

@Component({
    selector: 'piechart-component',
    imports: [CommonModule, MatCardModule, HighchartsChartComponent], // Import the Highcharts Angular module
    template: `
        <mat-card class="chart-card">
            <mat-card-header>
                <mat-card-title class="chart-title">{{ title }}</mat-card-title>
            </mat-card-header>
            <mat-card-content>
                @if (!isEmptyData()) {
                    <highcharts-chart 
                        [options]="chartOptions"
                        style="width: 100%; display: block;">
                    </highcharts-chart>
                } @else {
                    <div class="no-data-overlay">
                        No risk data available for this chart.
                    </div>
                }
            </mat-card-content>
        </mat-card>
    `,
    styles: [`
        .chart-card {
            margin: 10px;
            padding: 15px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            flex: 1; 
            min-width: 300px;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .chart-title {
            text-align: center;
            width: 100%;
            margin-bottom: 15px;
            font-size: 1.2em;
            font-weight: 600;
        }
        .no-data-overlay {
            height: 250px; /* Match chart height */
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 1.1em;
            color: #555;
        }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PieChartComponent implements OnChanges {

    // Inputs matching the data structure sent from PartRiskMatrixComponent
    @Input() title: string = '';
    @Input() data: number[] = [];
    @Input() labels: string[] = [];
    @Input() colors: string[] = [];
    @Input() chartType: 'pie' | 'bar' | 'line' = 'pie'; // Used to keep the component flexible

    // Highcharts properties
    Highcharts: typeof Highcharts = Highcharts; // Reference to the imported Highcharts library
    chartOptions!: Highcharts.Options;

    /**
     * Re-renders the chart when input data changes.
     */
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['data'] || changes['labels'] || changes['colors']) {
            if (!this.isEmptyData()) {
                this.createChartOptions();
            } else {
                 // Optionally handle chart destruction if it exists
            }
        }
    }

    /**
     * Checks if the data array is empty or contains only zeros.
     */
    isEmptyData(): boolean {
        return !this.data || this.data.length === 0 || this.data.every(val => val === 0);
    }

    /**
     * Constructs the Highcharts options object for a 3D Pie Chart.
     */
    private createChartOptions(): void {
        // Map the flat arrays (data, labels, colors) into the structured format required by Highcharts series
        const seriesData: ChartDataPoint[] = this.data.map((value, index) => ({
            name: this.labels[index],
            y: value,
            color: this.colors[index] 
        }));

        this.chartOptions = {
            chart: {
                type: 'pie',
                // Enable 3D rendering for the Pie Chart
                options3d: { 
                    enabled: true,
                    alpha: 45, // Angle of tilt (depth perception)
                    beta: 0    // Angle of horizontal rotation
                },
                height: 350, // Standard chart height
                backgroundColor: 'transparent'
            },
            title: {
                text: '' // Title handled by mat-card
            },
            credits: {
                enabled: false // Hide Highcharts branding
            },
            tooltip: {
                pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b> ({point.y} parts)'
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    depth: 35, // The depth of the 3D effect in pixels
                    dataLabels: {
                        enabled: true,
                        format: '<b>{point.name}</b>: {point.percentage:.1f} %'
                    },
                    showInLegend: true,
                    innerSize: 80, // Optional: for a donut effect
                    
                    // Optional: Explode the highest risk slices slightly
                    point: {
                        events: {
                            legendItemClick: function () {
                                return true; // Keep default click behavior
                            }
                        }
                    }
                }
            },
            series: [{
                type: 'pie',
                name: 'Risk Distribution',
                data: seriesData
            }]
        };
    }
}