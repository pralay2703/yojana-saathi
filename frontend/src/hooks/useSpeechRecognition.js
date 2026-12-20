import { useCallback, useEffect, useRef, useState } from 'react'

export const SPEECH_LANGUAGES = [
  { code: 'en-IN', uiCode: 'en', label: 'English (India)', shortLabel: 'English (en-IN)' },
  { code: 'hi-IN', uiCode: 'hi', label: 'हिंदी (भारत)', shortLabel: 'हिंदी (hi-IN)' },
  { code: 'mr-IN', uiCode: 'mr', label: 'मराठी (भारत)', shortLabel: 'मराठी (mr-IN)' },
]

export function uiLangToSpeechLocale(uiLang) {
  if (uiLang === 'mr') return 'mr-IN'
  if (uiLang === 'hi') return 'hi-IN'
  return 'en-IN'
}

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

function mapRecognitionError(rawError) {
  if (rawError === 'not-allowed' || rawError === 'service-not-allowed') {
    return 'permission-denied'
  }
  if (rawError === 'language-not-supported') {
    return 'language-not-supported'
  }
  if (rawError === 'no-speech') {
    return 'no-speech'
  }
  if (rawError === 'audio-capture') {
    return 'audio-capture'
  }
  if (rawError === 'network') {
    return 'network'
  }
  return 'recognition-error'
}

export function useSpeechRecognition({ defaultLocale = 'en-IN', onFinalTranscript } = {}) {
  const SpeechRecognitionCtor = getSpeechRecognitionConstructor()
  const isSupported = Boolean(SpeechRecognitionCtor)

  const [speechLang, setSpeechLang] = useState(defaultLocale)
  const [isListening, setIsListening] = useState(false)
  const [activeTarget, setActiveTarget] = useState('all')
  const [transcript, setTranscript] = useState('')
  const [errorCode, setErrorCode] = useState(isSupported ? '' : 'unsupported')

  const recognitionRef = useRef(null)
  const gotAnySpeechRef = useRef(false)
  const manualStopRef = useRef(false)
  const hadErrorRef = useRef(false)
  const onFinalRef = useRef(onFinalTranscript)

  useEffect(() => {
    onFinalRef.current = onFinalTranscript
  }, [onFinalTranscript])

  const stopListening = useCallback(() => {
    manualStopRef.current = true
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // Ignore stop errors if already inactive
      }
    }
    setIsListening(false)
  }, [])

  const startListening = useCallback(
    (targetField = 'all', overrideLocale) => {
      const Ctor = getSpeechRecognitionConstructor()
      if (!Ctor) {
        setErrorCode('unsupported')
        return
      }

      // Stop any previous active session cleanly first
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // Ignore abort errors
        }
        recognitionRef.current = null
      }

      const chosenLocale = overrideLocale || speechLang || 'en-IN'
      const recognition = new Ctor()
      recognition.lang = chosenLocale
      recognition.continuous = false
      recognition.interimResults = true
      recognition.maxAlternatives = 1

      gotAnySpeechRef.current = false
      manualStopRef.current = false
      hadErrorRef.current = false

      setErrorCode('')
      setActiveTarget(targetField)
      setTranscript('')

      recognition.onstart = () => {
        setIsListening(true)
      }

      recognition.onresult = (event) => {
        let combined = ''
        let finalChunk = ''

        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || ''
          combined += piece
          if (event.results[i].isFinal) {
            finalChunk += piece
          }
        }

        const cleaned = combined.trim()
        if (cleaned) {
          gotAnySpeechRef.current = true
          setTranscript(cleaned)
        }

        const cleanedFinal = finalChunk.trim()
        if (cleanedFinal && onFinalRef.current) {
          onFinalRef.current(cleanedFinal, targetField)
        }
      }

      recognition.onerror = (event) => {
        if (event.error === 'aborted' && manualStopRef.current) {
          return
        }
        hadErrorRef.current = true
        setErrorCode(mapRecognitionError(event.error))
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
        if (!gotAnySpeechRef.current && !hadErrorRef.current && !manualStopRef.current) {
          setErrorCode('no-speech')
        }
      }

      recognitionRef.current = recognition

      try {
        recognition.start()
      } catch {
        hadErrorRef.current = true
        setErrorCode('recognition-error')
        setIsListening(false)
      }
    },
    [speechLang]
  )

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // Ignore cleanup errors on unmount
        }
      }
    }
  }, [])

  const clearVoiceState = useCallback(() => {
    setTranscript('')
    if (isSupported) {
      setErrorCode('')
    }
  }, [isSupported])

  return {
    isSupported,
    speechLang,
    setSpeechLang,
    isListening,
    activeTarget,
    setActiveTarget,
    transcript,
    setTranscript,
    errorCode,
    setErrorCode,
    startListening,
    stopListening,
    clearVoiceState,
  }
}
