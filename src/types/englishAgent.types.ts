export interface EnglishAgentConfigGetResponse {
  hasConfig: boolean
  config: unknown | null
}

export interface EnglishAgentOption {
  subtitle: string
  choices: EnglishAgentOptionChoice[]
}

export interface EnglishAgentOptionChoice {
  id: string
  label: string
  description: string
  promptHint: string
}

export interface EnglishAgentOptionsResponse {
  conversationTones: EnglishAgentOption
  learningObjectives: EnglishAgentOption
  cefrLevels: EnglishAgentOption
  extraPreferenceHints: EnglishAgentOption
}

export type EnglishAgentOptionsFieldKey = keyof EnglishAgentOptionsResponse

export interface EnglishAgentWizardStep {
  id: string
  fieldKey: EnglishAgentOptionsFieldKey
  title: string
  choices: EnglishAgentOptionChoice[]
}

export interface EnglishAgentConfigUpdate {
  cefr_levels: string
  learning_objective: string
  conversation_tone: string
}

export interface EnglishAgentChatRequest {
  chatId?: string | null
  message: string
}

export interface EnglishAgentChatCreated {
  chatId: string
  topic: string
  createdAt: string
}

export interface EnglishAgentChatResponse extends EnglishAgentChatMessagePublic {
  chat?: EnglishAgentChatCreated | null
  /** MP3 en base64 si el servidor devolvió audio del agente (`includeAgentAudio`). */
  contentAudioBase64?: string | null
  contentAudioMimeType?: string | null
}

export type EnglishAgentChatMessageSender = 'user' | 'agent'

export interface EnglishAgentChatMessagePublic {
  id: string
  sender: EnglishAgentChatMessageSender
  content: string
  sentAt: string
}

export interface EnglishAgentChatMessagesPageResponse {
  messages: EnglishAgentChatMessagePublic[]
  total: number
  page: number
  pageSize: number
  hasNext: boolean
}

export type EnglishAgentLearnerErrorMessageSource = 'text' | 'voice'

export interface EnglishAgentLearnerErrorIssue {
  type: string
  original: string
  correction: string
  hint: string
}

export interface EnglishAgentLearnerErrorItem {
  id: string
  chatId: string
  messageSource: EnglishAgentLearnerErrorMessageSource
  userMessage: string
  issues: EnglishAgentLearnerErrorIssue[]
  rewritten: string
  createdAt: string
}

export interface EnglishAgentLearnerErrorsPageResponse {
  items: EnglishAgentLearnerErrorItem[]
  total: number
  page: number
  pageSize: number
  hasNext: boolean
}

export type LoadStateChats = 'idle' | 'loading' | 'error'

export const SIZE_MESSAGES = 50

/** Paginación por defecto del listado de errores del estudiante. */
export const LEARNER_ERRORS_PAGE_SIZE = 20