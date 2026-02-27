import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { RiskMgmtService } from '../../services/riskmgmt.service';
import { Asset } from '../../../core/model/asset';
import { RiskDefinition } from '../risk-analysis/risk-definition';

@Component({
  selector: 'assetrisk-edit-dialog',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatCardModule,
    MatIconModule,
    ReactiveFormsModule
  ],
  templateUrl: './assetrisk-edit.component.html',
  styleUrl: './assetrisk-edit.component.scss'
})
export class AssetRiskEditDialogComponent implements OnInit {
  editForm!: FormGroup;
  pofValues: string[] =  RiskDefinition.pofLabels;
  cofValues: string[] =  RiskDefinition.cofLabels;

  constructor(
    public dialogRef: MatDialogRef<AssetRiskEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { assets: Asset[], count: number },
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.editForm = this.fb.group({
      pof: [null],
      cof: [null]
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onApply(): void {
    const { pof, cof } = this.editForm.value;
    const updatedAssets = this.data.assets.map(asset => {
      // Calculate new risk level if both values are provided
      const newPof = pof ?? asset.pof;
      const newCof = cof ?? asset.cof;
      const newRiskLevel = 	  RiskDefinition.getRiskLevel(newPof, newCof);
      return {
        ...asset,
        pof: newPof,
        cof: newCof,
        riskLevel: newRiskLevel
      };
    });
    this.dialogRef.close(updatedAssets);
  }
}
