import { Component } from '@angular/core';
import { CONSEJOS, ENLACES } from './comun/datos';
import { RegistroComponent } from './registro';

/** Página con Signal Forms. OnPush es la estrategia por defecto en v22. */
@Component({
  selector: 'app-encabezado',
  template: `
    <strong>Nube</strong>
    <nav>
      @for (e of enlaces; track e) {
        <a>{{ e }}</a>
      }
    </nav>
  `,
  host: { class: 'encabezado' },
})
export class Encabezado {
  readonly enlaces = ENLACES;
}

@Component({
  selector: 'app-ayuda',
  template: `
    <h2>Antes de empezar</h2>
    <ul>
      @for (c of consejos; track c) {
        <li>{{ c }}</li>
      }
    </ul>
  `,
  host: { class: 'ayuda' },
})
export class Ayuda {
  readonly consejos = CONSEJOS;
}

@Component({
  selector: 'app-root',
  imports: [Encabezado, RegistroComponent, Ayuda],
  template: `
    <app-encabezado />
    <main>
      <app-registro />
      <app-ayuda />
    </main>
  `,
})
export class App {}
