import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PlanR } from './app/grande/reactivo';

/** Bench «grande»: Reactive Forms anidados, Eager y zone.js. */
bootstrapApplication(PlanR, {
  providers: [provideZoneChangeDetection({ eventCoalescing: true })],
}).catch((err) => console.error(err));
