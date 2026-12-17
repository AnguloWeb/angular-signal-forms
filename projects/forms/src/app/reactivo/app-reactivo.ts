import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CONSEJOS, ENLACES } from '../comun/datos';
import { RegistroReactivo } from './registro-reactivo';

/** La misma página «a la antigua»: Eager (la antigua Default) con zone.js. */
@Component({
  selector: 'app-encabezado',
  changeDetection: ChangeDetectionStrategy.Eager,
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
export class EncabezadoEager {
  readonly enlaces = ENLACES;
}

@Component({
  selector: 'app-ayuda',
  changeDetection: ChangeDetectionStrategy.Eager,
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
export class AyudaEager {
  readonly consejos = CONSEJOS;
}

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [EncabezadoEager, RegistroReactivo, AyudaEager],
  template: `
    <app-encabezado />
    <main>
      <app-registro />
      <app-ayuda />
    </main>
  `,
})
export class AppReactivo {}
