// Copia de reactivo.ts con OnPush (para la app forms-grande-reactivo-onpush, zoneless): lo ÚNICO que cambia es
// la estrategia. Se regenera con: sed 's/ChangeDetectionStrategy.Eager/ChangeDetectionStrategy.OnPush/' reactivo.ts
import {
  afterEveryRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { startWith } from 'rxjs';
import { crearPlan, fb, render, Seccion, Subtarea, Tarea } from './datos';

const suma = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b || 0), 0);
const texto = (v: string, ...validators: ValidatorFn[]) =>
  new FormControl(v, { nonNullable: true, validators });

const fechasEnOrden: ValidatorFn = (g: AbstractControl) =>
  g.get('fin')!.value >= g.get('inicio')!.value ? null : { fechas: true };

const crearSubtarea = (s: Subtarea) =>
  new FormGroup({
    nombre: texto(s.nombre, Validators.required),
    horas: new FormControl<number | null>(s.horas, [
      Validators.required,
      Validators.min(1),
      Validators.max(40),
    ]),
    responsable: texto(s.responsable, Validators.required),
  });
type SubtareaForm = ReturnType<typeof crearSubtarea>;

const crearTarea = (t: Tarea) =>
  new FormGroup(
    {
      nombre: texto(t.nombre, Validators.required),
      tipo: new FormControl<'interna' | 'externa'>(t.tipo, { nonNullable: true }),
      proveedor: texto(t.proveedor),
      inicio: texto(t.inicio),
      fin: texto(t.fin),
      subtareas: new FormArray(t.subtareas.map(crearSubtarea), Validators.minLength(1)),
    },
    { validators: fechasEnOrden },
  );
type TareaForm = ReturnType<typeof crearTarea>;

const crearSeccion = (s: Seccion) =>
  new FormGroup({
    titulo: texto(s.titulo, Validators.required),
    descripcion: texto(s.descripcion, Validators.maxLength(200)),
    tareas: new FormArray(s.tareas.map(crearTarea), Validators.minLength(1)),
  });
type SeccionForm = ReturnType<typeof crearSeccion>;

@Component({
  selector: 'app-subtarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  template: `{{ r() }}
    <ng-container [formGroup]="grupo()">
      <input formControlName="nombre" [attr.data-qa]="ruta() + '-nombre'" />
      <input type="number" formControlName="horas" [attr.data-qa]="ruta() + '-horas'" />
      <input formControlName="responsable" [attr.data-qa]="ruta() + '-resp'" />
    </ng-container>
    @if (grupo().controls.nombre.touched && grupo().controls.nombre.invalid) {
      <small class="error">Escribe el paso</small>
    }
    @if (grupo().controls.horas.invalid) {
      <small class="error">Entre 1 y 40 horas</small>
    }`,
  host: { class: 'subtarea' },
})
export class SubtareaR {
  readonly grupo = input.required<SubtareaForm>();
  readonly ruta = input.required<string>();
  r = () => render('Subtarea');
}

@Component({
  selector: 'app-tarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, SubtareaR],
  template: `{{ r() }}
    <div class="cabeza" [formGroup]="grupo()">
      <input formControlName="nombre" [attr.data-qa]="ruta() + '-nombre'" />
      <select formControlName="tipo" [attr.data-qa]="ruta() + '-tipo'">
        <option value="interna">Interna</option>
        <option value="externa">Externa</option>
      </select>
      <input formControlName="proveedor" [attr.data-qa]="ruta() + '-prov'" />
      <input type="date" formControlName="inicio" />
      <input type="date" formControlName="fin" />
      <b>{{ total }} h</b>
    </div>
    @if (grupo().controls.proveedor.touched && grupo().controls.proveedor.invalid) {
      <small class="error">Falta el proveedor</small>
    }
    @if (grupo().hasError('fechas')) {
      <small class="error">La fecha final es anterior a la inicial</small>
    }
    @for (st of grupo().controls.subtareas.controls; track st; let k = $index) {
      <app-subtarea [grupo]="st" [ruta]="ruta() + '-st' + k" />
    }`,
  host: { class: 'tarea' },
})
export class TareaR implements OnInit {
  readonly grupo = input.required<TareaForm>();
  readonly ruta = input.required<string>();
  private readonly destroyRef = inject(DestroyRef);
  total = 0;
  r = () => render('Tarea');

  ngOnInit() {
    const { tipo, proveedor, subtareas } = this.grupo().controls;
    tipo.valueChanges
      .pipe(startWith(tipo.value), takeUntilDestroyed(this.destroyRef))
      .subscribe((t) => {
        if (t === 'externa') {
          proveedor.enable({ emitEvent: false });
          proveedor.setValidators(Validators.required);
        } else {
          proveedor.disable({ emitEvent: false });
          proveedor.clearValidators();
        }
        proveedor.updateValueAndValidity({ emitEvent: false });
      });
    subtareas.valueChanges
      .pipe(startWith(subtareas.value), takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => (this.total = suma(v.map((s) => s.horas ?? 0))));
  }
}

@Component({
  selector: 'app-seccion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TareaR],
  template: `{{ r() }}
    <div class="cabeza" [formGroup]="grupo()">
      <input formControlName="titulo" [attr.data-qa]="ruta() + '-titulo'" />
      <input formControlName="descripcion" />
      <b>{{ total }} h</b>
    </div>
    @if (grupo().controls.titulo.touched && grupo().controls.titulo.invalid) {
      <small class="error">Escribe el título</small>
    }
    @for (t of grupo().controls.tareas.controls; track t; let i = $index) {
      <app-tarea [grupo]="t" [ruta]="ruta() + '-t' + i" />
    }`,
  host: { class: 'seccion' },
})
export class SeccionR implements OnInit {
  readonly grupo = input.required<SeccionForm>();
  readonly ruta = input.required<string>();
  private readonly destroyRef = inject(DestroyRef);
  total = 0;
  r = () => render('Seccion');

  ngOnInit() {
    const tareas = this.grupo().controls.tareas;
    tareas.valueChanges
      .pipe(startWith(tareas.getRawValue()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const v = tareas.getRawValue();
        this.total = suma(v.flatMap((t) => t.subtareas.map((s) => s.horas)));
      });
  }
}

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, SeccionR],
  template: `{{ r() }}
    <form class="plan" [formGroup]="form" novalidate>
      <div class="cabeza">
        <input formControlName="nombre" data-qa="plan-nombre" />
        <input formControlName="responsable" />
        <input type="email" formControlName="correo" data-qa="plan-correo" />
        <b data-qa="total">{{ total }} h</b>
      </div>
      @for (s of form.controls.secciones.controls; track s; let i = $index) {
        <app-seccion [grupo]="s" [ruta]="'s' + i" />
      }
      <button type="submit" [disabled]="form.invalid" data-qa="guardar">Guardar</button>
    </form>`,
})
export class PlanR {
  private readonly plan = crearPlan();
  readonly form = new FormGroup({
    nombre: texto(this.plan.nombre, Validators.required, Validators.minLength(3)),
    responsable: texto(this.plan.responsable),
    correo: texto(this.plan.correo, Validators.required, Validators.email),
    secciones: new FormArray(this.plan.secciones.map(crearSeccion)),
  });
  total = 0;
  r = () => render('Plan');

  constructor() {
    afterEveryRender(() => fb.ciclos++);
    this.form.valueChanges
      .pipe(startWith(null), takeUntilDestroyed())
      .subscribe(() => {
        const v = this.form.getRawValue();
        this.total = suma(
          v.secciones.flatMap((s) => s.tareas.flatMap((t) => t.subtareas.map((st) => st.horas))),
        );
      });
  }
}
