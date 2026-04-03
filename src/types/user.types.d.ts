export interface IUser {
  id: string
  email: string
  name: string
}

/** Cuerpo de usuario en respuestas `POST /auth/login` y `POST /auth/register`. */
export interface AuthApiUser {
  user_id: string
  email_norm: string
  name: string
}

export interface AuthSuccessResponse {
  message: string
  user: AuthApiUser
}

export type AuthServiceResult =
  | { state: true; data: AuthSuccessResponse }
  | { state: false; error: string | undefined }
