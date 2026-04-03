import type {
  EnglishAgentConfigUpdate,
  EnglishAgentOptionsFieldKey,
  EnglishAgentWizardStep,
} from '../types/englishAgent.types'

function findChoice(
  steps: EnglishAgentWizardStep[],
  fieldKey: EnglishAgentOptionsFieldKey,
  choiceId: string,
) {
  const step = steps.find((s) => s.fieldKey === fieldKey)
  return step?.choices.find((c) => c.id === choiceId)
}

export function buildEnglishAgentConfigUpdate(
  selections: Record<string, string>,
  steps: EnglishAgentWizardStep[],
):
  | { ok: true; payload: EnglishAgentConfigUpdate }
  | { ok: false; error: string } {
  const cefrId = selections.cefrLevels
  const learningId = selections.learningObjectives
  const toneId = selections.conversationTones

  if (!cefrId || !learningId || !toneId) {
    return { ok: false, error: 'Faltan opciones requeridas.' }
  }

  if (!findChoice(steps, 'cefrLevels', cefrId)) {
    return { ok: false, error: 'Nivel CEFR inválido.' }
  }
  if (!findChoice(steps, 'learningObjectives', learningId)) {
    return { ok: false, error: 'Objetivo de aprendizaje inválido.' }
  }
  if (!findChoice(steps, 'conversationTones', toneId)) {
    return { ok: false, error: 'Tono de conversación inválido.' }
  }

  const payload: EnglishAgentConfigUpdate = {
    cefr_levels: cefrId,
    learning_objective: learningId,
    conversation_tone: toneId,
  }

  const extraId = selections.extraPreferenceHints
  if (extraId) {
    if (!findChoice(steps, 'extraPreferenceHints', extraId)) {
      return { ok: false, error: 'Preferencia adicional inválida.' }
    }
    payload.extra_preferences = extraId
  }

  return { ok: true, payload }
}
