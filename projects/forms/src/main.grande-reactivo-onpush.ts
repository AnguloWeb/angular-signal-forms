import { bootstrapApplication } from '@angular/platform-browser';
import { PlanR } from './app/grande/reactivo-onpush';

/** Bench «grande», tercera variante: los mismos Reactive Forms anidados, pero OnPush y zoneless. */
bootstrapApplication(PlanR).catch((err) => console.error(err));
