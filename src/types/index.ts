export interface Event {
  id: string;
  name: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  slug: string;
  status: 'ACTIVE' | 'CANCELLED' | 'COMPLETED';
  confirmationDeadline?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  code: string;
  status: 'PENDING' | 'CONFIRMED' | 'DECLINED';
  eventId: string;
  confirmedAt?: string;
  checkedInAt?: string;
  companionId?: string;
  companion?: {
    id: string;
    name: string;
    code: string;
    status: string;
    email?: string;
    phone?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface GuestFilters {
  status: 'ALL' | 'PENDING' | 'CONFIRMED' | 'DECLINED';
  search: string;
}

// Guest com Event incluído (API pública)
export interface GuestWithEvent extends Omit<Guest, 'eventId'> {
  event: Event;
}

// Tipos de API Response
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

// Tipos de autenticação
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    isEmailVerified: boolean;
  };
  token: string;
}
