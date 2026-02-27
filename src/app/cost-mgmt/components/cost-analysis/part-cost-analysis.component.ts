import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RBICostService } from '../../services/risk-cost.service';

@Component({
  selector: 'part-cost-analysis',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './part-cost-analysis.component.html',
  styleUrls: ['./cost-analysis.component.scss'] // Reuse same styles
})
export class PartCostAnalysisComponent implements OnChanges {
  @Input() selectedPart: any;
  @Input() taskCost: number = 0;

  impact = 0;
  risk = 0;
  mitigatedRisk = 0;

  constructor(private rbiCostService: RBICostService) {}

  ngOnChanges(): void {
    if (this.selectedPart) {
      this.impact = this.rbiCostService.calculateFinancialConsequence({
        unitRepairCost: this.selectedPart.unitRepairCost || 0,
        dailyProductionLoss: this.selectedPart.productionLoss || 0,
        cleanupCostPerLitre: this.selectedPart.cleanupCost || 0,
        fluidVolume: this.selectedPart.inventoryVolume || 0,
        shutdownDays: this.selectedPart.repairDays || 0
      });
      this.risk = this.rbiCostService.calculateRiskCost(this.selectedPart.maxWallLoss || 0, this.impact);
      this.mitigatedRisk = this.risk * 0.25;
    }
  }
}