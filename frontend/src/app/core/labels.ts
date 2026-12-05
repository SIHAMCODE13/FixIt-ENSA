import { Priority, ProfileType, Role, TicketStatus } from './models';

export const STATUS_LABELS: Record<TicketStatus, string> = {
  NEW: 'Nouveau',
  ASSIGNED: 'Affecté',
  IN_PROGRESS: 'En cours',
  RESOLVED: 'Résolu',
  CLOSED: 'Clôturé',
};
export const STATUS_ORDER: TicketStatus[] = ['NEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: 'Basse',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
  URGENT: 'Urgente',
};
export const PRIORITY_ORDER: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrateur',
  TECHNICIAN: 'Technicien',
  STUDENT: 'Demandeur',
};
export const PROFILE_LABELS: Record<ProfileType, string> = {
  STUDENT: 'Étudiant',
  TEACHER: 'Enseignant',
  STAFF: 'Personnel',
};

export function statusLabel(s: string): string {
  return STATUS_LABELS[s as TicketStatus] ?? s;
}
export function priorityLabel(p: string): string {
  return PRIORITY_LABELS[p as Priority] ?? p;
}
