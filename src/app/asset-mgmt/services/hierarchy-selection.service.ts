/**
 * Unified Hierarchy Selection Service
 * 
 * Manages all hierarchical selections across the asset management module.
 * Replaces individual selection services (facility, process unit, equipment, 
 * corrosion loop, asset, part) with a single, centralized service.
 * 
 * Hierarchy levels:
 * 1. Facility
 * 2. Process Unit
 * 3. Equipment / Corrosion Loop (mutually exclusive at this level)
 * 4. Asset
 * 5. Part
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { FacilityDisplayData } from './facility.service';
import { ProcessUnitData } from './process-unit.service';
import { AssetDTO } from './asset.service';

export interface EquipmentData {
  coeId: number;
  coeName: string;
  coeType: number;
  processUnitIds: number[];
  description: string;
}

export interface CorrosionLoopData {
  coeId: number;
  coeName: string;
  coeType: number;
  processUnitIds: number[];
  description: string;
}

export interface PartDisplayData {
  partId?: number;
  partName: string;
  partDescription: string;
  assetId: number;
  assetName: string;
  partTypeId: number;
  partTypeName: string;
  facilityId?: number;
  facilityName?: string;
  processUnitId?: number;
  processUnitName?: string;
  circuitOrEquipmentId?: number;
  circuitOrEquipmentName?: string;
  [key: string]: any;
}

export interface HierarchySelections {
  facility: FacilityDisplayData | null;
  processUnit: ProcessUnitData | null;
  equipment: EquipmentData | null;
  corrosionLoop: CorrosionLoopData | null;
  asset: AssetDTO | null;
  part: PartDisplayData | null;
}

@Injectable({
  providedIn: 'root'
})
export class HierarchySelectionService {
  // Single state object containing all selections
  private selectionsSubject = new BehaviorSubject<HierarchySelections>({
    facility: null,
    processUnit: null,
    equipment: null,
    corrosionLoop: null,
    asset: null,
    part: null
  });

  // Observable for components to subscribe to all selections
  public selections$ = this.selectionsSubject.asObservable();

  // Individual observables for backward compatibility
  public facility$ = new BehaviorSubject<FacilityDisplayData | null>(null);
  public processUnit$ = new BehaviorSubject<ProcessUnitData | null>(null);
  public equipment$ = new BehaviorSubject<EquipmentData | null>(null);
  public corrosionLoop$ = new BehaviorSubject<CorrosionLoopData | null>(null);
  public asset$ = new BehaviorSubject<AssetDTO | null>(null);
  public part$ = new BehaviorSubject<PartDisplayData | null>(null);

  constructor() {}

  // ========== Facility Selection ==========
  selectFacility(facility: FacilityDisplayData): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      facility,
      // Clear dependent selections
      processUnit: null,
      equipment: null,
      corrosionLoop: null,
      asset: null,
      part: null
    });
    this.facility$.next(facility);
    this.processUnit$.next(null);
    this.equipment$.next(null);
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  clearFacility(): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      facility: null,
      processUnit: null,
      equipment: null,
      corrosionLoop: null,
      asset: null,
      part: null
    });
    this.facility$.next(null);
    this.processUnit$.next(null);
    this.equipment$.next(null);
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  // ========== Process Unit Selection ==========
  selectProcessUnit(processUnit: ProcessUnitData): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      processUnit,
      // Clear dependent selections
      equipment: null,
      corrosionLoop: null,
      asset: null,
      part: null
    });
    this.processUnit$.next(processUnit);
    this.equipment$.next(null);
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  clearProcessUnit(): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      processUnit: null,
      equipment: null,
      corrosionLoop: null,
      asset: null,
      part: null
    });
    this.processUnit$.next(null);
    this.equipment$.next(null);
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  // ========== Equipment Selection ==========
  selectEquipment(equipment: EquipmentData): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      equipment,
      // Equipment and corrosion loop are mutually exclusive
      corrosionLoop: null,
      // Clear dependent selections
      asset: null,
      part: null
    });
    this.equipment$.next(equipment);
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  clearEquipment(): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      equipment: null,
      asset: null,
      part: null
    });
    this.equipment$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  // ========== Corrosion Loop Selection ==========
  selectCorrosionLoop(corrosionLoop: CorrosionLoopData): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      corrosionLoop,
      // Equipment and corrosion loop are mutually exclusive
      equipment: null,
      // Clear dependent selections
      asset: null,
      part: null
    });
    this.corrosionLoop$.next(corrosionLoop);
    this.equipment$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  clearCorrosionLoop(): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      corrosionLoop: null,
      asset: null,
      part: null
    });
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  // ========== Asset Selection ==========
  selectAsset(asset: AssetDTO): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      asset,
      // Clear dependent selections
      part: null
    });
    this.asset$.next(asset);
    this.part$.next(null);
  }

  clearAsset(): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      asset: null,
      part: null
    });
    this.asset$.next(null);
    this.part$.next(null);
  }

  // ========== Part Selection ==========
  selectPart(part: PartDisplayData): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      part
    });
    this.part$.next(part);
  }

  clearPart(): void {
    const current = this.selectionsSubject.value;
    this.selectionsSubject.next({
      ...current,
      part: null
    });
    this.part$.next(null);
  }

  // ========== Clear All ==========
  clearAll(): void {
    this.selectionsSubject.next({
      facility: null,
      processUnit: null,
      equipment: null,
      corrosionLoop: null,
      asset: null,
      part: null
    });
    this.facility$.next(null);
    this.processUnit$.next(null);
    this.equipment$.next(null);
    this.corrosionLoop$.next(null);
    this.asset$.next(null);
    this.part$.next(null);
  }

  // ========== Clear from Level ==========
  clearFromLevel(level: 'facility' | 'processUnit' | 'equipment' | 'corrosionLoop' | 'asset' | 'part'): void {
    const current = this.selectionsSubject.value;
    const levelOrder = ['facility', 'processUnit', 'equipment','corrosionLoop', 'asset', 'part'];
    const clearFromIndex = levelOrder.indexOf(level);

    if (clearFromIndex === -1) return;

    const updated: HierarchySelections = { ...current };
    
    for (let i = clearFromIndex; i < levelOrder.length; i++) {
      const key = levelOrder[i] as keyof HierarchySelections;
      updated[key] = null;
    }

    // Also clear corrosion loop if clearing equipment or higher
    if (clearFromIndex <= levelOrder.indexOf('equipment')) {
      updated.corrosionLoop = null;
    }

    this.selectionsSubject.next(updated);
    
    // Update individual subjects
    if (clearFromIndex <= 0) this.facility$.next(null);
    if (clearFromIndex <= 1) this.processUnit$.next(null);
    if (clearFromIndex <= 2) {
      this.equipment$.next(null);
      this.corrosionLoop$.next(null);
    }
    if (clearFromIndex <= 3) this.asset$.next(null);
    if (clearFromIndex <= 4) this.part$.next(null);
  }

  // ========== Get Current Selections ==========
  getCurrentSelections(): HierarchySelections {
    return this.selectionsSubject.value;
  }

  getFacility(): FacilityDisplayData | null {
    return this.selectionsSubject.value.facility;
  }

  getProcessUnit(): ProcessUnitData | null {
    return this.selectionsSubject.value.processUnit;
  }

  getEquipment(): EquipmentData | null {
    return this.selectionsSubject.value.equipment;
  }

  getCorrosionLoop(): CorrosionLoopData | null {
    return this.selectionsSubject.value.corrosionLoop;
  }

  getAsset(): AssetDTO | null {
    return this.selectionsSubject.value.asset;
  }

  getPart(): PartDisplayData | null {
    return this.selectionsSubject.value.part;
  }

  // ========== Utility Methods ==========
  hasAnySelection(): boolean {
    const current = this.selectionsSubject.value;
    return Object.values(current).some(val => val !== null);
  }

  getActiveFilterCount(): number {
    const current = this.selectionsSubject.value;
    return Object.values(current).filter(val => val !== null).length;
  }
}
