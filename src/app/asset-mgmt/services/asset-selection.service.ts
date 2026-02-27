import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AssetDTO } from './asset.service';

@Injectable({
  providedIn: 'root'
})
export class AssetSelectionService {
  private selectedAssetSubject = new BehaviorSubject<AssetDTO | null>(null);
  
  selectedAsset$: Observable<AssetDTO | null> = this.selectedAssetSubject.asObservable();

  constructor() {}

  selectAsset(asset: AssetDTO): void {
    this.selectedAssetSubject.next(asset);
  }

  clearSelection(): void {
    this.selectedAssetSubject.next(null);
  }

  getCurrentSelection(): AssetDTO | null {
    return this.selectedAssetSubject.value;
  }
}
