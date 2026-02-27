/** 
 * Create / Update DLR
 * 
 * Change History
 * ===============
 * 04 Dec, 2025: Created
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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { DLRItem } from '../../../core/model/dlr';
import { Observable, Subscription, map, startWith } from 'rxjs';

import { InspectionTask } from 'src/app/core/model/inspection';;
import { InspectionService } from '../../../inspection-mgmt/services/inspection.service';

// Mock Part Data (Replace with an actual service call)
interface DLRPart {
  partId: string;
  partName: string;
}


@Component({
  selector: 'app-dlr-entry-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDatepickerModule,
    MatAutocompleteModule, // NEW
	MatDialogTitle,
	MatDialogContent,
	MatDialogActions,
	MatDialogClose,
	MatSnackBarModule
  ],
  // Provide the date adapter necessary for MatDatepicker
  providers: [provideNativeDateAdapter()],
  styleUrl: './dlr-entry-dialog.component.scss',
  templateUrl: './dlr-entry-dialog.component.html',
})
export class DLREntryDialogComponent implements OnInit, OnDestroy { // Added OnDestroy
  loading : boolean = false;
  
  // Use inject for dependency injection (Angular 16+ style)
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<DLREntryDialogComponent>);
  public data: DLRItem | undefined = inject(MAT_DIALOG_DATA, { optional: true });

  public dlrForm!: FormGroup;
  public isEditMode: boolean = false;
  public filteredParts$!: Observable<DLRPart[]>; // Observable for the type-ahead
  private partIdSubscription!: Subscription; // To manage cleanup
  
  public partsList: DLRPart[] = []; // <-- NEW PROPERTY

  public repairMethods: string[] = [
    'Composite Wrap (Type A)',
    'Non-Code Weld Overlay',
    'Sealant Injection',
    'Mechanical Clamp',
    'Epoxy Patch'
  ];
  
  constructor(private inspectionService: InspectionService,
		      private snackBar: MatSnackBar) {}

			    
  ngOnInit(): void {
      this.isEditMode = !!this.data;

      // --- Step 1: Initialize the Form ---
      const partIdValue = this.data?.partId || '';
      const partNameValue = this.data?.partName || '';
      // partId should be disabled in edit mode
      const isPartIdDisabled = this.isEditMode; 
	  
      this.dlrForm = this.fb.group({
        partId: [{ value: partIdValue, disabled: isPartIdDisabled }, Validators.required],
		dlrNumber: [this.data?.dlrNumber || '', Validators.required],
        partName: [{ value: partNameValue, disabled: true }, Validators.required], 
        repairDate: [this.data?.repairDate ? new Date(this.data.repairDate) : null, Validators.required],
        definedLifeYears: [this.data?.definedLifeYears || null, [Validators.required, Validators.min(1), Validators.max(50)]],
        repairMethod: [this.data?.repairMethod || '', Validators.required],
      });

      // --- Step 2: Conditional Setup for Type-Ahead (New Record Only) ---
      // If we are NOT in edit mode, fetch the parts list and set up the autocomplete.
      if (!this.isEditMode) {
        this.inspectionService.getPendingTasks('').subscribe({
          next: (parts) => {
            this.partsList = this.mapParts(parts);

            // 1. Setup the type-ahead filtering
            this.filteredParts$ = this.dlrForm.get('partId')!.valueChanges.pipe(
              startWith(partIdValue), 
              map(value => this._filter(value || '')),
            );

            // 2. Setup auto-population for partName on selection
            this.partIdSubscription = this.dlrForm.get('partId')!.valueChanges.subscribe(partIdOrName => {
                // Now uses the fetched this.partsList
                const selectedPart = this.partsList.find(p => p.partId === partIdOrName); 
                
                if (selectedPart) {
                  this.dlrForm.get('partName')!.patchValue(selectedPart.partName);
                  this.dlrForm.get('partName')!.markAsDirty();
                } else {
                   this.dlrForm.get('partName')!.patchValue('');
                }
            });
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
   * Filters by part ID or part Name (case-insensitive).
   */
  private _filter(value: string): DLRPart[] {
      const filterValue = value.toLowerCase();
      
      // Simplifed logic: just filter based on the input text
      return this.partsList.filter(part => 
        part.partId.toLowerCase().includes(filterValue) || 
        part.partName.toLowerCase().includes(filterValue)
      );
  }

  /**
   * Helper function to display the Part ID in the input field.
   */
  public displayPart(partId: string): string {
    // If the input is the ID, return the ID. This is necessary for when the selection is done.
    return partId || '';
  }

  /**
   * Calculates the Next Required Action Date (NRAD) and prepares the final DLR object.
   * Closes the dialog, passing the new item back to the calling component.
   */
  async onSave() {
    // Need to get the disabled 'partName' value from the controls directly
    const partNameValue = this.dlrForm.get('partName')?.value;
	const partIdValue = this.dlrForm.get('partId')?.value;
    // Temporarily enable partName for validation check and final value retrieval
    this.dlrForm.get('partName')?.enable(); 
    
    if (this.dlrForm.invalid) {
      this.dlrForm.markAllAsTouched();
      this.dlrForm.get('partName')?.disable(); // Re-disable
      return;
    }

    const formValue = this.dlrForm.value;
    const repairDate: Date = formValue.repairDate;
    const definedLifeYears: number = formValue.definedLifeYears;

    // Calculate Next Required Action Date (NRAD)
    const nextActionDate = new Date(repairDate);
    nextActionDate.setFullYear(repairDate.getFullYear() + definedLifeYears);

    // Create the new DLR Item object
    const newDlrItem: DLRItem = {
      // Map new form fields back to DLRItem properties
      partId: partIdValue, // Using partId for equipmentTag
	  dlrNumber: "DLR-500",
      partName: formValue.partName, // Using partName for component
      repairDate: repairDate,
      definedLifeYears: definedLifeYears,
      repairMethod: formValue.repairMethod,
      nextActionDate: nextActionDate,
	  repairCompletionStatus : 'DONE',
      
      dlrId: this.data?.dlrId || 0,
      status: 'Active', 
      remainingLifeDays: 0,
      riskLevel: 'Low' 
    };

    this.dialogRef.close(newDlrItem);
    this.dlrForm.get('partName')?.disable(); // Re-disable after use
  }//end onSave()
  
  /**
   * Closes the dialog without saving.
   */
  onCancel(): void {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
	if (this.partIdSubscription) {
	    this.partIdSubscription.unsubscribe(); // Cleanup the subscription
	  }
  }
  
  // Map inspection task to list of part typeahead
  mapParts(tasks : InspectionTask[]) : DLRPart[] {
	let dlrParts : DLRPart[] = [];
	
	tasks.forEach(task => {
		dlrParts.push({
			partId : '' + task.partId,
			partName : task.partName
		})
	});
	
	return dlrParts;
  }
  
}//end componentDLREntryDialogComponent