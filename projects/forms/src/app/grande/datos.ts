/**
 * Bench «grande» (no sale en el video): un plan de proyecto con secciones → tareas → subtareas, cada nivel en su
 * propio componente, como un formulario real de una app de gestión. Mismos datos en las dos versiones.
 */
export interface Subtarea {
  nombre: string;
  horas: number;
  responsable: string;
}
export interface Tarea {
  nombre: string;
  tipo: 'interna' | 'externa';
  proveedor: string;
  inicio: string;
  fin: string;
  subtareas: Subtarea[];
}
export interface Seccion {
  titulo: string;
  descripcion: string;
  tareas: Tarea[];
}
export interface Plan {
  nombre: string;
  responsable: string;
  correo: string;
  secciones: Seccion[];
}

export const SECCIONES = 6;
export const TAREAS = 5;
export const SUBTAREAS = 4;

export const crearPlan = (): Plan => ({
  nombre: 'Migración del portal',
  responsable: 'Laura Méndez',
  correo: 'laura@empresa.com',
  secciones: Array.from({ length: SECCIONES }, (_, s) => ({
    titulo: `Fase ${s + 1}`,
    descripcion: `Trabajo de la fase ${s + 1}`,
    tareas: Array.from({ length: TAREAS }, (_, t) => ({
      nombre: `Tarea ${s + 1}.${t + 1}`,
      tipo: t % 2 ? 'externa' : 'interna',
      proveedor: t % 2 ? 'Proveedor S.A.' : '',
      inicio: '2027-01-10',
      fin: '2027-02-20',
      subtareas: Array.from({ length: SUBTAREAS }, (_, k) => ({
        nombre: `Paso ${k + 1}`,
        horas: 4 + ((s + t + k) % 8),
        responsable: 'Equipo',
      })),
    })),
  })),
});

/** Contador del benchmark: cuántas veces se ejecuta el template de cada componente. */
type Fb = { renders: Record<string, number>; ciclos: number };
export const fb = ((globalThis as unknown as { __fb?: Fb }).__fb ??= {
  renders: {},
  ciclos: 0,
});
export const render = (componente: string) => {
  fb.renders[componente] = (fb.renders[componente] ?? 0) + 1;
  return '';
};
