/**
 * Abstract part list component to show part details
 * 
 * Change History
 * ================
 * 29 Dec, 2025: Created
 */
import { Directive, inject } from '@angular/core';

import { lastValueFrom } from 'rxjs';

import { MatDialog } from '@angular/material/dialog'; 
import { MatSnackBar } from '@angular/material/snack-bar';

import { PartService } from '../../../asset-mgmt/services/part.service';
import { PartViewDialogComponent } from 'src/app/asset-mgmt/components/part/part-view-dialog.component';


@Directive() // No selector needed for abstract base classes
export abstract class PartList {
	loadingPartId: string | null = null;

  // Use 'inject' for cleaner inheritance (avoids super() constructor issues)
  protected snackBar = inject(MatSnackBar);
  protected dialog = inject(MatDialog);
  protected partService = inject(PartService);
  
  async viewPartDetails(partIdStr : string) {
	  this.loadingPartId = partIdStr;
	  try {
	  	let partId: number = Number(partIdStr);
	      let partData = await lastValueFrom(this.partService.getPartById(partId));
	  	//alert("Part data:" + JSON.stringify(partData));
	  	
	  	const dialogRef = this.dialog.open(PartViewDialogComponent, {
	  	  width: 'auto',
	  	  maxWidth: '90vw',
	  	  minWidth: '700px',
	  	  maxHeight: '85vh',
	  	  height: 'auto',
	  	  data: { part: partData },
	  	  panelClass: 'part-view-dialog-panel',
	  	  autoFocus: false,
	  	  restoreFocus: true
	  	});
	
	  	dialogRef.afterClosed().subscribe(result => {
	  	  // console.log('Part view dialog closed');
	  	});
	  	
	  } catch (error) {
	    console.error('Failed to get part details:', error);
	    this.snackBar.open('Failed to get part details.', 'Close', {
	      duration: 5000,
	      horizontalPosition: 'center',
	      verticalPosition: 'top'
	    });
	  } finally {
	  	this.loadingPartId = null;
	  }
  }//end viewPartDetails()
  
}//end PartList