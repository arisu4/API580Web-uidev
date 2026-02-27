/**
 * Application Config
 * 
 * Change History
 * ================
 * 13 Sep, 2025: Added application initializer for auth token 
 */
import { ApplicationConfig, importProvidersFrom, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { ReactiveFormsModule } from '@angular/forms';

import { of } from 'rxjs';

import { routes } from './app.routes';
import { apiInterceptor } from './interceptors/api.interceptor';

// Import Highcharts and the provider function
import { provideHighcharts } from 'highcharts-angular';

/**
 * Factory function to initialize the application data.
 * This runs before any component loads.
 */
export function initApp() {
    // The factory returns the actual initializer function.
    return () => {
        // App initialization is now minimal - authentication and data loading happens after login
        console.log('App initialization complete - authentication will happen after login');
        return of(null);
    };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    provideHttpClient(withInterceptors([apiInterceptor])),
    { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
	
	//App Initialization
	provideAppInitializer(initApp()),
	
	// Add the Highcharts provider here
    provideHighcharts(), 

    importProvidersFrom(
      MatToolbarModule,
      MatSidenavModule,
      MatListModule,
      MatIconModule,
      MatButtonModule,
      MatFormFieldModule,
      MatInputModule,
      MatTableModule,
      MatMenuModule,
      MatExpansionModule,
      MatProgressSpinnerModule,
      MatSnackBarModule,
      MatDividerModule,
      MatChipsModule,
      MatCardModule,
      MatDatepickerModule,
      MatNativeDateModule,
      ReactiveFormsModule
    )
  ]
};
