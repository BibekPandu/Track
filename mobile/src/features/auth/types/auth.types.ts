export interface AuthUser {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: string;
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

export interface SignupTokenResponse {
  signupToken: string;
  expiresIn: number;
}

export interface ResetTokenResponse {
  resetToken: string;
  expiresIn: number;
}
