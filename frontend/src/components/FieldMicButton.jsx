function FieldMicButton({
  fieldKey,
  fieldLabel,
  voiceStrings,
  isSupported,
  isListening,
  activeTarget,
  disabled,
  onStartFieldVoice,
  onStopVoice,
}) {
  const isThisFieldListening = isListening && activeTarget === fieldKey

  function handleClick() {
    if (isThisFieldListening) {
      onStopVoice()
    } else {
      onStartFieldVoice(fieldKey)
    }
  }

  return (
    <button
      type="button"
      className={`field-mic-btn ${isThisFieldListening ? 'is-listening' : ''}`}
      disabled={!isSupported || disabled}
      onClick={handleClick}
      title={
        !isSupported
          ? voiceStrings.errors.unsupportedShort
          : isThisFieldListening
            ? voiceStrings.stopBtn
            : `${voiceStrings.speakFieldPrefix}: ${fieldLabel}`
      }
      aria-label={
        isThisFieldListening
          ? `${voiceStrings.stopBtn} (${fieldLabel})`
          : `${voiceStrings.speakFieldPrefix}: ${fieldLabel}`
      }
      aria-pressed={isThisFieldListening}
    >
      <svg
        width="15"
        height="15"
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
      <span className="field-mic-text">
        {isThisFieldListening ? voiceStrings.listeningShort : voiceStrings.micShort}
      </span>
    </button>
  )
}

export default FieldMicButton
