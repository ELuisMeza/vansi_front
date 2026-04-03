import type { AuthServiceResult, AuthSuccessResponse } from '../types/user.types'
import { apiClient, messageFromApiError } from './apiClient'

export async function login(
  email: string,
  password: string,
): Promise<AuthServiceResult> {
  try {
    const { data } = await apiClient.post<AuthSuccessResponse>(
      '/api/v1/auth/login',
      {
        email,
        password,
      },
    )
    return { state: true, data }
  } catch (error: unknown) {
    console.error(error)
    return { state: false, error: messageFromApiError(error) }
  }
}

export async function register(
  email: string,
  password: string,
  name: string,
): Promise<AuthServiceResult> {
  try {
    const { data } = await apiClient.post<AuthSuccessResponse>(
      '/api/v1/auth/register',
      {
        email,
        password,
        name,
      },
    )
    return { state: true, data }
  } catch (error: unknown) {
    console.error(error)
    return { state: false, error: messageFromApiError(error) }
  }
}
