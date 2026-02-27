/**
 * Create / Update CML
 * 
 * Change History
 * ===============
 * 06 Dec, 2025: Created based on DLREntryDialogComponent
*/
import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogContent, 
	MatDialogActions, MatDialogClose } from '@angular/material/dialog';
	
// Angular Material Imports
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { CML } from '../../../core/model/cml';
import { Observable, Subscription, map, startWith } from 'rxjs';

import { InspectionTask } from 'src/app/core/model/inspection';; // Reusing InspectionTask for Part Typeahead
import { InspectionService } from '../../services/inspection.service';

// Mock Part Data (Same as DLR for consistency)
interface CmlPart {
  partId: string;
  partName: string;
}

@Component({
  selector: 'app-cml-entry-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatAutocompleteModule,
	MatDialogTitle,
	MatDialogContent,
	MatDialogActions,
	MatDialogClose,
	MatSnackBarModule
  ],
  styleUrl: './cml-entry-dialog.component.scss',
  templateUrl: './cml-entry-dialog.component.html',
})
export class CmlEntryDialogComponent implements OnInit, OnDestroy { 
  loading : boolean = false;
  
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CmlEntryDialogComponent>);
  public data: CML | undefined = inject(MAT_DIALOG_DATA, { optional: true });

  public cmlForm!: FormGroup;
  public isEditMode: boolean = false;
  public filteredParts$!: Observable<CmlPart[]>;
  private partIdSubscription!: Subscription; 
  
  public partsList: CmlPart[] = []; 

  public materials: string[] = [
    'SA-516 Gr. 70',
    'SS 304L',
    'SS 316',
    'A-106 Gr. B',
    'Duplex 2205'
  ];
  
  constructor(private inspectionService: InspectionService,
		      private snackBar: MatSnackBar) {}

			    
  ngOnInit(): void {
      this.isEditMode = !!this.data?.cmlId;

      // --- Step 1: Initialize the Form ---
      const partIdValue = this.data?.partId?.toString() || ''; // Convert partId to string for Autocomplete
	  
      this.cmlForm = this.fb.group({
        cmlTag: [
          { value: this.data?.cmlTag || '', disabled: this.isEditMode }, // CML Tag should be disabled in edit mode (or handled carefully)
          Validators.required
        ],
        partId: [
          { value: partIdValue, disabled: this.isEditMode }, 
          Validators.required
        ],
        nominalThickness: [this.data?.nominalThickness || null, [Validators.required, Validators.min(0.0001)]],
        minimumRequiredThickness: [this.data?.minimumRequiredThickness || null, [Validators.required, Validators.min(0.0001)]],
        materialOfConstruction: [this.data?.materialOfConstruction || '', Validators.required],
        description: [this.data?.description || ''],
        locationDetails: [this.data?.locationDetails || '']
      });

      // --- Step 2: Conditional Setup for Part Type-Ahead ---
      // Part ID is ONLY editable when creating a new CML, or if the logic allows changing it.
      if (!this.isEditMode) {
        this.inspectionService.getPendingTasks('').subscribe({
          next: (tasks) => {
            this.partsList = this.mapParts(tasks);

            // Setup the type-ahead filtering
            this.filteredParts$ = this.cmlForm.get('partId')!.valueChanges.pipe(
              startWith(partIdValue), 
              map(value => this._filter(value || '')),
            );

            // No partName to auto-populate, but we must ensure the selected partId is valid
          },
          error: (err) => {
            console.error('Failed to load part list:', err);
            this.snackBar.open('Failed to load parts list for autocomplete.', 'Close', { duration: 5000 });
          }
        });
      }
    }//end ngOnInit()

  /**
   * Filter function for the Mat Autocomplete.
   */
  private _filter(value: string): CmlPart[] {
      const filterValue = value.toLowerCase();
      
      // Filter by part ID or part Name
      return this.partsList.filter(part => 
        part.partId.toLowerCase().includes(filterValue) || 
        part.partName.toLowerCase().includes(filterValue)
      );
  }

  /**
   * Helper function to display the Part ID in the input field.
   */
  public displayPart(partId: string): string {
    return partId || '';
  }

  /**
   * Prepares the final CML object and closes the dialog.
   */
  onSave() {
    
    // Temporarily enable disabled fields (cmlTag, partId) to retrieve their final values
    if (this.isEditMode) {
      this.cmlForm.get('cmlTag')?.enable();
      this.cmlForm.get('partId')?.enable();
    }
    
    if (this.cmlForm.invalid) {
      this.cmlForm.markAllAsTouched();
      
      // Re-disable fields
      if (this.isEditMode) {
        this.cmlForm.get('cmlTag')?.disable();
        this.cmlForm.get('partId')?.disable();
      }
      return;
    }

    const formValue = this.cmlForm.value;

    // Create the CML DTO object
    const newCmlItem: CML = {
      cmlId: this.data?.cmlId ?? 0, // Retain ID if editing
      cmlTag: formValue.cmlTag,
      partId: parseInt(formValue.partId), // Ensure partId is an integer
      nominalThickness: formValue.nominalThickness,
      minimumRequiredThickness: formValue.minimumRequiredThickness,
      materialOfConstruction: formValue.materialOfConstruction,
      description: formValue.description,
      locationDetails: formValue.locationDetails,
    };

    this.dialogRef.close(newCmlItem);
    
    // Re-disable fields after dialog close
    if (this.isEditMode) {
      this.cmlForm.get('cmlTag')?.disable();
      this.cmlForm.get('partId')?.disable();
    }
  }//end onSave()
  
  onCancel(): void {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
	if (this.partIdSubscription) {
	    this.partIdSubscription.unsubscribe(); 
	  }
  }
  
  // Map inspection task to list of part typeahead
  mapParts(tasks : InspectionTask[]) : CmlPart[] {
	let cmlParts : CmlPart[] = [];
	
	tasks.forEach(task => {
		cmlParts.push({
			partId : '' + task.partId,
			partName : task.partName
		})
	});
	
	return cmlParts;
  }
}