import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CorrosionLoopData } from '../components/corrosion-loop/corrosion-loop.component';

@Injectable({
  providedIn: 'root'
})
export class CorrosionLoopSelectionService {
  private selectedCorrosionLoopSubject = new BehaviorSubject<CorrosionLoopData | null>(null);
  public selectedCorrosionLoop$ = this.selectedCorrosionLoopSubject.asObservable();

  constructor() { }

  selectCorrosionLoop(corrosionLoop: CorrosionLoopData): void {
    this.selectedCorrosionLoopSubject.next(corrosionLoop);
  }

  clearSelection(): void {
    this.selectedCorrosionLoopSubject.next(null);
  }

  getCurrentSelection(): CorrosionLoopData | null {
    return this.selectedCorrosionLoopSubject.value;
  }
}
