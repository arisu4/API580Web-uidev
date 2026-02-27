import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CircuitOrEquipmentService, CircuitOrEquipmentCreateDTO } from '../../services/circuit-or-equipment.service';
import { ProcessUnitService, ProcessUnitDTO } from '../../services/process-unit.service';

export type CircuitOrEquipmentCreateData = CircuitOrEquipmentCreateDTO;

@Component({
  selector: 'app-corrosion-loop-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="corrosion-loop-create-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>Create New Corrosion Loop</h2>
        <button 
          mat-icon-button 
          (click)="onCancel()"
          class="close-button"
          [disabled]="isSubmitting"
          matTooltip="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <div class="create-info-display">
          <mat-icon class="info-icon">precision_manufacturing</mat-icon>
          <span class="info-text">Fill in the details to create a new corrosion loop</span>
        </div>
        
        <form [formGroup]="createForm" class="corrosion-loop-form">
          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Loop Name *</mat-label>
              <input 
                matInput 
                formControlName="coeName" 
                placeholder="Enter loop name"
                [disabled]="isSubmitting">
              <mat-error *ngIf="createForm.get('coeName')?.hasError('required')">
                Loop name is required
              </mat-error>
              <mat-error *ngIf="createForm.get('coeName')?.hasError('minlength')">
                Loop name must be at least 2 characters
              </mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea 
                matInput 
                formControlName="description" 
                placeholder="Enter description"
                rows="2"
                [disabled]="isSubmitting">
              </textarea>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Process Units *</mat-label>
              <mat-select formControlName="processUnitIds" [disabled]="isSubmitting" multiple>
                <mat-option *ngFor="let unit of processUnits" [value]="unit.unitId">
                  {{ unit.unitName }}
                </mat-option>
              </mat-select>
              <mat-error *ngIf="createForm.get('processUnitIds')?.hasError('required')">
                At least one process unit must be selected
              </mat-error>
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Type</mat-label>
              <input 
                matInput 
                value="Corrosion Loop (CL)"
                readonly
                [disabled]="true">
              <mat-hint>Type is automatically set to Corrosion Loop</mat-hint>
            </mat-form-field>
          </div>
        </form>
      </div>
      
      <div mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          class="cancel-button"
          [disabled]="isSubmitting">
          Cancel
        </button>
        <button 
          mat-raised-button 
          color="primary"
          (click)="onSubmit()"
          class="submit-button"
          [disabled]="createForm.invalid || isSubmitting">
          <mat-spinner diameter="20" *ngIf="isSubmitting" class="button-spinner"></mat-spinner>
          {{ isSubmitting ? 'Creating...' : 'Create Corrosion Loop' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .corrosion-loop-create-dialog {
      min-width: 400px;
      max-width: 90vw;
      width: 100%;
      display: flex;
      flex-direction: column;
      height: auto;
      overflow: hidden;
      max-height: 90vh;
      
      @media (max-width: 768px) {
        min-width: 280px;
        max-width: 100vw;
        max-height: 100vh;
      }
      
      @media (min-width: 769px) and (max-width: 1024px) {
        min-width: 500px;
        max-width: 700px;
      }
      
      @media (min-width: 1025px) {
        min-width: 600px;
        max-width: 800px;
      }
    }
    
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin: -24px -24px 0 -24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: -16px -16px 0 -16px;
      }
      
      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        color: #333;
        flex: 1;
        min-width: 0;
        
        @media (max-width: 768px) {
          font-size: 18px;
        }
      }
      
      .close-button {
        color: #666;
        transition: color 0.2s ease;
        flex-shrink: 0;
        margin-left: 8px;
        
        &:hover:not(:disabled) {
          color: #333;
          background-color: rgba(0, 0, 0, 0.04);
        }
        
        &:disabled {
          color: rgba(0, 0, 0, 0.26);
        }
      }
    }
    
    .dialog-content {
      padding: 0;
      overflow: hidden !important;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      height: 100%;
    }
    
    .create-info-display {
      display: flex;
      align-items: center;
      background-color: #e3f2fd;
      padding: 12px 16px;
      border-radius: 4px;
      margin: 24px 24px 16px 24px;
      border-left: 4px solid #1976d2;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        margin: 16px 16px 12px 16px;
        padding: 10px 12px;
      }
      
      .info-icon {
        color: #1976d2;
        margin-right: 12px;
        font-size: 20px;
        
        @media (max-width: 768px) {
          font-size: 18px;
          margin-right: 8px;
        }
      }
      
      .info-text {
        color: #1565c0;
        font-weight: 500;
        font-size: 14px;
        
        @media (max-width: 768px) {
          font-size: 13px;
        }
      }
    }
    
    .corrosion-loop-form {
      padding: 0 24px 24px 24px;
      overflow-y: auto;
      overflow-x: hidden;
      flex: 1;
      min-height: 0;
      max-height: calc(90vh - 280px);
      
      @media (max-width: 768px) {
        padding: 0 16px 16px 16px;
        max-height: calc(100vh - 250px);
      }
      
      .form-row {
        margin-bottom: 12px;
        width: 100%;
        display: flex;
        gap: 16px;
        
        @media (max-width: 768px) {
          margin-bottom: 8px;
          flex-direction: column;
          gap: 8px;
        }
        
        .full-width {
          width: 100%;
          box-sizing: border-box;
        }
        
        .half-width {
          flex: 1;
          box-sizing: border-box;
          
          @media (max-width: 768px) {
            width: 100%;
          }
        }
      }
    }
    
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      margin: 16px -24px -24px -24px;
      flex-shrink: 0;
      
      @media (max-width: 768px) {
        padding: 12px 16px;
        margin: 12px -16px -16px -16px;
        flex-direction: column-reverse;
        gap: 8px;
      }
      
      @media (max-width: 480px) {
        flex-direction: column-reverse;
        gap: 8px;
      }
      
      .cancel-button {
        color: #666;
        min-width: 100px;
        
        &:hover:not(:disabled) {
          background-color: #f5f5f5;
        }
        
        @media (max-width: 768px) {
          width: 100%;
          min-width: auto;
        }
      }
      
      .submit-button {
        min-width: 140px;
        position: relative;
        
        @media (max-width: 768px) {
          width: 100%;
          min-width: auto;
        }
        
        .button-spinner {
          margin-right: 8px;
        }
      }
    }
    
    // Form field styling
    :host ::ng-deep {
      // Prevent any scrollbars on the dialog overlay and container
      .cdk-overlay-pane {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-container {
        overflow: hidden !important;
      }
      
      .mat-mdc-dialog-surface {
        overflow: hidden !important;
      }
      
      .mat-mdc-form-field {
        width: 100%;
        
        .mat-mdc-form-field-wrapper {
          padding-bottom: 0;
          width: 100%;
        }
        
        .mat-mdc-form-field-flex {
          width: 100%;
        }
        
        .mat-mdc-form-field-infix {
          width: 100%;
          min-width: 0;
          padding: 12px 0 8px;
        }
        
        // Ensure text inputs don't overflow
        .mat-mdc-input-element {
          width: 100%;
          box-sizing: border-box;
        }
        
        // Textarea specific styling
        .mat-mdc-input-element[rows] {
          resize: none;
          min-height: 40px;
          max-height: 60px;
        }
      }
      
      .mat-mdc-select {
        width: 100%;
        
        .mat-mdc-select-trigger {
          width: 100%;
          min-width: 0;
        }
        
        .mat-mdc-select-value {
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
      
      .mat-mdc-select-panel {
        max-height: 300px;
        max-width: none;
        
        @media (max-width: 768px) {
          max-width: calc(100vw - 32px);
        }
      }
      
      // Prevent horizontal overflow on all elements
      * {
        box-sizing: border-box;
        max-width: 100%;
      }
      
      // Error message styling
      .mat-mdc-form-field-error {
        font-size: 12px;
        line-height: 1.2;
        
        @media (max-width: 768px) {
          font-size: 11px;
        }
      }
      
      // Hint styling
      .mat-mdc-form-field-hint {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.6);
        
        @media (max-width: 768px) {
          font-size: 11px;
        }
      }
    }
  `]
})
export class CorrosionLoopCreateDialogComponent implements OnInit {
  createForm: FormGroup;
  processUnits: ProcessUnitDTO[] = [];
  isSubmitting = false;
  
  // Hard-coded coe_type for corrosion loop (cl = 1 based on database)
  private readonly CORROSION_LOOP_TYPE = 1;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CorrosionLoopCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private processUnitService: ProcessUnitService,
    private snackBar: MatSnackBar
  ) {
    this.createForm = this.fb.group({
      coeName: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      processUnitIds: [[], [Validators.required, Validators.minLength(1)]]
    });
  }

  ngOnInit() {
    this.loadProcessUnits();
  }

  private loadProcessUnits() {
    this.processUnitService.getAllProcessUnits().subscribe({
      next: (units) => {
        this.processUnits = units;
      },
      error: (error) => {
        console.error('Error loading process units:', error);
        this.snackBar.open('Unable to load process units. Please refresh and try again.', 'Close', {
          duration: 5000
        });
        this.processUnits = [];
      }
    });
  }

  onSubmit() {
    if (this.createForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const formValue = this.createForm.value;
      const circuitData: CircuitOrEquipmentCreateData = {
        coeName: formValue.coeName,
        coeType: this.CORROSION_LOOP_TYPE, // Pre-populated with CL type
        processUnitIds: formValue.processUnitIds || [],
        description: formValue.description || undefined
      };

      this.circuitOrEquipmentService.create(circuitData).subscribe({
        next: (result) => {
          this.snackBar.open(`Corrosion loop "${result.coeName}" created successfully!`, 'Close', {
            duration: 5000
          });
          this.dialogRef.close({ action: 'submit', data: result });
        },
        error: (error) => {
          console.error('Error creating corrosion loop:', error);
          this.snackBar.open('Error creating corrosion loop. Please try again.', 'Close', {
            duration: 5000
          });
          this.isSubmitting = false;
        }
      });
    }
  }

  onCancel() {
    if (!this.isSubmitting) {
      this.dialogRef.close({ action: 'cancel' });
    }
  }
}
