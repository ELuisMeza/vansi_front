export function isVoiceChatSupported(): boolean {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return false
  }
  const md = navigator.mediaDevices
  if (!md?.getUserMedia) return false
  return typeof MediaRecorder !== 'undefined'
}

/** Mensaje legible según el error real de getUserMedia (no todo es “permisos”). */
export function messageForMediaCaptureError(err: unknown): string {
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return 'El micrófono solo funciona en HTTPS o en localhost. Abre la app con una URL segura.'
  }
  if (err instanceof DOMException) {
    switch (err.name) {
      case 'NotAllowedError':
        return 'El navegador bloqueó el micrófono. Revisa el icono de candado en la barra de direcciones y permite el acceso, o los ajustes de privacidad de Windows para ese navegador.'
      case 'NotFoundError':
        return 'No se detectó ningún micrófono. Conecta uno o elige el dispositivo de entrada por defecto en el sistema.'
      case 'NotReadableError':
        return 'No se puede usar el micrófono: puede estar en uso por otra aplicación (videollamada, grabadora, etc.). Cierra esas apps e inténtalo de nuevo.'
      case 'OverconstrainedError':
      case 'TypeError':
        return 'Tu navegador o dispositivo no aceptó la configuración de audio. Prueba otro micrófono por defecto o actualiza el navegador.'
      case 'SecurityError':
        return 'El micrófono no está permitido en este contexto. Usa HTTPS o localhost.'
      case 'AbortError':
        return 'Se canceló el acceso al micrófono. Vuelve a activar el modo voz e inténtalo de nuevo.'
      default:
        break
    }
  }
  return 'No se pudo acceder al micrófono. Recarga la página, comprueba el micrófono por defecto en Windows y que ninguna otra app lo esté usando.'
}

/**
 * Pide el micrófono con la opción más compatible primero (`audio: true`).
 * Algunos controladores fallan con echoCancellation/noiseSuppression aunque el permiso esté concedido.
 */
export async function getVoiceInputStream(): Promise<MediaStream> {
  const md = navigator.mediaDevices
  if (!md?.getUserMedia) {
    throw new DOMException('getUserMedia no está disponible', 'NotSupportedError')
  }
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    throw new DOMException('Se requiere contexto seguro (HTTPS)', 'SecurityError')
  }

  try {
    return await md.getUserMedia({ audio: true })
  } catch (first) {
    const n = first instanceof DOMException ? first.name : ''
    if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'AbortError') {
      throw first
    }
    try {
      return await md.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      })
    } catch {
      throw first
    }
  }
}

export function pickMediaRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
  ] as const
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c
  }
  return undefined
}

export function fileNameForAudioBlob(blob: Blob): string {
  const t = blob.type
  if (t.includes('webm')) return 'recording.webm'
  if (t.includes('mp4')) return 'recording.m4a'
  return 'recording.webm'
}
