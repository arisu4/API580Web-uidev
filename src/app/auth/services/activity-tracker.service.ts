import { Injectable } from '@angular/core';
import { BehaviorSubject, fromEvent, merge, Observable } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ActivityTrackerService {
  private lastActivityTime: number = Date.now();
  private activitySubject = new BehaviorSubject<number>(this.lastActivityTime);
  
  public activity$ = this.activitySubject.asObservable();

  constructor() {
    this.initActivityTracking();
  }

  private initActivityTracking(): void {
    // Track user activity through various DOM events
    const activityEvents = [
      fromEvent(document, 'click'),
      fromEvent(document, 'keydown'),
      fromEvent(document, 'mousemove'),
      fromEvent(document, 'scroll'),
      fromEvent(document, 'touchstart')
    ];

    // Merge all activity events and debounce to avoid excessive updates
    merge(...activityEvents)
      .pipe(debounceTime(1000)) // Update at most once every 500ms
      .subscribe(() => {
        this.updateActivity();
      });
  }

  private updateActivity(): void {
    this.lastActivityTime = Date.now();
    this.activitySubject.next(this.lastActivityTime);
  }

  getLastActivityTime(): number {
    return this.lastActivityTime;
  }

  isActiveWithinMinutes(minutes: number): boolean {
    const currentTime = Date.now();
    const timeSinceLastActivity = currentTime - this.lastActivityTime;
    return timeSinceLastActivity < (minutes * 60 * 1000);
  }
}
