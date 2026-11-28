import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { APP_CONFIG } from '@shared';
import { AuthService } from './auth.service';

const publicAuth = new Set([
  'auth/login', 'auth/register', 'auth/guest-login', 'auth/password/email', 'auth/password/reset',
]);

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const apiPrefix = APP_CONFIG.API_URL.replace(/\/$/, '') + '/';
  if (!request.url.startsWith(apiPrefix)) return next(request);

  const auth = inject(AuthService);
  const router = inject(Router);
  const path = request.url.slice(apiPrefix.length).split('?')[0];
  const isPublicRead = request.method === 'GET' && (
    path === 'status' || path === 'test' || path === 'health' ||
    path === 'exercises' || path.startsWith('exercises/') ||
    path === 'goals/public' || path.startsWith('goals/public/') ||
    path === 'workouts/templates/public' || path.startsWith('workouts/templates/public/')
  );
  const jsonRequest = request.clone({ setHeaders: { Accept: 'application/json' } });

  const send = (token: string | null) => next(token
    ? jsonRequest.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : jsonRequest
  ).pipe(catchError(error => {
    if (error.status === 401 && token && path !== 'auth/me' && path !== 'auth/logout' &&
        token === (auth.token || auth.getStoredToken())) {
      auth.clearSession();
      void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
    }
    return throwError(() => error);
  }));

  if (publicAuth.has(path)) return next(jsonRequest);
  if (isPublicRead) return send(auth.token || auth.getStoredToken());
  if (auth.isLocalGuest) {
    return auth.waitForGuestToken().pipe(switchMap(token => {
      if (token) return send(token);
      return throwError(() => new HttpErrorResponse({
        status: 503,
        statusText: 'Connexion invité indisponible',
        url: request.url,
      }));
    }));
  }
  return send(auth.token || auth.getStoredToken());
};
