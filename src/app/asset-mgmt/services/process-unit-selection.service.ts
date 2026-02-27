import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ProcessUnitData } from './process-unit.service';

@Injectable({
  providedIn: 'root'
})
export class ProcessUnitSelectionService {
  private selectedProcessUnitSubject = new BehaviorSubject<ProcessUnitData | null>(null);
  public selectedProcessUnit$ = this.selectedProcessUnitSubject.asObservable();

  constructor() { }

  selectProcessUnit(processUnit: ProcessUnitData): void {
    this.selectedProcessUnitSubject.next(processUnit);
  }

  clearSelection(): void {
    this.selectedProcessUnitSubject.next(null);
  }

  getCurrentSelection(): ProcessUnitData | null {
    return this.selectedProcessUnitSubject.value;
  }
}
