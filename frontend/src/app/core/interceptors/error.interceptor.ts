import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { SILENT } from '../api';
import { AuthService } from '../services/auth.service';

function messageOf(err: HttpErrorResponse): string {
  if (err.status === 0) return 'Serveur injoignable. Vérifiez que le backend est démarré.';
  const body = err.error;
  if (body && typeof body === 'object') {
    const fields = body.fieldErrors ? (Object.values(body.fieldErrors) as string[]) : [];
    if (fields.length) return fields[0];
    if (body.message) return body.message;
  }
  if (err.status === 403) return 'Accès refusé : droits insuffisants.';
  if (err.status === 413) return 'Fichier trop volumineux (5 Mo maximum).';
  return 'Une erreur inattendue est survenue.';
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snack = inject(MatSnackBar);
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isLogin = req.url.endsWith('/auth/login');
      if (req.context.get(SILENT) || req.url.includes('/files/')) {
        return throwError(() => err);
      }
      if (err.status === 401 && !isLogin) {
        auth.logout();
        snack.open('Session expirée, veuillez vous reconnecter.', 'OK', { duration: 5000 });
      } else {
        snack.open(messageOf(err), 'Fermer', { duration: 6000 });
      }
      return throwError(() => err);
    })
  );
};
