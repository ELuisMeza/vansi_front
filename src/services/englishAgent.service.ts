import {
  LEARNER_ERRORS_PAGE_SIZE,
  type EnglishAgentChatCreated,
  type EnglishAgentChatMessagesPageResponse,
  type EnglishAgentChatRequest,
  type EnglishAgentChatResponse,
  type EnglishAgentConfigGetResponse,
  type EnglishAgentConfigUpdate,
  type EnglishAgentLearnerErrorsPageResponse,
  type EnglishAgentOptionsResponse,
} from '../types/englishAgent.types'
import axios from 'axios'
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

  sendChat: async (body: EnglishAgentChatRequest) => {
    try {
      const { data } = await apiClient.post<EnglishAgentChatResponse>(
        `${baseUrl}/chat`,
        body,
      )
      return { state: true as const, data }
    } catch (error: unknown) {
      return { state: false as const, error: messageFromApiError(error) }
    }
  },

  /** Chat por voz */
  sendChatForm: async (params: {
    audio: Blob
    fileName?: string
    chatId?: string | null
    includeAgentAudio?: boolean
  }) => {
    try {
      const form = new FormData()
      const name =
        params.fileName ??
        (params.audio.type.includes('webm')
          ? 'recording.webm'
          : params.audio.type.includes('mp4')
            ? 'recording.mp4'
            : 'recording.webm')
      form.append('audio', params.audio, name)
      if (params.chatId) {
        form.append('chatId', params.chatId)
      }
      if (params.includeAgentAudio) {
        form.append('includeAgentAudio', 'true')
      }
      const { data } = await apiClient.post<EnglishAgentChatResponse>(
        `${baseUrl}/chat/form`,
        form,
      )
      return { state: true as const, data }
    } catch (error: unknown) {
      return { state: false as const, error: messageFromApiError(error) }
    }
  },

  listChats: async (signal?: AbortSignal) => {
    try {
      const { data } = await apiClient.get<EnglishAgentChatCreated[]>(
        `${baseUrl}/chats`,
        { signal },
      )
      return { state: true as const, data }
    } catch (error: unknown) {
      if (axios.isCancel(error)) {
        return { state: 'aborted' as const }
      }
      return { state: false as const, error: messageFromApiError(error) }
    }
  },

  getChatMessages: async (
    chatId: string,
    params: { page?: number; pageSize?: number } = {},
  ) => {
    try {
      const page = params.page ?? 1
      const pageSize = params.pageSize ?? 50
      const { data } = await apiClient.get<EnglishAgentChatMessagesPageResponse>(
        `${baseUrl}/chats/${encodeURIComponent(chatId)}/messages`,
        { params: { page, pageSize } },
      )
      return { state: true as const, data }
    } catch (error: unknown) {
      return { state: false as const, error: messageFromApiError(error) }
    }
  },

  getLearnerErrors: async (params: { page?: number; pageSize?: number } = {}) => {
    try {
      const page = Math.max(1, params.page ?? 1)
      const rawSize = params.pageSize ?? LEARNER_ERRORS_PAGE_SIZE
      const pageSize = Math.min(100, Math.max(1, rawSize))
      const { data } = await apiClient.get<EnglishAgentLearnerErrorsPageResponse>(
        `${baseUrl}/learner-errors`,
        { params: { page, pageSize } },
      )
      return { state: true as const, data }
    } catch (error: unknown) {
      return { state: false as const, error: messageFromApiError(error) }
    }
  },
}
