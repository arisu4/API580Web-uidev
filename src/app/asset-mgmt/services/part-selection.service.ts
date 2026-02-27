import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { PartDisplayData } from './part.service';

@Injectable({
  providedIn: 'root'
})
export class PartSelectionService {
  private selectedPartSubject = new BehaviorSubject<PartDisplayData | null>(null);

  // Observable for components to subscribe to
  selectedPart$: Observable<PartDisplayData | null> = this.selectedPartSubject.asObservable();

  constructor() {}

  // Select a part
  selectPart(part: PartDisplayData): void {
    this.selectedPartSubject.next(part);
  }

  // Clear the selection
  clearSelection(): void {
    this.selectedPartSubject.next(null);
  }

  // Get the currently selected part (synchronous)
  getSelectedPart(): PartDisplayData | null {
    return this.selectedPartSubject.value;
  }

  // Check if a specific part is selected
  isPartSelected(part: PartDisplayData): boolean {
    const selected = this.selectedPartSubject.value;
    return selected ? selected.partId === part.partId : false;
  }
}
