/**
 * Risk cost service
 * 
 * Change History:
 * ================
 * 01 Jan, 2026: Created
 * 
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, shareReplay, catchError, take } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

export interface CostConfig {
  unitRepairCost: number;       // Cost to replace/repair 1m of pipe ($)
  dailyProductionLoss: number; // Revenue lost per day of downtime ($)
  cleanupCostPerLitre: number; // Environmental cleanup cost ($)
  fluidVolume: number;         // Estimated volume that could leak (L)
  shutdownDays: number;        // Estimated days to repair
}

export interface InspectionMethodDTO {
  id: number;
  methodName: string;
  methodCode: string;
  cost: number;
  description: string;
}

export interface CofEconomicLookupDTO {
  cofCatCode: string; // 'A', 'B', 'C', etc.
  minEconomicCost: number; // The dollar value for this category
}

@Injectable({
  providedIn: 'root'
})
export class RBICostService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/md/inspection-methods`;
  private readonly cofLookupUrl = `${environment.apiBaseUrl}/api/ra/cof-categories`;
  
  private costCache$: Observable<Map<string, number>> | null = null;
  private cofCostCache$: Observable<Map<string, number>> | null = null;

  constructor(private http: HttpClient) {}

  /**
   * Internal helper to initialize or return the cached observable.
   * shareReplay(1) ensures the HTTP call and Map transformation happen only once.
   */
  public getCostMap(): Observable<Map<string, number>> {
    if (!this.costCache$) {
      this.costCache$ = this.http.get<InspectionMethodDTO[]>(this.apiUrl).pipe(
        map(methods => {
          const cacheMap = new Map<string, number>();
          methods.forEach(m => cacheMap.set(m.methodCode, m.cost));
          return cacheMap;
        }),
        shareReplay(1),
        catchError(err => {
          this.costCache$ = null; // Reset cache on failure so next call retries
          return throwError(() => err);
        })
      );
    }
    return this.costCache$;
  }
  
  /**
   * Gets the cost for a specific method code.
   * Usage: getCostByInspectionMethod('RT-10').subscribe(cost => ...)
   */
  getCostByInspectionMethod(methodCode: string): Observable<number> {
    return this.getCostMap().pipe(
      map(cache => cache.get(methodCode) ?? 0)
    );
  }
  
  /**
     * Fetches and caches the mapping of CoF Codes (A, B, C) to Dollar Values.
     */
  getCofCostMap(): Observable<Map<string, number>> {
      if (!this.cofCostCache$) {
        this.cofCostCache$ = this.http.get<CofEconomicLookupDTO[]>(this.cofLookupUrl).pipe(
          map(lookups => {
            const cacheMap = new Map<string, number>();
            lookups.forEach(item => cacheMap.set(item.cofCatCode, item.minEconomicCost));
            return cacheMap;
          }),
          shareReplay(1),
          catchError(err => {
            this.cofCostCache$ = null;
            return throwError(() => err);
          })
        );
      }
      return this.cofCostCache$;
  }
  
  /**
     * Translates a category code into a dollar amount.
     * Usage: getCofCostByCategory('C').subscribe(val => ...)
     */
    getCofCostByCategory(category: string): Observable<number> {
      return this.getCofCostMap().pipe(
        map(cache => cache.get(category) ?? 0)
      );
    }

  /**
   * Clears the cache and forces a fresh reload from the server on the next request.
   */
  refreshCache(): void {
    this.costCache$ = null;
  }
  
  /* --- Risk and Financial Calculation Logic --- */

  /**
   * Calculates Financial Consequence of Failure (CoF_fin)
   */
  calculateFinancialConsequence(config: CostConfig): number {
    const assetDamage = config.unitRepairCost;
    const productionLoss = config.dailyProductionLoss * config.shutdownDays;
    const environmentalCost = config.cleanupCostPerLitre * config.fluidVolume;
    return assetDamage + productionLoss + environmentalCost;
  }

  /**
   * Estimates current "Risk Cost" based on Wall Loss percentage.
   */
  calculateRiskCost(wallLossPercentage: number, totalFinancialConsequence: number): number {
    // Exponential aging curve: PoF increases sharply as wall loss exceeds 50%
    const pof = Math.pow(wallLossPercentage / 100, 3); 
    return pof * totalFinancialConsequence;
  }

  /**
   * Cost Optimization Decision
   */
  shouldInspectNow(inspectionCost: number, currentRiskCost: number): boolean {
    return inspectionCost < currentRiskCost;
  }
}