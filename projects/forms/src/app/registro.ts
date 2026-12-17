import { Component, inject, signal } from '@angular/core';
import {
  applyEach,
  applyWhen,
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  pattern,
  required,
  validate,
  validateHttp,
} from '@angular/forms/signals';
import { Disponibilidad, RegistroApi } from './comun/api';
import { Errores } from './comun/errores';

interface Registro {
  nombre: string;
  correo: string;
  usuario: string;
  clave: string;
  confirmacion: string;
  tipo: 'persona' | 'empresa';
  empresa: { nombre: string; nit: string; telefono: string };
  telefonos: { numero: string }[];
  terminos: boolean;
}

const INICIAL: Registro = {
  nombre: '',
  correo: '',
  usuario: '',
  clave: '',
  confirmacion: '',
  tipo: 'persona',
  empresa: { nombre: '', nit: '', telefono: '' },
  telefonos: [{ numero: '' }],
  terminos: false,
};

@Component({
  selector: 'app-registro',
  imports: [FormField, FormRoot, Errores],
  templateUrl: './registro.html',
})
export class RegistroComponent {
  private readonly api = inject(RegistroApi);

  readonly modelo = signal<Registro>(INICIAL);

  readonly form = form(
    this.modelo,
    (p) => {
      required(p.nombre, { message: 'Escribe tu nombre' });
      required(p.correo, { message: 'Escribe tu correo' });
      email(p.correo, { message: 'Ese correo no es válido' });
      required(p.usuario, { message: 'Elige un usuario' });
      minLength(p.usuario, 3, { message: 'Mínimo 3 letras' });
      validateHttp(p.usuario, {
        request: ({ value }) => `/api/usuarios/${value()}`,
        onSuccess: (r: Disponibilidad) =>
          r.libre
            ? null
            : { kind: 'ocupado', message: 'Ese usuario ya existe' },
        onError: () => ({
          kind: 'sinRed',
          message: 'No pudimos comprobar el usuario',
        }),
        debounce: 300,
      });
      minLength(p.clave, 8, { message: 'Mínimo 8 caracteres' });
      validate(p.confirmacion, ({ value, valueOf }) =>
        value() === valueOf(p.clave)
          ? null
          : { kind: 'distinta', message: 'Las claves no coinciden' },
      );
      disabled(p.empresa, {
        when: ({ valueOf }) => valueOf(p.tipo) === 'persona',
      });
      applyWhen(
        p.empresa,
        ({ valueOf }) => valueOf(p.tipo) === 'empresa',
        (e) => {
          required(e.nombre, { message: 'Escribe la empresa' });
          pattern(e.nit, /^\d{9}-\d$/, { message: 'Formato 900123456-7' });
          required(e.telefono, { message: 'Un teléfono de contacto' });
        },
      );
      applyEach(p.telefonos, (t) => {
        required(t.numero, { message: 'Escribe el número' });
        pattern(t.numero, /^\+?[\d ]{7,15}$/, {
          message: 'Número no válido',
        });
      });
      minLength(p.telefonos, 1, { message: 'Al menos un teléfono' });
      required(p.terminos, { message: 'Acepta los términos' });
    },
    {
      submission: {
        action: async (f) => {
          const r = await this.api.registrar(f().value());
          if ('error' in r) {
            return {
              kind: 'servidor',
              message: 'Ese correo ya tiene una cuenta',
              fieldTree: f.correo,
            };
          }
          f().reset(INICIAL);
          return null;
        },
      },
    },
  );

  agregarTelefono() {
    this.modelo.update((m) => ({
      ...m,
      telefonos: [...m.telefonos, { numero: '' }],
    }));
  }

  quitarTelefono(i: number) {
    this.modelo.update((m) => ({
      ...m,
      telefonos: m.telefonos.filter((_, j) => j !== i),
    }));
  }
}
