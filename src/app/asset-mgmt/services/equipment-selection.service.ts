import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { EquipmentData } from '../components/equipment/equipment.component';

@Injectable({
  providedIn: 'root'
})
export class EquipmentSelectionService {
  private selectedEquipmentSubject = new BehaviorSubject<EquipmentData | null>(null);
  public selectedEquipment$ = this.selectedEquipmentSubject.asObservable();

  constructor() { }

  selectEquipment(equipment: EquipmentData): void {
    this.selectedEquipmentSubject.next(equipment);
  }

  clearSelection(): void {
    this.selectedEquipmentSubject.next(null);
  }

  getCurrentSelection(): EquipmentData | null {
    return this.selectedEquipmentSubject.value;
  }
}
