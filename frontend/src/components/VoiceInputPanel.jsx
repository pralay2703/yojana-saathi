import { SPEECH_LANGUAGES } from '../hooks/useSpeechRecognition'

function getErrorMessage(errorCode, errorsMap) {
  if (!errorCode) return ''
  switch (errorCode) {
    case 'unsupported':
      return errorsMap.unsupported
    case 'permission-denied':
      return errorsMap.permissionDenied
    case 'language-not-supported':
      return errorsMap.languageNotSupported || errorsMap.recognitionError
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

function VoiceInputPanel({
  voiceStrings,
  fieldLabels,
  isSupported,
  speechLang,
  onSpeechLangChange,
  targetField,
  onTargetFieldChange,
  isListening,
  transcript,
  onTranscriptChange,
  onStartListening,
  onStopListening,
  onApplyTranscript,
  onClearTranscript,
  errorCode,
  updatedFields,
  unmatchedNotice,
  disabled,
}) {
  const errorMessage = getErrorMessage(errorCode, voiceStrings.errors)

  const targetOptions = [
    { value: 'all', label: voiceStrings.allFieldsOption },
    { value: 'state', label: fieldLabels.state.label },
    { value: 'category', label: fieldLabels.category.label },
    { value: 'course', label: fieldLabels.course.label },
    { value: 'yearOfStudy', label: fieldLabels.yearOfStudy.label },
    { value: 'annualIncome', label: fieldLabels.annualIncome.label },
    { value: 'previousMarks', label: fieldLabels.previousMarks.label },
    { value: 'collegeType', label: fieldLabels.collegeType.label },
  ]

  const currentTargetLabel =
    targetOptions.find((opt) => opt.value === targetField)?.label ||
    voiceStrings.allFieldsOption

  const currentSpeechLocaleLabel =
    SPEECH_LANGUAGES.find((item) => item.code === speechLang)?.shortLabel ||
    speechLang

  return (
    <div className="voice-panel" aria-label={voiceStrings.title}>
      <div className="voice-panel-header">
        <div className="voice-title-wrap">
          <span className="voice-badge">{voiceStrings.badge}</span>
          <h2 className="voice-title">{voiceStrings.title}</h2>
          <p className="voice-subtitle">{voiceStrings.subtitle}</p>
        </div>
      </div>

      <div className="voice-controls-row">
        {/* Speech Language Selector (en-IN / hi-IN / mr-IN) */}
        <div className="voice-control-group">
          <label htmlFor="voice-lang-select" className="voice-control-label">
            {voiceStrings.speechLangLabel}
          </label>
          <select
            id="voice-lang-select"
            className="voice-select"
            value={speechLang}
            disabled={!isSupported || disabled || isListening}
            onChange={(e) => onSpeechLangChange(e.target.value)}
          >
            {SPEECH_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.shortLabel}
              </option>
            ))}
          </select>
        </div>

        {/* Target Field Selector */}
        <div className="voice-control-group">
          <label htmlFor="voice-target-select" className="voice-control-label">
            {voiceStrings.targetFieldLabel}
          </label>
          <select
            id="voice-target-select"
            className="voice-select"
            value={targetField}
            disabled={!isSupported || disabled || isListening}
            onChange={(e) => onTargetFieldChange(e.target.value)}
          >
            {targetOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Primary Microphone Start / Stop Button */}
        <div className="voice-mic-action">
          <button
            type="button"
            className={`btn voice-main-btn ${isListening ? 'is-listening' : 'btn-saffron'}`}
            disabled={!isSupported || disabled}
            onClick={() =>
              isListening ? onStopListening() : onStartListening(targetField)
            }
            aria-pressed={isListening}
          >
            <svg
              width="18"
              height="18"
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
            {isListening ? voiceStrings.stopBtn : voiceStrings.startBtn}
          </button>
        </div>
      </div>

      {/* Example voice prompt helper */}
      {isSupported && !isListening && !transcript && !errorMessage && (
        <p className="voice-example-hint">{voiceStrings.exampleHint}</p>
      )}

      {/* Active Listening Indicator */}
      {isListening && (
        <div className="voice-listening-banner" role="status" aria-live="polite">
          <span className="pulse-dot" aria-hidden="true" />
          <div className="voice-listening-copy">
            <strong>
              {voiceStrings.listeningStatus} ({currentSpeechLocaleLabel})
            </strong>
            <span>
              {voiceStrings.listeningTargetPrefix}: {currentTargetLabel}
            </span>
          </div>
        </div>
      )}

      {/* Clear Error / Unsupported Browser Messages */}
      {errorMessage && (
        <div className="voice-error-banner" role="alert">
          {errorMessage}
        </div>
      )}

      {/* Editable Transcribed Text Box */}
      {(transcript !== '' || updatedFields.length > 0 || unmatchedNotice) && (
        <div className="voice-transcript-box">
          <label htmlFor="voice-transcript-input" className="voice-control-label">
            {voiceStrings.transcriptLabel}
          </label>
          <textarea
            id="voice-transcript-input"
            rows={2}
            className="voice-transcript-textarea"
            value={transcript}
            disabled={disabled}
            placeholder={voiceStrings.transcriptPlaceholder}
            onChange={(e) => onTranscriptChange(e.target.value)}
          />
          <p className="field-hint">{voiceStrings.transcriptEditHint}</p>

          <div className="voice-transcript-actions">
            <button
              type="button"
              className="btn btn-outline-blue btn-sm"
              disabled={disabled || !transcript.trim()}
              onClick={onApplyTranscript}
            >
              {voiceStrings.applyTranscriptBtn}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={disabled}
              onClick={onClearTranscript}
            >
              {voiceStrings.clearTranscriptBtn}
            </button>
          </div>

          {updatedFields.length > 0 && (
            <div className="voice-applied-pills" role="status" aria-live="polite">
              <span className="voice-applied-label">
                {voiceStrings.filledFieldsLabel}:
              </span>
              {updatedFields.map((fKey) => (
                <span key={fKey} className="voice-applied-pill">
                  ✓ {fieldLabels[fKey]?.label || fKey}
                </span>
              ))}
            </div>
          )}

          {unmatchedNotice && (
            <p className="voice-unmatched-note" role="status">
              {voiceStrings.unmatchedHint}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default VoiceInputPanel
