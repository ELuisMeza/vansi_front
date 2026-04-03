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
  extra_preferences?: string | null
}
