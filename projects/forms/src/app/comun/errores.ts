import { Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/** Errores de un campo, solo cuando el usuario ya lo tocó. */
@Component({
  selector: 'app-errores',
  template: `
    @if (campo()().touched()) {
      @for (error of campo()().errors(); track error.kind) {
        <small class="error">{{ error.message }}</small>
      }
    }
  `,
})
export class Errores {
  readonly campo = input.required<FieldTree<unknown>>();
}
