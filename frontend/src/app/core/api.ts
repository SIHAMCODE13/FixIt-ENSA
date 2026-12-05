import { HttpContextToken } from '@angular/common/http';

export const API = '/api';

/** Quand true, l'intercepteur d'erreurs n'affiche pas de message (ex. rafraîchissement silencieux). */
export const SILENT = new HttpContextToken<boolean>(() => false);
