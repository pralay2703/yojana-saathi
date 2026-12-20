import { useCallback, useEffect, useRef, useState } from 'react'
import { stripMarkdownAndUrls } from '../utils/speechTextUtils'

function isSpeechSynthesisSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

/**
 * Find an installed browser TTS voice for the requested UI language ('en', 'hi', 'mr').
 * Never falls back to an English voice for Hindi or Marathi so we never pretend
 * Marathi or Hindi speech synthesis is supported when the OS/browser lacks that voice.
 */
export function selectVoiceForLanguage(voices, uiLang) {
  if (!Array.isArray(voices) || voices.length === 0) return null

  const normalized = voices.map((v) => ({
    voice: v,
    lang: String(v.lang || '')
      .toLowerCase()
      .replace('_', '-'),
  }))

  if (uiLang === 'mr') {
    return (
      normalized.find((item) => item.lang.startsWith('mr-in'))?.voice ||
      normalized.find((item) => item.lang === 'mr' || item.lang.startsWith('mr-'))?.voice ||
      null
    )
  }

  if (uiLang === 'hi') {
    return (
      normalized.find((item) => item.lang.startsWith('hi-in'))?.voice ||
      normalized.find((item) => item.lang === 'hi' || item.lang.startsWith('hi-'))?.voice ||
      null
    )
  }

  // English ('en'): prefer en-IN, then any English voice
  return (
    normalized.find((item) => item.lang.startsWith('en-in'))?.voice ||
    normalized.find((item) => item.lang === 'en' || item.lang.startsWith('en-'))?.voice ||
    null
  )
}

export function useSpeechSynthesis(currentLanguage = 'en') {
  const isEngineSupported = isSpeechSynthesisSupported()
  const [voices, setVoices] = useState([])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const utteranceRef = useRef(null)

  useEffect(() => {
    if (!isEngineSupported) return undefined

    const synth = window.speechSynthesis
    function refreshVoices() {
      const available = synth.getVoices() || []
      setVoices(available)
    }

    refreshVoices()
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoices)
      return () => {
        synth.removeEventListener('voiceschanged', refreshVoices)
      }
    }
    synth.onvoiceschanged = refreshVoices
    return () => {
      synth.onvoiceschanged = null
    }
  }, [isEngineSupported])

  const stopSpeaking = useCallback(() => {
    if (!isEngineSupported) return
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Ignore cancel errors
    }
    utteranceRef.current = null
    setIsSpeaking(false)
  }, [isEngineSupported])

  useEffect(() => {
    return () => {
      if (isEngineSupported) {
        try {
          window.speechSynthesis.cancel()
        } catch {
          // Ignore unmount cancel errors
        }
      }
    }
  }, [isEngineSupported])

  const voiceAvailability = {
    en: Boolean(selectVoiceForLanguage(voices, 'en')),
    hi: Boolean(selectVoiceForLanguage(voices, 'hi')),
    mr: Boolean(selectVoiceForLanguage(voices, 'mr')),
  }

  const activeVoice = selectVoiceForLanguage(voices, currentLanguage)
  const isCurrentLanguageVoiceAvailable = Boolean(activeVoice)

  const speakText = useCallback(
    (rawText, langOverride) => {
      if (!isEngineSupported) return false
      const targetLang = langOverride || currentLanguage
      const chosenVoice = selectVoiceForLanguage(
        window.speechSynthesis.getVoices() || voices,
        targetLang
      )
      if (!chosenVoice) {
        return false
      }

      const cleaned = stripMarkdownAndUrls(rawText)
      if (!cleaned) return false

      try {
        window.speechSynthesis.cancel()
        const utterance = new window.SpeechSynthesisUtterance(cleaned)
        utterance.voice = chosenVoice
        utterance.lang = chosenVoice.lang
        utterance.rate = 0.96

        utterance.onstart = () => setIsSpeaking(true)
        utterance.onend = () => setIsSpeaking(false)
        utterance.onerror = () => setIsSpeaking(false)

        utteranceRef.current = utterance
        window.speechSynthesis.speak(utterance)
        return true
      } catch {
        setIsSpeaking(false)
        return false
      }
    },
    [currentLanguage, isEngineSupported, voices]
  )

  return {
    isEngineSupported,
    voiceAvailability,
    isCurrentLanguageVoiceAvailable,
    isSpeaking,
    autoSpeak,
    setAutoSpeak,
    speakText,
    stopSpeaking,
  }
}
