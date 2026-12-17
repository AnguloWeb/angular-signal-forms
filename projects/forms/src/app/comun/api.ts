import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, of, delay } from 'rxjs';

/** Usuarios y correos que ya existen en el «servidor». */
const USUARIOS = ['ana', 'admin', 'carlos'];
const CORREOS = ['ana@correo.com'];

/**
 * Servidor simulado dentro de la app: responde con retardo, como uno real.
 * GET  /api/usuarios/:usuario → { libre: boolean }
 * POST /api/registro          → 201, o 409 si el correo ya tiene cuenta
 */
export const servidorFalso: HttpInterceptorFn = (req) => {
  const usuario = req.url.match(/^\/api\/usuarios\/(.*)$/)?.[1];
  if (usuario !== undefined) {
    const libre = !USUARIOS.includes(decodeURIComponent(usuario));
    return of(new HttpResponse({ status: 200, body: { libre } })).pipe(
      delay(700),
    );
  }
  if (req.url === '/api/registro') {
    const { correo } = req.body as { correo: string };
    const ocupado = CORREOS.includes(correo.trim().toLowerCase());
    return of(
      new HttpResponse({
        status: 200,
        body: ocupado ? { error: 'correo' } : { ok: true },
      }),
    ).pipe(delay(900));
  }
  return of(new HttpResponse({ status: 404 }));
};

export type Disponibilidad = { libre: boolean };
export type Respuesta = { ok: true } | { error: 'correo' };

@Injectable({ providedIn: 'root' })
export class RegistroApi {
  private readonly http = inject(HttpClient);

  registrar(datos: { correo: string }): Promise<Respuesta> {
    return firstValueFrom(
      this.http.post<Respuesta>('/api/registro', datos),
    );
  }
}
