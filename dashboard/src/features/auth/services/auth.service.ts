import { ENDPOINTS } from "@/constants/endpoints";
import { api, publicPost } from "@/lib/api";
import type {
  ChangePasswordInput,
  LoginInput,
  LoginResponse,
  RequestResetCodeInput,
  ResetPasswordInput,
  VerifyResetCodeInput,
  VerifyResetCodeResponse,
} from "../types";

export function login(input: LoginInput) {
  return publicPost<LoginResponse>(ENDPOINTS.AUTH.LOGIN, input);
}

export function logout() {
  return publicPost<unknown>(ENDPOINTS.AUTH.LOGOUT);
}

export function logoutAll() {
  return api.POST<unknown>(ENDPOINTS.AUTH.LOGOUT_ALL);
}

export function changePassword(input: ChangePasswordInput) {
  return api.POST<unknown>(ENDPOINTS.AUTH.CHANGE_PASSWORD, input);
}

export function requestResetCode(input: RequestResetCodeInput) {
  return publicPost<unknown>(ENDPOINTS.AUTH.FORGOT_REQUEST, input);
}

export function verifyResetCode(input: VerifyResetCodeInput) {
  return publicPost<VerifyResetCodeResponse>(ENDPOINTS.AUTH.FORGOT_VERIFY, input);
}

export function resetPassword(input: ResetPasswordInput) {
  return publicPost<unknown>(ENDPOINTS.AUTH.FORGOT_RESET, input);
}
