import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

const MENSAJES: Record<string, string> = {
  required: 'Este campo es obligatorio',
  email: 'Ese correo no es válido',
  minlength: 'Es demasiado corto',
  pattern: 'El formato no es válido',
  ocupado: 'Ese usuario ya existe',
  sinRed: 'No pudimos comprobar el usuario',
  distinta: 'Las claves no coinciden',
  servidor: 'Ese correo ya tiene una cuenta',
};

/** Errores de un control, solo cuando el usuario ya lo tocó. */
@Component({
  selector: 'app-errores',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (control().touched && control().errors; as errores) {
      @for (clave of claves(errores); track clave) {
        <small class="error">{{ mensajes[clave] }}</small>
      }
    }
  `,
})
export class ErroresReactivo {
  readonly control = input.required<AbstractControl>();
  readonly mensajes = MENSAJES;

  claves(errores: object) {
    return Object.keys(errores);
  }
}
