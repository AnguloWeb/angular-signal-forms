import { bootstrapApplication } from '@angular/platform-browser';
import { PlanS } from './app/grande/signal';

/** Bench «grande»: Signal Forms, zoneless y OnPush (defaults de v21/v22). */
bootstrapApplication(PlanS).catch((err) => console.error(err));
