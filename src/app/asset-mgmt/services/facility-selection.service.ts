import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FacilityDisplayData } from './facility.service';

@Injectable({
  providedIn: 'root'
})
export class FacilitySelectionService {
  private selectedFacilitySubject = new BehaviorSubject<FacilityDisplayData | null>(null);
  public selectedFacility$ = this.selectedFacilitySubject.asObservable();

  constructor() { }

  selectFacility(facility: FacilityDisplayData): void {
    this.selectedFacilitySubject.next(facility);
  }

  clearSelection(): void {
    this.selectedFacilitySubject.next(null);
  }

  getCurrentSelection(): FacilityDisplayData | null {
    return this.selectedFacilitySubject.value;
  }
}
