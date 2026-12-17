import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { servidorFalso } from './app/comun/api';
import { AppReactivo } from './app/reactivo/app-reactivo';

/** Reactive Forms con zone.js (polyfill en angular.json) y Eager. */
bootstrapApplication(AppReactivo, {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withInterceptors([servidorFalso])),
  ],
}).catch((err) => console.error(err));
