export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
  avatarUri?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  occupation?: string;
}

export interface ProfileUpdatePayload {
  fullName: string;
  email: string;
  avatarUri?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  occupation?: string;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

export type FormErrors<T extends string> = Partial<Record<T, string>>;
