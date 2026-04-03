import type {
  EnglishAgentConfigGetResponse,
  EnglishAgentConfigUpdate,
  EnglishAgentOptionsResponse,
} from '../types/englishAgent.types'
import { apiClient, messageFromApiError } from './apiClient'

const baseUrl = '/english-agent'

export const englishAgentService = {
  getConfig: async () => {
    try {
      const { data } = await apiClient.get<EnglishAgentConfigGetResponse>(
        `${baseUrl}/config`,
      )
      return { state: true, data }
    } catch (error: unknown) {
      return { state: false, error: messageFromApiError(error) }
    }
  },

  getOptions: async () => {
    try {
      const { data } = await apiClient.get<EnglishAgentOptionsResponse>(
        `${baseUrl}/options`,
      )
      return { state: true as const, data }
    } catch (error: unknown) {
      return { state: false as const, error: messageFromApiError(error) }
    }
  },

  saveConfig: async (body: EnglishAgentConfigUpdate) => {
    try {
      await apiClient.post(`${baseUrl}/config`, body)
      return { state: true as const }
    } catch (error: unknown) {
      return { state: false as const, error: messageFromApiError(error) }
    }
  },
}
