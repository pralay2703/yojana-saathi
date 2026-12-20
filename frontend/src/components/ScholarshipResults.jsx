import ScholarshipCardItem from './ScholarshipCardItem'

function formatInr(amount) {
  if (amount === undefined || amount === null || amount === '') return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount))
}

function findOptionLabel(list, value) {
  const match = list.find((item) => item.value === value)
  return match ? match.label : value
}

function ScholarshipResults({
  t,
  mode,
  currentLanguage,
  studentProfile,
  liveResult,
  sampleScholarships,
  isRefreshing,
  refreshError,
  onRefreshLanguage,
  onEditDetails,
}) {
  const { results, form, chat } = t
  const isSampleMode = mode === 'sample'

  const cards = isSampleMode
    ? sampleScholarships
    : liveResult?.matching_scholarships || []

  const languageMismatch =
    !isSampleMode &&
    liveResult &&
    liveResult.language &&
    liveResult.language !== currentLanguage

  return (
    <section className="results-section" aria-labelledby="results-heading">
      <div className="container">
        <div className="results-header">
          <div>
            <span className="section-tag">
              {isSampleMode ? results.sampleSectionTag : results.sectionTag}
            </span>
            <h1 id="results-heading" className="section-title">
              {isSampleMode ? results.titleSampleOnly : results.titleLiveResults}
            </h1>
          </div>
          <button
            type="button"
            className="btn btn-outline-blue"
            onClick={onEditDetails}
          >
            {studentProfile && !isSampleMode
              ? results.editDetailsBtn
              : results.fillFormBtn}
          </button>
        </div>

        {/* Mode-specific Banner: Sample Preview vs Live AI Guidance */}
        {isSampleMode ? (
          <div className="sample-notice" role="status">
            <div className="sample-notice-badge">{results.sampleBadge}</div>
            <div className="sample-notice-text">
              <strong>{results.sampleBannerTitle}:</strong>{' '}
              <span>{results.sampleBannerBody}</span>
            </div>
          </div>
        ) : (
          liveResult && (
            <>
              {languageMismatch && (
                <div className="lang-refresh-bar" role="status">
                  <span>{results.languageChangedPrompt}</span>
                  <button
                    type="button"
                    className="btn btn-saffron btn-sm"
                    disabled={isRefreshing}
                    onClick={onRefreshLanguage}
                  >
                    {isRefreshing
                      ? form.actions.submitting
                      : results.refreshLanguageBtn}
                  </button>
                </div>
              )}

              {refreshError && (
                <div className="alert-banner alert-error" role="alert">
                  <strong>{form.apiErrorTitle}:</strong> {refreshError}
                </div>
              )}

              <div className="ai-explanation-card">
                <div className="ai-explanation-header">
                  <span className="badge-live">{results.liveAiBadge}</span>
                  <span className="model-pill">
                    {results.poweredByLabel}: {liveResult.model_used}
                  </span>
                </div>
                <h2 className="ai-explanation-title">
                  {results.explanationHeading}
                </h2>
                <p className="ai-explanation-body">
                  {liveResult.student_explanation}
                </p>

                {liveResult.follow_up_questions?.length > 0 && (
                  <div className="followup-box">
                    <h3 className="followup-heading">
                      {results.followUpHeading}
                    </h3>
                    <ul className="followup-list">
                      {liveResult.follow_up_questions.map((question) => (
                        <li key={question}>{question}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="disclaimer-text">{liveResult.disclaimer}</p>
              </div>
            </>
          )
        )}

        {/* Captured Student Profile Summary (shown on Live Results) */}
        {!isSampleMode && studentProfile && (
          <div className="profile-summary-card">
            <h2 className="profile-summary-title">{results.profileSummaryTitle}</h2>
            <dl className="profile-summary-grid">
              <div className="summary-item">
                <dt>{form.fields.state.label}</dt>
                <dd>{findOptionLabel(form.options.states, studentProfile.state)}</dd>
              </div>
              <div className="summary-item">
                <dt>{form.fields.course.label}</dt>
                <dd>{findOptionLabel(form.options.courses, studentProfile.course)}</dd>
              </div>
              <div className="summary-item">
                <dt>{form.fields.yearOfStudy.label}</dt>
                <dd>{findOptionLabel(form.options.years, studentProfile.yearOfStudy)}</dd>
              </div>
              <div className="summary-item">
                <dt>{form.fields.category.label}</dt>
                <dd>{findOptionLabel(form.options.categories, studentProfile.category)}</dd>
              </div>
              <div className="summary-item">
                <dt>{form.fields.annualIncome.label}</dt>
                <dd>{formatInr(studentProfile.annualIncome)}</dd>
              </div>
              <div className="summary-item">
                <dt>{form.fields.previousMarks.label}</dt>
                <dd>{studentProfile.previousMarks}%</dd>
              </div>
              <div className="summary-item">
                <dt>{form.fields.collegeType.label}</dt>
                <dd>
                  {findOptionLabel(
                    form.options.collegeTypes,
                    studentProfile.collegeType
                  )}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Scholarship Cards Grid */}
        <div className="cards-grid">
          {cards.map((item) => (
            <ScholarshipCardItem
              key={item.id}
              item={item}
              isSampleMode={isSampleMode}
              resultsStrings={results}
              unconfirmedDeadlineLabel={chat?.unconfirmedDeadlineBadge}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ScholarshipResults
