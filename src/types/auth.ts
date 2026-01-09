
// Login credentials type
import type { User } from '@/types/api.ts'

export interface LoginCredentials {
  username: string;
  password: string;
}

// Auth service response type
export interface AuthResponse {
  token: string;
  user: User;
}
