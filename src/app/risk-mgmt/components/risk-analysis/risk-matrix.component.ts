// Reusable Risk Matrix

import { Component, Input, OnInit } from '@angular/core';
import {RouterLink} from '@angular/router';
import { CommonModule } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';

import { RiskUtil } from './riskutil';
import { RiskCell } from './risk-definition';

@Component({
  selector: 'risk-matrix',
  imports: [MatCardModule, MatGridListModule, 
          CommonModule, RouterLink],
  template: `
    <mat-card class="risk-matrix-card small-matrix">
      <mat-card-header>
        <mat-card-title class="small-title">{{ title }}</mat-card-title>
      </mat-card-header>
      <mat-card-content class="matrix-content small-content">
        <div class="matrix-header small-header">
          <span class="cof-axis-label-short">Consequence of Failure (CoF)</span>
          <div class="cof-labels-wrapper">
            @for(label of cofCategories; track label) {
              <span class="cof-label-short">{{ label }}</span>
            }
          </div>
        </div>

        <div class="matrix-grid-area">
          <span class="pof-axis-label-short">Probability of Failure (PoF)</span>

          <div class="risk-grid-wrapper">
            <div class="pof-labels-wrapper">
              @for(label of pofCategories; track label) {
                <span class="pof-label-short">{{ label }}</span>
              }
            </div>

            <mat-grid-list [cols]="columns" rowHeight="40px" class="risk-grid small-grid"> 
              @for(risk of riskData; track risk) {
                <mat-grid-tile 
					[style.background]="getRiskColor(risk.risk_level)"
					[ngClass]="{ 'selected-for-inspection': isTileSelected(risk.id) }">
                  <div class="tile-content small-tile-content">
                    <a [routerLink]="['/risk/parts/ranking']"
                       [queryParams]="{ category: category, probability: risk.probability, consequence: risk.consequence, cof_type: type }"
                       class="risk-count-link">
                      <div class="risk-count-small">{{ risk.risk_count ?? 0 }}</div>
                    </a>
                  </div>
                </mat-grid-tile>
              }
            </mat-grid-list>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styleUrls: ['./risk-matrix.component.scss']
})
export class RiskMatrixComponent implements OnInit {

  // Component Inputs
  @Input() title!: string; // e.g., 'Current Risk', 'Future Risk'
  @Input() type: string = ''; //Economic, Safety, Environment
  @Input() riskData!: RiskCell[]; // The specific risk matrix data for this CoF
  @Input() cofCategories: string[] = [];
  @Input() pofCategories: string[] = [];
  @Input() selectedCells: string[] = [];
  
  category = 'Current';

  columns: number = this.cofCategories.length;

  ngOnInit() {
    this.columns = this.cofCategories.length;
	
	if(this.title == 'Future Risk') {
		this.category = 'Future';
	}
  }

  getRiskColor(riskLevel: string) {
  	return RiskUtil.getRiskColor(riskLevel);
  }
  
  isTileSelected(id: string): boolean {
      return this.selectedCells.includes(id);
  }

}