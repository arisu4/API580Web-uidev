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

import { RiskMatrixService } from '../../services/risk-matrix.service';

import { PartRiskAssessmentDetail } from '../../../core/model/part';
import { RiskDefinition } from '../risk-analysis/risk-definition';

@Component({
  selector: 'partrisk-edit-dialog',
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
  templateUrl: './partrisk-edit.component.html',
  styleUrl: './partrisk-edit.component.scss'
})
export class PartRiskEditDialogComponent implements OnInit {
  editForm!: FormGroup;
  pofValues: string[] = RiskDefinition.pofLabels;
  cofValues: string[] = RiskDefinition.cofLabels; // Used for all three COF selects

  constructor(
    public dialogRef: MatDialogRef<PartRiskEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { parts: PartRiskAssessmentDetail[], count: number },
	private riskMatrixService : RiskMatrixService,
    private fb: FormBuilder) {
		
	}

  ngOnInit(): void {
    this.editForm = this.fb.group({
      pof: [null],
      // Initialize three separate form controls for the COF types
      cofEconomic: [null],
      cofSafety: [null],
      cofEnvironment: [null],
	  updateReason : ['']
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onApply(): void {
    // Destructure all new form values, including the three COFs
    const { pof, cofEconomic, cofSafety, cofEnvironment, updateReason } = this.editForm.value;
    
    const updatedParts = this.data.parts.map(part => {
      // 1. Get new PoF/CoF values (using form value if set, otherwise use existing asset value)
      const newPof = pof ?? part.currentPof;
      const newCofEconomic = cofEconomic ?? part.cofLabelEconomic;
      const newCofSafety = cofSafety ?? part.cofLabelSafety;
      const newCofEnvironment = cofEnvironment ?? part.cofLabelEnvironment;
	  
	  const currentPofCategory = this.riskMatrixService.getPofNumber(newPof);
	  const cofEconomicCode = this.riskMatrixService.getCofCode(newCofEconomic);
	  const cofEnvironmentCode = this.riskMatrixService.getCofCode(newCofEnvironment);
	  const cofSafetyCode = this.riskMatrixService.getCofCode(newCofSafety);

      // 2. Calculate new risk level using the most severe COF
	  // This is just for display in the risk ranking table
	  const newRiskLevel = this.getFinalRisk(newPof, newCofEconomic, newCofSafety, newCofEnvironment);

      return {
        ...part,
		currentPofCategory : currentPofCategory,
		cofEconomic : cofEconomicCode,
		cofEnvironment : cofEnvironmentCode,
		cofSafety : cofSafetyCode,
		currentRiskCategoryEconomic : '' + currentPofCategory + cofEconomicCode,
		currentRiskCategorySafety : '' + currentPofCategory + cofSafetyCode,
		currentRiskCategoryEnvironment : '' + currentPofCategory + cofEnvironmentCode,
		
        currentPofLabel: newPof,
        cofLabelEconomic: newCofEconomic, // Update specific COF fields
        cofLabelSafety: newCofSafety,
        cofLabelEnvironment: newCofEnvironment,
        riskLevel: newRiskLevel, // Update overall risk level
		
		updateReason : updateReason,
		updatedBy: 'someone'
      };
    });
    this.dialogRef.close(updatedParts);
  }//end onApply()
  
  getFinalRisk(pof : string, cofEco : string, cofSafety : string, cofEnv : string) {
  	let cofCode = this.riskMatrixService.getCofCode(cofEco);
	let cofSafetyCode = this.riskMatrixService.getCofCode(cofSafety);
	let cofEnvCode = this.riskMatrixService.getCofCode(cofEnv);
	
  	if( cofSafetyCode > cofCode ) {
  		cofCode = cofSafetyCode;
  	}
  	if( cofEnvCode > cofCode ) {
  		cofCode = cofEnvCode;
  	}
  	
  	let riskCategory = '' + this.riskMatrixService.getPofNumber(pof) + cofCode;
	return this.riskMatrixService.getRiskLevel(riskCategory);
  }//end getFinalRisk

  
  
}//end PartRiskEditComponent