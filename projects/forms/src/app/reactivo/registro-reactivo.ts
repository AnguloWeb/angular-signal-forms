import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { catchError, map, of, switchMap, take, timer } from 'rxjs';
import { Disponibilidad, RegistroApi } from '../comun/api';
import { ErroresReactivo } from './errores-reactivo';

const clavesIguales: ValidatorFn = (g: AbstractControl) =>
  g.get('clave')?.value === g.get('confirmacion')?.value
    ? null
    : { distinta: true };

@Component({
  selector: 'app-registro',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule, ErroresReactivo],
  templateUrl: './registro-reactivo.html',
})
export class RegistroReactivo {
  private readonly api = inject(RegistroApi);
  private readonly http = inject(HttpClient);
  enviando = false;

  private readonly usuarioLibre: AsyncValidatorFn = (control) =>
    timer(300).pipe(
      switchMap(() =>
        this.http.get<Disponibilidad>(`/api/usuarios/${control.value}`),
      ),
      map((r) => (r.libre ? null : { ocupado: true })),
      catchError(() => of({ sinRed: true })),
      take(1),
    );

  readonly form = new FormGroup(
    {
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      correo: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      usuario: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3)],
        asyncValidators: [this.usuarioLibre],
      }),
      clave: new FormControl('', {
        nonNullable: true,
        validators: [Validators.minLength(8)],
      }),
      confirmacion: new FormControl('', { nonNullable: true }),
      tipo: new FormControl<'persona' | 'empresa'>('persona', {
        nonNullable: true,
      }),
      empresa: new FormGroup({
        nombre: new FormControl('', { nonNullable: true }),
        nit: new FormControl('', { nonNullable: true }),
        telefono: new FormControl('', { nonNullable: true }),
      }),
      telefonos: new FormArray(
        [this.telefono()],
        [Validators.minLength(1)],
      ),
      terminos: new FormControl(false, {
        nonNullable: true,
        validators: [Validators.requiredTrue],
      }),
    },
    { validators: [clavesIguales] },
  );

  constructor() {
    const empresa = this.form.controls.empresa;
    empresa.disable();
    this.form.controls.tipo.valueChanges
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((tipo) => {
        const { nombre, nit, telefono } = empresa.controls;
        if (tipo === 'empresa') {
          empresa.enable();
          nombre.setValidators(Validators.required);
          nit.setValidators(Validators.pattern(/^\d{9}-\d$/));
          telefono.setValidators(Validators.required);
        } else {
          empresa.disable();
          nombre.clearValidators();
          nit.clearValidators();
          telefono.clearValidators();
        }
        nombre.updateValueAndValidity();
        nit.updateValueAndValidity();
        telefono.updateValueAndValidity();
      });
  }

  private telefono() {
    return new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^\+?[\d ]{7,15}$/),
      ],
    });
  }

  agregarTelefono() {
    this.form.controls.telefonos.push(this.telefono());
  }

  quitarTelefono(i: number) {
    this.form.controls.telefonos.removeAt(i);
  }

  async enviar() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.enviando = true;
    const r = await this.api.registrar(this.form.getRawValue());
    this.enviando = false;
    if ('error' in r) {
      this.form.controls.correo.setErrors({ servidor: true });
      return;
    }
    this.form.reset();
  }
}
