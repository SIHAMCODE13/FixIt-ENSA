export type Role = 'ADMIN' | 'TECHNICIAN' | 'STUDENT';
export type ProfileType = 'STUDENT' | 'TEACHER' | 'STAFF';
export type TicketStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  profileType: ProfileType;
  phone: string | null;
  active: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category { id: number; name: string; description: string | null; }
export interface Building { id: number; name: string; }
export interface Room { id: number; name: string; buildingId: number; buildingName: string; }

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: Priority;
  categoryId: number;
  categoryName: string;
  buildingId: number;
  buildingName: string;
  roomId: number;
  roomName: string;
  reporterId: number;
  reporterName: string;
  assignedToId: number | null;
  assignedToName: string | null;
  photoFilename: string | null;
  resolutionNote: string | null;
  validationComment: string | null;
  createdAt: string;
  updatedAt: string;
  assignedAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
}

export interface TicketHistory {
  id: number;
  actorId: number;
  actorName: string;
  fromStatus: TicketStatus | null;
  toStatus: TicketStatus;
  comment: string | null;
  createdAt: string;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AppNotification {
  id: number;
  ticketId: number | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  total: number;
  open: number;
  unassigned: number;
  inProgress: number;
  awaitingValidation: number;
  closed: number;
  avgResolutionHours: number | null;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  byCategory: Record<string, number>;
  byBuilding: Record<string, number>;
  monthly: { month: string; created: number; closed: number }[];
  technicianLoad: { technicianId: number; technicianName: string; activeTickets: number }[];
}

export interface TicketFilter {
  q?: string | null;
  status?: string | null;
  category?: number | null;
  building?: number | null;
  priority?: string | null;
  page: number;
  size: number;
  sortBy: string;
  direction: 'asc' | 'desc';
}
