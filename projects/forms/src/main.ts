import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { servidorFalso } from './app/comun/api';

/** Signal Forms, zoneless (default desde v21) y OnPush (default desde v22). */
bootstrapApplication(App, {
  providers: [provideHttpClient(withInterceptors([servidorFalso]))],
}).catch((err) => console.error(err));
