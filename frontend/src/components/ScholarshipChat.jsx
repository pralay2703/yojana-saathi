import { useEffect, useRef, useState } from 'react'
import {
  SPEECH_LANGUAGES,
  uiLangToSpeechLocale,
  useSpeechRecognition,
} from '../hooks/useSpeechRecognition'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis'
import { prepareAutoSpeakText } from '../utils/speechTextUtils'
import ProfileTrackerPanel from './ProfileTrackerPanel'
import ScholarshipCardItem from './ScholarshipCardItem'

function getSttErrorMessage(errorCode, errorsMap, unsupportedFallback) {
  if (!errorCode) return ''
  switch (errorCode) {
    case 'unsupported':
      return unsupportedFallback || errorsMap.unsupported
    case 'permission-denied':
      return errorsMap.permissionDenied
    case 'language-not-supported':
      return errorsMap.languageNotSupported
    case 'no-speech':
      return errorsMap.noSpeech
    case 'audio-capture':
      return errorsMap.audioCapture
    case 'network':
      return errorsMap.network
    default:
      return errorsMap.recognitionError
  }
}

function renderInlineTokens(text) {
  // Tokenize markdown links [label](https://...) and **bold** spans safely
  const tokenRegex = /(\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*]+\*\*)/g
  const parts = String(text || '').split(tokenRegex)

  return parts.map((part, pIdx) => {
    if (!part) return null
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`b-${pIdx}`}>{part.slice(2, -2)}</strong>
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/)
    if (linkMatch) {
      return (
        <a
          key={`a-${pIdx}`}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="msg-inline-link"
        >
          {linkMatch[1]}
        </a>
      )
    }
    return <span key={`t-${pIdx}`}>{part}</span>
  })
}

function renderFormattedMessage(content) {
  const lines = String(content || '').split('\n')
  return lines.map((line, index) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed === '---') {
      return <span key={`sp-${index}`} className="msg-line-spacer" />
    }
    const cleanHeading = trimmed.replace(/^#{1,4}\s+/, '')
    const isHeading = /^#{1,4}\s+/.test(trimmed)
    const isBullet = /^[-*•]\s+/.test(trimmed)
    const displayLine = isBullet
      ? trimmed.replace(/^[-*•]\s+/, '• ')
      : cleanHeading

    return (
      <p
        key={`ln-${index}`}
        className={`msg-line ${isHeading ? 'msg-line-heading' : ''} ${isBullet ? 'msg-line-bullet' : ''}`}
      >
        {renderInlineTokens(displayLine)}
      </p>
    )
  })
}

function ScholarshipChat({
  t,
  currentLanguage,
  messages,
  profile,
  ambiguousFields,
  matchedScholarships,
  documentChecklist,
  disclaimer,
  isSending,
  chatError,
  canRetry,
  onSendMessage,
  onRetryLastMessage,
  onStartNewConversation,
  onSwitchToForm,
}) {
  const [draft, setDraft] = useState('')
  const threadEndRef = useRef(null)
  const lastSpokenMessageCountRef = useRef(messages.length)

  const {
    isCurrentLanguageVoiceAvailable,
    isSpeaking,
    autoSpeak,
    setAutoSpeak,
    speakText,
    stopSpeaking,
  } = useSpeechSynthesis(currentLanguage)

  const {
    isSupported: isSttSupported,
    speechLang,
    setSpeechLang,
    isListening,
    errorCode: sttErrorCode,
    setErrorCode: setSttErrorCode,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    defaultLocale: uiLangToSpeechLocale(currentLanguage),
    onFinalTranscript: (spokenText) => {
      setDraft((prev) => (prev.trim() ? `${prev.trim()} ${spokenText}` : spokenText))
    },
  })

  useEffect(() => {
    setSpeechLang(uiLangToSpeechLocale(currentLanguage))
    stopSpeaking()
  }, [currentLanguage, setSpeechLang, stopSpeaking])

  useEffect(() => {
    if (threadEndRef.current && typeof threadEndRef.current.scrollIntoView === 'function') {
      threadEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [messages.length, isSending])

  // Auto-speak concise assistant replies when enabled and browser voice is genuinely installed
  useEffect(() => {
    if (messages.length <= lastSpokenMessageCountRef.current) {
      lastSpokenMessageCountRef.current = messages.length
      return
    }
    lastSpokenMessageCountRef.current = messages.length

    if (!autoSpeak || !isCurrentLanguageVoiceAvailable) return

    const latest = messages[messages.length - 1]
    if (!latest || latest.role !== 'assistant') return

    const spokenSummary = prepareAutoSpeakText(latest.content, {
      hasScholarships: matchedScholarships.length > 0,
      hasChecklist: documentChecklist.length > 0,
      shortSummaryFallback: t.chat.shortListSpokenFallback,
    })

    if (spokenSummary) {
      speakText(spokenSummary, currentLanguage)
    }
  }, [
    autoSpeak,
    currentLanguage,
    documentChecklist.length,
    isCurrentLanguageVoiceAvailable,
    matchedScholarships.length,
    messages,
    speakText,
    t.chat.shortListSpokenFallback,
  ])

  function handleMicToggle() {
    stopSpeaking()
    if (isListening) {
      stopListening()
    } else {
      startListening('chat', speechLang)
    }
  }

  function handleSendSubmit(event) {
    event.preventDefault()
    const cleaned = draft.trim()
    if (!cleaned || isSending) return

    stopSpeaking()
    if (isListening) {
      stopListening()
    }
    if (isSttSupported) {
      setSttErrorCode('')
    }

    setDraft('')
    onSendMessage(cleaned)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const cleaned = draft.trim()
      if (!cleaned || isSending) return
      handleSendSubmit(event)
    }
  }

  function handleNewChatClick() {
    stopSpeaking()
    if (isListening) {
      stopListening()
    }
    setDraft('')
    lastSpokenMessageCountRef.current = 0
    onStartNewConversation()
  }

  function handleSwitchFormClick() {
    stopSpeaking()
    if (isListening) {
      stopListening()
    }
    onSwitchToForm()
  }

  const sttErrorText =
    sttErrorCode && sttErrorCode !== 'unsupported'
      ? getSttErrorMessage(
          sttErrorCode,
          t.form.voice.errors,
          t.chat.sttUnavailableNote
        )
      : ''

  return (
    <section className="chat-section" aria-labelledby="chat-heading">
      <div className="container">
        {/* Top Header Bar */}
        <div className="chat-top-header">
          <div>
            <span className="section-tag">{t.chat.badge}</span>
            <h1 id="chat-heading" className="section-title">
              {t.chat.title}
            </h1>
            <p className="section-subtitle">{t.chat.subtitle}</p>
          </div>

          <div className="chat-top-actions">
            <button
              type="button"
              className="btn btn-outline-blue btn-sm"
              disabled={isSending}
              onClick={handleNewChatClick}
            >
              {t.chat.newChatBtn}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleSwitchFormClick}
            >
              {t.chat.switchToFormBtn}
            </button>
          </div>
        </div>

        {/* Main 2-Column Chat + Profile Tracker Layout */}
        <div className="chat-workspace-grid">
          {/* Left: Conversation Window */}
          <div className="chat-panel">
            {/* Voice & Audio Toolbar */}
            <div className="chat-voice-toolbar">
              <div className="chat-voice-locale">
                <label htmlFor="chat-speech-lang" className="sr-only">
                  {t.form.voice.speechLangLabel}
                </label>
                <select
                  id="chat-speech-lang"
                  className="chat-lang-select"
                  value={speechLang}
                  disabled={!isSttSupported || isListening || isSending}
                  onChange={(e) => setSpeechLang(e.target.value)}
                  aria-label={t.form.voice.speechLangLabel}
                >
                  {SPEECH_LANGUAGES.map((item) => (
                    <option key={item.code} value={item.code}>
                      🎤 {item.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="chat-tts-controls">
                {isCurrentLanguageVoiceAvailable ? (
                  <label className="autospeak-toggle">
                    <input
                      type="checkbox"
                      checked={autoSpeak}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setAutoSpeak(checked)
                        if (!checked) stopSpeaking()
                      }}
                    />
                    <span>{t.chat.autoSpeakLabel}</span>
                  </label>
                ) : (
                  <span className="voice-fallback-note" role="status">
                    {t.chat.ttsUnavailableNote}
                  </span>
                )}

                {isSpeaking && (
                  <button
                    type="button"
                    className="btn btn-stop-speaking btn-sm"
                    onClick={stopSpeaking}
                  >
                    ■ {t.chat.stopSpeakingBtn}
                  </button>
                )}
              </div>
            </div>

            {!isSttSupported && (
              <div className="chat-subtle-banner" role="status">
                {t.chat.sttUnavailableNote}
              </div>
            )}

            {/* Scrollable Messages Thread */}
            <div
              className="chat-messages-stream"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((msg, idx) => {
                const isAssistant = msg.role === 'assistant'
                const canListenThisMsg =
                  isAssistant &&
                  isCurrentLanguageVoiceAvailable &&
                  msg.content.length <= 420 &&
                  !msg.content.includes('### ')

                return (
                  <div
                    key={`${msg.role}-${idx}`}
                    className={`chat-bubble-row ${isAssistant ? 'is-assistant' : 'is-user'}`}
                  >
                    {isAssistant && (
                      <span className="chat-avatar" aria-hidden="true">
                        YS
                      </span>
                    )}
                    <div
                      className={`chat-bubble ${isAssistant ? 'bubble-assistant' : 'bubble-user'}`}
                    >
                      <div className="chat-bubble-body">
                        {renderFormattedMessage(msg.content)}
                      </div>
                      {canListenThisMsg && (
                        <div className="chat-bubble-footer">
                          <button
                            type="button"
                            className="bubble-listen-btn"
                            onClick={() => speakText(msg.content, currentLanguage)}
                          >
                            🔊 {t.chat.listenMessageBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}

              {isSending && (
                <div className="chat-bubble-row is-assistant" role="status">
                  <span className="chat-avatar" aria-hidden="true">
                    YS
                  </span>
                  <div className="chat-bubble bubble-assistant bubble-typing">
                    <span className="spinner" aria-hidden="true" />
                    <span>{t.chat.typingIndicator}</span>
                  </div>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Error Banner with Retry Option */}
            {chatError && (
              <div className="chat-error-bar" role="alert">
                <div className="chat-error-text">
                  <strong>{t.chat.errorPrefix}:</strong> {chatError}
                </div>
                {canRetry && (
                  <button
                    type="button"
                    className="btn btn-saffron btn-sm"
                    disabled={isSending}
                    onClick={onRetryLastMessage}
                  >
                    ↻ {t.chat.retryBtn}
                  </button>
                )}
              </div>
            )}

            {isListening && (
              <div className="chat-listening-bar" role="status" aria-live="polite">
                <span className="pulse-dot" aria-hidden="true" />
                <span>{t.chat.listeningHint}</span>
              </div>
            )}

            {sttErrorText && (
              <div className="voice-error-banner chat-stt-error" role="alert">
                {sttErrorText}
              </div>
            )}

            {/* Chat Input Composer */}
            <form className="chat-composer" onSubmit={handleSendSubmit}>
              <label htmlFor="chat-message-input" className="sr-only">
                {t.chat.inputPlaceholder}
              </label>
              <textarea
                id="chat-message-input"
                rows={2}
                className="chat-input"
                placeholder={t.chat.inputPlaceholder}
                value={draft}
                disabled={isSending}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
              />

              <div className="chat-composer-actions">
                <button
                  type="button"
                  className={`btn chat-mic-btn ${isListening ? 'is-listening' : 'btn-outline-blue'}`}
                  disabled={!isSttSupported || isSending}
                  onClick={handleMicToggle}
                  aria-pressed={isListening}
                  title={
                    !isSttSupported
                      ? t.chat.sttUnavailableNote
                      : isListening
                        ? t.chat.micListeningBtn
                        : t.chat.micBtn
                  }
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" x2="12" y1="19" y2="22" />
                  </svg>
                  <span>
                    {isListening ? t.chat.micListeningBtn : t.chat.micBtn}
                  </span>
                </button>

                <button
                  type="submit"
                  className="btn btn-saffron chat-send-btn"
                  disabled={isSending || !draft.trim()}
                >
                  {t.chat.sendBtn}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right: Live 7-Field Student Profile Tracker */}
          <ProfileTrackerPanel
            t={t}
            profile={profile}
            ambiguousFields={ambiguousFields}
            onSwitchToForm={handleSwitchFormClick}
          />
        </div>

        {/* Deterministic Matched Scholarship Cards (from Backend Tools Only) */}
        {matchedScholarships.length > 0 && (
          <div className="chat-results-block">
            <div className="chat-results-heading">
              <h2 className="section-title">{t.chat.matchedSectionTitle}</h2>
              <p className="section-subtitle">{t.chat.matchedSectionSubtitle}</p>
              {disclaimer && <p className="disclaimer-inline">{disclaimer}</p>}
            </div>

            <div className="cards-grid">
              {matchedScholarships.map((item) => (
                <ScholarshipCardItem
                  key={item.id}
                  item={item}
                  isSampleMode={false}
                  resultsStrings={t.results}
                  unconfirmedDeadlineLabel={t.chat.unconfirmedDeadlineBadge}
                />
              ))}
            </div>
          </div>
        )}

        {/* Deterministic Official Document Checklist */}
        {documentChecklist.length > 0 && (
          <div className="chat-checklist-card">
            <h2 className="checklist-title">{t.chat.checklistTitle}</h2>
            <ul className="checklist-grid">
              {documentChecklist.map((entry) => (
                <li key={entry.document} className="checklist-item">
                  <span className="checklist-check" aria-hidden="true">
                    ✓
                  </span>
                  <div>
                    <strong className="checklist-doc-name">
                      {entry.document}
                    </strong>
                    <span className="checklist-schemes">
                      {t.chat.checklistUsedFor}:{' '}
                      {entry.required_for_schemes.join(' · ')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

export default ScholarshipChat
