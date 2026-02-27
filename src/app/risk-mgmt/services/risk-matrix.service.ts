import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, take, switchMap, map, shareReplay } from 'rxjs';
import { PofCategory, CofCategory, RiskLevel } from '../../core/model/risk-model';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root' // Cleaned up character before 'providedIn'
})
export class RiskMatrixService {
  // Define the base URL for your API endpoints
  private readonly apiUrl = `${environment.apiBaseUrl}/api/ra/risk-matrix`;

  // --- Caching Subjects ---
  private pofCategories$$ = new BehaviorSubject<PofCategory[]>([]);
  private cofCategories$$ = new BehaviorSubject<CofCategory[]>([]);
  private riskLevels$$ = new BehaviorSubject<RiskLevel[]>([]);

  // --- Internal Memoization Observables ---
  // These will store the result of the HTTP request using shareReplay, ensuring the fetch is only run once.
  private pofFetch$?: Observable<PofCategory[]>;
  private cofFetch$?: Observable<CofCategory[]>;
  private riskLevelsFetch$?: Observable<RiskLevel[]>;

  // --- Public Observables for Components to Subscribe ---
  // Components subscribe to these to get the current cached value instantly.
  public pofCategories$: Observable<PofCategory[]> = this.pofCategories$$.asObservable();
  public cofCategories$: Observable<CofCategory[]> = this.cofCategories$$.asObservable();
  public riskLevels$: Observable<RiskLevel[]> = this.riskLevels$$.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Loads all three category tables.
   * Components should call this once, typically in an APP_INITIALIZER or a main guard.
   */
  public loadAllCategories(): Observable<any> {
    console.log("Loading risk categories...");
    // We chain the fixed load functions which now guarantee a single request execution.
    return this.loadPofCategories().pipe(
      switchMap(() => this.loadCofCategories()),
      switchMap(() => this.loadRiskLevels()),
      take(1) // Complete after initial load sequence
    );
  }

  /**
   * Loads PoF Categories, caches the result, and ensures only one HTTP request is fired.
   * @returns Observable of PofCategory[]
   */
  public loadPofCategories(): Observable<PofCategory[]> {
    // 1. Check if the cache is already populated
    if (this.pofCategories$$.getValue().length > 0) {
      return this.pofCategories$; // Return the observable stream of the fully loaded, cached data
    }

    // 2. Check if a request is already active or memoized
    if (!this.pofFetch$) {
      // 3. Create the request, cache the result, and share it
      this.pofFetch$ = this.http.get<PofCategory[]>(`${this.apiUrl}/pof-categories`).pipe(
        // Use tap to update the BehaviorSubject with the fetched data
        tap(data => this.pofCategories$$.next(data)),
        // shareReplay({ bufferSize: 1, refCount: true }) ensures:
        // a) The HTTP request is only executed once (single subscription).
        // b) Subsequent subscribers receive the result instantly (replayed value).
        shareReplay({ bufferSize: 1, refCount: true })
      );
    }

    // 4. Return the shared/memoized request observable
    return this.pofFetch$;
  }

  /**
   * Loads CoF Categories, caches the result, and ensures only one HTTP request is fired.
   */
  public loadCofCategories(): Observable<CofCategory[]> {
    if (this.cofCategories$$.getValue().length > 0) {
      return this.cofCategories$;
    }

    if (!this.cofFetch$) {
      this.cofFetch$ = this.http.get<CofCategory[]>(`${this.apiUrl}/cof-categories`).pipe(
        tap(data => this.cofCategories$$.next(data)),
        shareReplay({ bufferSize: 1, refCount: true })
      );
    }
    return this.cofFetch$;
  }

  /**
   * Loads Risk Levels (the matrix), caches the result, and ensures only one HTTP request is fired.
   */
  public loadRiskLevels(): Observable<RiskLevel[]> {
    if (this.riskLevels$$.getValue().length > 0) {
      return this.riskLevels$;
    }

    if (!this.riskLevelsFetch$) {
      this.riskLevelsFetch$ = this.http.get<RiskLevel[]>(`${this.apiUrl}/risk-levels`).pipe(
        tap(data => this.riskLevels$$.next(data)),
        shareReplay({ bufferSize: 1, refCount: true })
      );
    }
    return this.riskLevelsFetch$;
  }

  // --- Utility Methods for Data Retrieval ---

  /**
   * Returns a specific PoF Category by ID, utilizing the cached data.
   */
  public getPofCategory(id: number): string  {
    // Synchronously access the cached array
    const categories = this.pofCategories$$.getValue();
    const found = categories.find(c => c.pofCatId === id);
    
    // We return the 'name' property as the category string
    return found ? found.levelName : '';
  }
  
  public getPofNumber(levelName : string) {
	const categories = this.pofCategories$$.getValue();
	const found = categories.find(c => c.levelName === levelName);

	// We return the 'id' property
	return found ? found.pofCatId : '';	
  }

  /**
   * Returns a specific CoF Category by ID, utilizing the cached data.
   */
  public getCofCategory(catCode: string): string  {
    // Synchronously access the cached array
    const categories = this.cofCategories$$.getValue();
    const found = categories.find(c => c.cofCatCode === catCode);
    
    return found ? found.description : '';
  }
  
  // Return the code from level i.e. High, Medium, Low -> A, B, C
  public getCofCode(catLevel: string): string  {
      // Synchronously access the cached array
      const categories = this.cofCategories$$.getValue();
      const found = categories.find(c => c.description === catLevel);
      
      return found ? found.cofCatCode : '';
  }

  /**
   * Returns a specific risk level based on code e.g. 5A
   */
  public getRiskLevel(riskCode: string): string  {
    // Synchronously access the cached array
    const riskLevels = this.riskLevels$$.getValue();
    const found = riskLevels.find(c => c.riskLevelCode === riskCode);
    
    return found ? found.riskDescription : '';
  }
  
  public getRiskDescription(riskLevel : string) : string {
    // This synchronous method now safely accesses the BehaviorSubject which is guaranteed
    // to be populated (if loadAllCategories was called and completed).
    let desc = '';
    const riskLevels: RiskLevel[] = this.riskLevels$$.getValue(); 

    // Using find is more efficient as it stops after the first match
    const foundLevel = riskLevels.find(level => level.riskDescription === riskLevel);
    if (foundLevel) {
        // Now 'foundLevel' is a single RiskLevel object, and the properties exist
        desc = `PoF: ${foundLevel.pofCatId}, Cof: ${foundLevel.cofCatCode}`;
    }
    console.log("Desc for risk Level " + riskLevel + ", is:" + desc);

    return desc;
  }

}
