import { useCallback, useEffect, useState } from 'react'
import {
  uiLangToSpeechLocale,
  useSpeechRecognition,
} from '../hooks/useSpeechRecognition'
import { extractFormUpdatesFromSpeech } from '../utils/voiceFormParser'
import FieldMicButton from './FieldMicButton'
import VoiceInputPanel from './VoiceInputPanel'

const INITIAL_FORM_VALUES = {
  state: 'Maharashtra',
  course: '',
  yearOfStudy: '',
  category: '',
  annualIncome: '',
  previousMarks: '',
  collegeType: '',
}

function validateStudentForm(values, v) {
  const errors = {}

  if (!values.state) {
    errors.state = v.stateRequired
  }
  if (!values.course) {
    errors.course = v.courseRequired
  }
  if (!values.yearOfStudy) {
    errors.yearOfStudy = v.yearRequired
  }
  if (!values.category) {
    errors.category = v.categoryRequired
  }

  const incomeStr = String(values.annualIncome).trim()
  if (incomeStr === '') {
    errors.annualIncome = v.incomeRequired
  } else {
    const incomeNum = Number(incomeStr)
    if (Number.isNaN(incomeNum) || incomeNum < 0) {
      errors.annualIncome = v.incomeInvalid
    }
  }

  const marksStr = String(values.previousMarks).trim()
  if (marksStr === '') {
    errors.previousMarks = v.marksRequired
  } else {
    const marksNum = Number(marksStr)
    if (Number.isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      errors.previousMarks = v.marksInvalid
    }
  }

  if (!values.collegeType) {
    errors.collegeType = v.collegeTypeRequired
  }

  return errors
}

function StudentForm({
  t,
  currentLanguage = 'en',
  initialValues,
  isSubmitting,
  apiError,
  onDraftChange,
  onSubmitProfile,
  onBackHome,
}) {
  const [values, setValues] = useState(initialValues || INITIAL_FORM_VALUES)
  const [touched, setTouched] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [voiceUpdatedFields, setVoiceUpdatedFields] = useState([])
  const [voiceUnmatched, setVoiceUnmatched] = useState(false)

  const updateFormValues = useCallback(
    (updater) => {
      setValues((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater
        if (onDraftChange) {
          onDraftChange(next)
        }
        return next
      })
    },
    [onDraftChange]
  )

  const applySpeechTextToForm = useCallback(
    (spokenText, targetField) => {
      const updates = extractFormUpdatesFromSpeech(spokenText, targetField)
      const keys = Object.keys(updates)

      if (keys.length > 0) {
        updateFormValues((prev) => ({
          ...prev,
          ...updates,
        }))
        setVoiceUpdatedFields(keys)
        setVoiceUnmatched(false)
      } else if (spokenText && spokenText.trim()) {
        setVoiceUpdatedFields([])
        setVoiceUnmatched(true)
      }
    },
    [updateFormValues]
  )

  const {
    isSupported,
    speechLang,
    setSpeechLang,
    isListening,
    activeTarget,
    setActiveTarget,
    transcript,
    setTranscript,
    errorCode,
    startListening,
    stopListening,
    clearVoiceState,
  } = useSpeechRecognition({
    defaultLocale: uiLangToSpeechLocale(currentLanguage),
    onFinalTranscript: applySpeechTextToForm,
  })

  useEffect(() => {
    setSpeechLang(uiLangToSpeechLocale(currentLanguage))
  }, [currentLanguage, setSpeechLang])

  const errors = validateStudentForm(values, t.form.validation)
  const hasVisibleErrors = submitAttempted && Object.keys(errors).length > 0

  function handleChange(field, nextValue) {
    updateFormValues((prev) => ({
      ...prev,
      [field]: nextValue,
    }))
  }

  function handleBlur(field) {
    setTouched((prev) => ({
      ...prev,
      [field]: true,
    }))
  }

  function showError(field) {
    return Boolean((submitAttempted || touched[field]) && errors[field])
  }

  function handleStartVoiceForTarget(targetField) {
    setVoiceUpdatedFields([])
    setVoiceUnmatched(false)
    startListening(targetField)
  }

  function handleApplyEditedTranscript() {
    applySpeechTextToForm(transcript, activeTarget)
  }

  function handleClearVoice() {
    clearVoiceState()
    setVoiceUpdatedFields([])
    setVoiceUnmatched(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    if (isListening) {
      stopListening()
    }

    setSubmitAttempted(true)

    const currentErrors = validateStudentForm(values, t.form.validation)
    if (Object.keys(currentErrors).length > 0) {
      return
    }

    onSubmitProfile({
      state: values.state,
      course: values.course,
      yearOfStudy: values.yearOfStudy,
      category: values.category,
      annualIncome: Number(values.annualIncome),
      previousMarks: Number(values.previousMarks),
      collegeType: values.collegeType,
    })
  }

  function handleReset() {
    if (isSubmitting) return
    if (isListening) {
      stopListening()
    }
    updateFormValues(INITIAL_FORM_VALUES)
    setTouched({})
    setSubmitAttempted(false)
    handleClearVoice()
  }

  const { fields, options, voice } = t.form

  return (
    <section className="form-section" aria-labelledby="student-form-heading">
      <div className="container container-narrow">
        <div className="surface-card">
          <div className="section-header form-header-row">
            <div>
              <span className="section-tag">{t.form.sectionTag}</span>
              <h1 id="student-form-heading" className="section-title">
                {t.form.title}
              </h1>
              <p className="section-subtitle">{t.form.subtitle}</p>
              <p className="required-note">{t.form.requiredNote}</p>
            </div>
            {t.form.switchToChatBtn && (
              <button
                type="button"
                className="btn btn-outline-blue btn-sm"
                disabled={isSubmitting}
                onClick={onBackHome}
              >
                {t.form.switchToChatBtn}
              </button>
            )}
          </div>

          {hasVisibleErrors && (
            <div className="alert-banner alert-error" role="alert">
              {t.form.validation.summaryAlert}
            </div>
          )}

          {apiError && (
            <div className="alert-banner alert-error" role="alert">
              <strong>{t.form.apiErrorTitle}:</strong> {apiError}
            </div>
          )}

          {isSubmitting && (
            <div className="loading-banner" role="status" aria-live="polite">
              <span className="spinner" aria-hidden="true" />
              <div>
                <strong>{t.form.loadingTitle}</strong>
                <p className="loading-subtext">{t.form.loadingSubtitle}</p>
              </div>
            </div>
          )}

          {/* Multilingual Voice-to-Form Panel */}
          <VoiceInputPanel
            voiceStrings={voice}
            fieldLabels={fields}
            isSupported={isSupported}
            speechLang={speechLang}
            onSpeechLangChange={setSpeechLang}
            targetField={activeTarget}
            onTargetFieldChange={setActiveTarget}
            isListening={isListening}
            transcript={transcript}
            onTranscriptChange={(val) => {
              setTranscript(val)
              setVoiceUnmatched(false)
            }}
            onStartListening={handleStartVoiceForTarget}
            onStopListening={stopListening}
            onApplyTranscript={handleApplyEditedTranscript}
            onClearTranscript={handleClearVoice}
            errorCode={errorCode}
            updatedFields={voiceUpdatedFields}
            unmatchedNotice={voiceUnmatched}
            disabled={isSubmitting}
          />

          <form className="student-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              {/* 1. State */}
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="field-state" className="field-label">
                    {fields.state.label} <span className="req-star">*</span>
                  </label>
                  <FieldMicButton
                    fieldKey="state"
                    fieldLabel={fields.state.label}
                    voiceStrings={voice}
                    isSupported={isSupported}
                    isListening={isListening}
                    activeTarget={activeTarget}
                    disabled={isSubmitting}
                    onStartFieldVoice={handleStartVoiceForTarget}
                    onStopVoice={stopListening}
                  />
                </div>
                <select
                  id="field-state"
                  name="state"
                  disabled={isSubmitting}
                  className={`field-control ${showError('state') ? 'has-error' : ''}`}
                  value={values.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  onBlur={() => handleBlur('state')}
                  aria-invalid={showError('state')}
                  aria-describedby="hint-state error-state"
                  required
                >
                  <option value="">{fields.state.placeholder}</option>
                  {options.states.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span id="hint-state" className="field-hint">
                  {fields.state.hint}
                </span>
                {showError('state') && (
                  <span id="error-state" className="field-error" role="alert">
                    {errors.state}
                  </span>
                )}
              </div>

              {/* 2. Category */}
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="field-category" className="field-label">
                    {fields.category.label} <span className="req-star">*</span>
                  </label>
                  <FieldMicButton
                    fieldKey="category"
                    fieldLabel={fields.category.label}
                    voiceStrings={voice}
                    isSupported={isSupported}
                    isListening={isListening}
                    activeTarget={activeTarget}
                    disabled={isSubmitting}
                    onStartFieldVoice={handleStartVoiceForTarget}
                    onStopVoice={stopListening}
                  />
                </div>
                <select
                  id="field-category"
                  name="category"
                  disabled={isSubmitting}
                  className={`field-control ${showError('category') ? 'has-error' : ''}`}
                  value={values.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  onBlur={() => handleBlur('category')}
                  aria-invalid={showError('category')}
                  aria-describedby="hint-category error-category"
                  required
                >
                  <option value="">{fields.category.placeholder}</option>
                  {options.categories.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span id="hint-category" className="field-hint">
                  {fields.category.hint}
                </span>
                {showError('category') && (
                  <span id="error-category" className="field-error" role="alert">
                    {errors.category}
                  </span>
                )}
              </div>

              {/* 3. Course */}
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="field-course" className="field-label">
                    {fields.course.label} <span className="req-star">*</span>
                  </label>
                  <FieldMicButton
                    fieldKey="course"
                    fieldLabel={fields.course.label}
                    voiceStrings={voice}
                    isSupported={isSupported}
                    isListening={isListening}
                    activeTarget={activeTarget}
                    disabled={isSubmitting}
                    onStartFieldVoice={handleStartVoiceForTarget}
                    onStopVoice={stopListening}
                  />
                </div>
                <select
                  id="field-course"
                  name="course"
                  disabled={isSubmitting}
                  className={`field-control ${showError('course') ? 'has-error' : ''}`}
                  value={values.course}
                  onChange={(e) => handleChange('course', e.target.value)}
                  onBlur={() => handleBlur('course')}
                  aria-invalid={showError('course')}
                  aria-describedby="hint-course error-course"
                  required
                >
                  <option value="">{fields.course.placeholder}</option>
                  {options.courses.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span id="hint-course" className="field-hint">
                  {fields.course.hint}
                </span>
                {showError('course') && (
                  <span id="error-course" className="field-error" role="alert">
                    {errors.course}
                  </span>
                )}
              </div>

              {/* 4. Current Year of Study */}
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="field-year" className="field-label">
                    {fields.yearOfStudy.label} <span className="req-star">*</span>
                  </label>
                  <FieldMicButton
                    fieldKey="yearOfStudy"
                    fieldLabel={fields.yearOfStudy.label}
                    voiceStrings={voice}
                    isSupported={isSupported}
                    isListening={isListening}
                    activeTarget={activeTarget}
                    disabled={isSubmitting}
                    onStartFieldVoice={handleStartVoiceForTarget}
                    onStopVoice={stopListening}
                  />
                </div>
                <select
                  id="field-year"
                  name="yearOfStudy"
                  disabled={isSubmitting}
                  className={`field-control ${showError('yearOfStudy') ? 'has-error' : ''}`}
                  value={values.yearOfStudy}
                  onChange={(e) => handleChange('yearOfStudy', e.target.value)}
                  onBlur={() => handleBlur('yearOfStudy')}
                  aria-invalid={showError('yearOfStudy')}
                  aria-describedby="hint-year error-year"
                  required
                >
                  <option value="">{fields.yearOfStudy.placeholder}</option>
                  {options.years.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span id="hint-year" className="field-hint">
                  {fields.yearOfStudy.hint}
                </span>
                {showError('yearOfStudy') && (
                  <span id="error-year" className="field-error" role="alert">
                    {errors.yearOfStudy}
                  </span>
                )}
              </div>

              {/* 5. Annual Family Income */}
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="field-income" className="field-label">
                    {fields.annualIncome.label} <span className="req-star">*</span>
                  </label>
                  <FieldMicButton
                    fieldKey="annualIncome"
                    fieldLabel={fields.annualIncome.label}
                    voiceStrings={voice}
                    isSupported={isSupported}
                    isListening={isListening}
                    activeTarget={activeTarget}
                    disabled={isSubmitting}
                    onStartFieldVoice={handleStartVoiceForTarget}
                    onStopVoice={stopListening}
                  />
                </div>
                <div className="input-prefix-wrap">
                  <span className="input-prefix" aria-hidden="true">
                    ₹
                  </span>
                  <input
                    id="field-income"
                    name="annualIncome"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1000"
                    disabled={isSubmitting}
                    placeholder={fields.annualIncome.placeholder}
                    className={`field-control with-prefix ${showError('annualIncome') ? 'has-error' : ''}`}
                    value={values.annualIncome}
                    onChange={(e) => handleChange('annualIncome', e.target.value)}
                    onBlur={() => handleBlur('annualIncome')}
                    aria-invalid={showError('annualIncome')}
                    aria-describedby="hint-income error-income"
                    required
                  />
                </div>
                <div className="preset-chips" aria-label={fields.annualIncome.quickLabel}>
                  <span className="preset-label">{fields.annualIncome.quickLabel}</span>
                  {t.form.incomePresets.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      disabled={isSubmitting}
                      className={`chip-btn ${String(values.annualIncome) === preset.value ? 'is-active' : ''}`}
                      onClick={() => handleChange('annualIncome', preset.value)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span id="hint-income" className="field-hint">
                  {fields.annualIncome.hint}
                </span>
                {showError('annualIncome') && (
                  <span id="error-income" className="field-error" role="alert">
                    {errors.annualIncome}
                  </span>
                )}
              </div>

              {/* 6. Previous Academic Marks */}
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="field-marks" className="field-label">
                    {fields.previousMarks.label} <span className="req-star">*</span>
                  </label>
                  <FieldMicButton
                    fieldKey="previousMarks"
                    fieldLabel={fields.previousMarks.label}
                    voiceStrings={voice}
                    isSupported={isSupported}
                    isListening={isListening}
                    activeTarget={activeTarget}
                    disabled={isSubmitting}
                    onStartFieldVoice={handleStartVoiceForTarget}
                    onStopVoice={stopListening}
                  />
                </div>
                <div className="input-suffix-wrap">
                  <input
                    id="field-marks"
                    name="previousMarks"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="0.01"
                    disabled={isSubmitting}
                    placeholder={fields.previousMarks.placeholder}
                    className={`field-control with-suffix ${showError('previousMarks') ? 'has-error' : ''}`}
                    value={values.previousMarks}
                    onChange={(e) => handleChange('previousMarks', e.target.value)}
                    onBlur={() => handleBlur('previousMarks')}
                    aria-invalid={showError('previousMarks')}
                    aria-describedby="hint-marks error-marks"
                    required
                  />
                  <span className="input-suffix" aria-hidden="true">
                    %
                  </span>
                </div>
                <span id="hint-marks" className="field-hint">
                  {fields.previousMarks.hint}
                </span>
                {showError('previousMarks') && (
                  <span id="error-marks" className="field-error" role="alert">
                    {errors.previousMarks}
                  </span>
                )}
              </div>
            </div>

            {/* 7. College Type (Radio Cards) */}
            <fieldset
              className="college-fieldset"
              disabled={isSubmitting}
              aria-describedby="hint-college error-college"
            >
              <legend className="field-label">
                {fields.collegeType.label} <span className="req-star">*</span>
              </legend>
              <div className="fieldset-header-row">
                <p id="hint-college" className="field-hint fieldset-hint">
                  {fields.collegeType.hint}
                </p>
                <FieldMicButton
                  fieldKey="collegeType"
                  fieldLabel={fields.collegeType.label}
                  voiceStrings={voice}
                  isSupported={isSupported}
                  isListening={isListening}
                  activeTarget={activeTarget}
                  disabled={isSubmitting}
                  onStartFieldVoice={handleStartVoiceForTarget}
                  onStopVoice={stopListening}
                />
              </div>

              <div className="radio-cards">
                {options.collegeTypes.map((item) => {
                  const checked = values.collegeType === item.value
                  return (
                    <label
                      key={item.value}
                      className={`radio-card ${checked ? 'is-checked' : ''} ${showError('collegeType') ? 'has-error' : ''}`}
                    >
                      <input
                        type="radio"
                        name="collegeType"
                        value={item.value}
                        checked={checked}
                        onChange={(e) => handleChange('collegeType', e.target.value)}
                        onBlur={() => handleBlur('collegeType')}
                      />
                      <span className="radio-card-content">
                        <span className="radio-card-title">{item.label}</span>
                        <span className="radio-card-desc">{item.desc}</span>
                      </span>
                    </label>
                  )
                })}
              </div>

              {showError('collegeType') && (
                <span id="error-college" className="field-error" role="alert">
                  {errors.collegeType}
                </span>
              )}
            </fieldset>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-saffron btn-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    {t.form.actions.submitting}
                  </>
                ) : (
                  <>
                    {t.form.actions.submit}
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-blue"
                disabled={isSubmitting}
                onClick={handleReset}
              >
                {t.form.actions.reset}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={isSubmitting}
                onClick={onBackHome}
              >
                {t.form.actions.backToHome}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

export default StudentForm
