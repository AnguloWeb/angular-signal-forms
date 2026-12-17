# Signal Forms en Angular

El código del video **Signal Forms en Angular** del canal: el registro de la demo, su versión con Reactive Forms y el formulario grande de 525 campos.

▶ Video: https://www.youtube.com/watch?v=2KHm04_2FW8

Angular 22, componentes standalone y código formateado con Prettier.

## Qué hay aquí

| App | Qué es |
|---|---|
| `forms-signal` | La app del video: un registro con Signal Forms (validación, validador asíncrono del usuario, campos que dependen de otros, `formField`), OnPush y zoneless |
| `forms-reactivo` | El mismo registro con Reactive Forms, `Eager` y zone.js |
| `forms-grande-signal` | Un formulario anidado de 525 campos (plan → secciones → tareas → subtareas, 157 componentes) con Signal Forms y totales con `computed` |
| `forms-grande-reactivo` | El mismo formulario con Reactive Forms anidados, totales con `valueChanges`, `Eager` y zone.js |
| `forms-grande-reactivo-onpush` | El mismo Reactive Forms, solo que OnPush y zoneless |

El código del formulario grande está en `projects/forms/src/app/grande/`.

## Cómo correrlo

Necesitas Node.js 24.15 o más nuevo (el que pide Angular CLI 22.3).

```bash
npm install
npx ng serve forms-signal        # http://localhost:4200
npx ng build forms-signal        # build de producción en dist/forms-signal
```

## Licencia

MIT. Úsalo, cópialo y adáptalo para tus proyectos.
