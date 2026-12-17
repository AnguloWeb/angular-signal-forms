import {
  afterEveryRender,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import {
  applyEach,
  disabled,
  email,
  FieldTree,
  form,
  FormField,
  max,
  maxLength,
  min,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';
import {
  crearPlan,
  fb,
  Plan,
  render,
  Seccion,
  Subtarea,
  Tarea,
} from './datos';

const suma = (xs: number[]) => xs.reduce((a, b) => a + (b || 0), 0);

@Component({
  selector: 'app-subtarea',
  imports: [FormField],
  template: `{{ r() }}
    <input
      [formField]="campo().nombre"
      [attr.data-qa]="ruta() + '-nombre'"
    />
    <input
      type="number"
      [formField]="campo().horas"
      [attr.data-qa]="ruta() + '-horas'"
    />
    <input
      [formField]="campo().responsable"
      [attr.data-qa]="ruta() + '-resp'"
    />
    @if (campo().nombre().touched() && campo().nombre().invalid()) {
      <small class="error">Escribe el paso</small>
    }
    @if (campo().horas().invalid()) {
      <small class="error">Entre 1 y 40 horas</small>
    }`,
  host: { class: 'subtarea' },
})
export class SubtareaS {
  readonly campo = input.required<FieldTree<Subtarea>>();
  readonly ruta = input.required<string>();
  r = () => render('Subtarea');
}

@Component({
  selector: 'app-tarea',
  imports: [FormField, SubtareaS],
  template: `{{ r() }}
    <div class="cabeza">
      <input
        [formField]="campo().nombre"
        [attr.data-qa]="ruta() + '-nombre'"
      />
      <select [formField]="campo().tipo" [attr.data-qa]="ruta() + '-tipo'">
        <option value="interna">Interna</option>
        <option value="externa">Externa</option>
      </select>
      <input
        [formField]="campo().proveedor"
        [attr.data-qa]="ruta() + '-prov'"
      />
      <input type="date" [formField]="campo().inicio" />
      <input type="date" [formField]="campo().fin" />
      <b>{{ total() }} h</b>
    </div>
    @if (campo().proveedor().touched() && campo().proveedor().invalid()) {
      <small class="error">Falta el proveedor</small>
    }
    @if (campo().fin().invalid()) {
      <small class="error">La fecha final es anterior a la inicial</small>
    }
    @for (st of campo().subtareas; track st; let k = $index) {
      <app-subtarea [campo]="st" [ruta]="ruta() + '-st' + k" />
    }`,
  host: { class: 'tarea' },
})
export class TareaS {
  readonly campo = input.required<FieldTree<Tarea>>();
  readonly ruta = input.required<string>();
  readonly total = computed(() =>
    suma(
      this.campo()()
        .value()
        .subtareas.map((s) => s.horas),
    ),
  );
  r = () => render('Tarea');
}

@Component({
  selector: 'app-seccion',
  imports: [FormField, TareaS],
  template: `{{ r() }}
    <div class="cabeza">
      <input
        [formField]="campo().titulo"
        [attr.data-qa]="ruta() + '-titulo'"
      />
      <input [formField]="campo().descripcion" />
      <b>{{ total() }} h</b>
    </div>
    @if (campo().titulo().touched() && campo().titulo().invalid()) {
      <small class="error">Escribe el título</small>
    }
    @for (t of campo().tareas; track t; let i = $index) {
      <app-tarea [campo]="t" [ruta]="ruta() + '-t' + i" />
    }`,
  host: { class: 'seccion' },
})
export class SeccionS {
  readonly campo = input.required<FieldTree<Seccion>>();
  readonly ruta = input.required<string>();
  readonly total = computed(() =>
    suma(
      this.campo()()
        .value()
        .tareas.flatMap((t) => t.subtareas.map((s) => s.horas)),
    ),
  );
  r = () => render('Seccion');
}

@Component({
  selector: 'app-root',
  imports: [FormField, SeccionS],
  template: `{{ r() }}
    <form class="plan" novalidate>
      <div class="cabeza">
        <input [formField]="form.nombre" data-qa="plan-nombre" />
        <input [formField]="form.responsable" />
        <input
          type="email"
          [formField]="form.correo"
          data-qa="plan-correo"
        />
        <b data-qa="total">{{ total() }} h</b>
      </div>
      @for (s of form.secciones; track s; let i = $index) {
        <app-seccion [campo]="s" [ruta]="'s' + i" />
      }
      <button type="submit" [disabled]="form().invalid()" data-qa="guardar">
        Guardar
      </button>
    </form>`,
})
export class PlanS {
  readonly modelo = signal<Plan>(crearPlan());
  readonly form = form(this.modelo, (p) => {
    required(p.nombre);
    minLength(p.nombre, 3);
    required(p.correo);
    email(p.correo);
    applyEach(p.secciones, (s) => {
      required(s.titulo);
      maxLength(s.descripcion, 200);
      minLength(s.tareas, 1);
      applyEach(s.tareas, (t) => {
        required(t.nombre);
        disabled(t.proveedor, {
          when: ({ valueOf }) => valueOf(t.tipo) === 'interna',
        });
        required(t.proveedor);
        validate(t.fin, ({ value, valueOf }) =>
          value() >= valueOf(t.inicio) ? null : { kind: 'fechas' },
        );
        minLength(t.subtareas, 1);
        applyEach(t.subtareas, (st) => {
          required(st.nombre);
          required(st.horas);
          min(st.horas, 1);
          max(st.horas, 40);
          required(st.responsable);
        });
      });
    });
  });
  readonly total = computed(() =>
    suma(
      this.modelo().secciones.flatMap((s) =>
        s.tareas.flatMap((t) => t.subtareas.map((st) => st.horas)),
      ),
    ),
  );
  r = () => render('Plan');

  constructor() {
    afterEveryRender(() => fb.ciclos++);
  }
}
