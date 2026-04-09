import { useCallback, useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/motionChoicesConfig'
import {
  getVoiceInputStream,
  messageForMediaCaptureError,
  pickMediaRecorderMimeType,
} from '../utils/webSpeech'

export type VoiceChatPhase = 'listening' | 'processing' | 'speaking' | 'idle'

export type VoiceSendResult =
  | {
      ok: true
      reply: string
      contentAudioBase64?: string
      contentAudioMimeType?: string
    }
  | { ok: false; error: string }

type Params = {
  active: boolean
  sendAudioBlob: (blob: Blob) => Promise<VoiceSendResult>
}

const MIN_RECORDING_BYTES = 900

export function useVoiceChatSession({ active, sendAudioBlob }: Params) {
  const [phase, setPhase] = useState<VoiceChatPhase>('idle')
  const [sessionError, setSessionError] = useState<string | null>(null)

  const sendRef = useRef(sendAudioBlob)
  sendRef.current = sendAudioBlob

  const activeRef = useRef(active)
  activeRef.current = active

  const streamRef = useRef<MediaStream | null>(null)
  const stopRecordingRef = useRef<(() => void) | null>(null)
  const playingAudioRef = useRef<HTMLAudioElement | null>(null)

  const stopPlayback = useCallback(() => {
    speechSynthesis.cancel()
    playingAudioRef.current?.pause()
    playingAudioRef.current = null
  }, [])

  const finishSpeaking = useCallback(() => {
    stopRecordingRef.current?.()
    stopPlayback()
  }, [stopPlayback])

  useEffect(() => {
    if (!active) {
      stopRecordingRef.current = null
      stopPlayback()
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setPhase('idle')
      setSessionError(null)
      return
    }

    let cancelled = false

    const safeListen = () => {
      if (cancelled || !activeRef.current) return
      window.setTimeout(() => void beginListening(), 160)
    }

    const playAgentReply = async (result: {
      reply: string
      contentAudioBase64?: string
      contentAudioMimeType?: string
    }) => {
      const b64 = result.contentAudioBase64
      const mime = result.contentAudioMimeType ?? 'audio/mpeg'

      if (b64) {
        const audio = new Audio(`data:${mime};base64,${b64}`)
        playingAudioRef.current = audio
        try {
          await audio.play()
          await new Promise<void>((resolve) => {
            audio.onended = () => resolve()
            audio.onerror = () => resolve()
          })
          playingAudioRef.current = null
          return
        } catch {
          playingAudioRef.current = null
        }
      }

      speechSynthesis.cancel()
      const reduced = prefersReducedMotion()
      const utter = new SpeechSynthesisUtterance(result.reply)
      utter.lang = 'en-US'
      utter.rate = reduced ? 1 : 0.95
      await new Promise<void>((resolve) => {
        utter.onend = () => resolve()
        utter.onerror = () => resolve()
        speechSynthesis.speak(utter)
      })
    }

    const beginListening = async () => {
      if (cancelled || !activeRef.current) return

      stopRecordingRef.current = null

      setPhase('listening')
      setSessionError(null)

      let stream = streamRef.current
      if (!stream) {
        try {
          stream = await getVoiceInputStream()
        } catch (err) {
          setSessionError(messageForMediaCaptureError(err))
          setPhase('idle')
          return
        }
        if (cancelled || !activeRef.current) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
      }

      const mime = pickMediaRecorderMimeType()
      let recorder: MediaRecorder
      try {
        recorder = mime
          ? new MediaRecorder(stream, { mimeType: mime })
          : new MediaRecorder(stream)
      } catch {
        setSessionError('Este navegador no puede grabar audio para enviar.')
        setPhase('idle')
        return
      }

      const chunks: BlobPart[] = []
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data)
      }

      stopRecordingRef.current = () => {
        if (recorder.state === 'recording') {
          recorder.stop()
        }
        stopRecordingRef.current = null
      }

      recorder.onstop = () => {
        stopRecordingRef.current = null

        if (cancelled || !activeRef.current) return

        const blobType = recorder.mimeType || mime || 'audio/webm'
        const blob = new Blob(chunks, { type: blobType })

        if (blob.size < MIN_RECORDING_BYTES) {
          safeListen()
          return
        }

        void (async () => {
          setPhase('processing')
          const res = await sendRef.current(blob)
          if (cancelled || !activeRef.current) return

          if (!res.ok) {
            safeListen()
            return
          }

          setPhase('speaking')
          stopPlayback()

          await playAgentReply({
            reply: res.reply,
            contentAudioBase64: res.contentAudioBase64,
            contentAudioMimeType: res.contentAudioMimeType,
          })

          if (cancelled || !activeRef.current) return
          safeListen()
        })()
      }

      try {
        recorder.start(220)
      } catch {
        setSessionError('No se pudo iniciar la grabación.')
        setPhase('idle')
      }
    }

    void beginListening()

    return () => {
      cancelled = true
      stopRecordingRef.current?.()
      stopRecordingRef.current = null
      speechSynthesis.cancel()
      playingAudioRef.current?.pause()
      playingAudioRef.current = null
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setPhase('idle')
      setSessionError(null)
    }
  }, [active, stopPlayback])

  return { phase, sessionError, finishSpeaking }
}
