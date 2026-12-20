function formatInr(amount) {
  if (amount === undefined || amount === null || amount === '') return null
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount))
}

function findOptionLabel(list, value) {
  if (!value) return null
  const match = list.find((item) => item.value === value)
  return match ? match.label : value
}

function ProfileTrackerPanel({
  t,
  profile,
  ambiguousFields = {},
  onSwitchToForm,
}) {
  const { form, chat } = t
  const tracker = chat.profileTracker

  const rows = [
    {
      key: 'state',
      label: form.fields.state.label,
      displayValue: findOptionLabel(form.options.states, profile?.state),
    },
    {
      key: 'course',
      label: form.fields.course.label,
      displayValue: findOptionLabel(form.options.courses, profile?.course),
    },
    {
      key: 'study_year',
      label: form.fields.yearOfStudy.label,
      displayValue: findOptionLabel(form.options.years, profile?.study_year),
    },
    {
      key: 'category',
      label: form.fields.category.label,
      displayValue: findOptionLabel(form.options.categories, profile?.category),
    },
    {
      key: 'annual_income',
      label: form.fields.annualIncome.label,
      displayValue: formatInr(profile?.annual_income),
    },
    {
      key: 'marks',
      label: form.fields.previousMarks.label,
      displayValue:
        profile?.marks !== null && profile?.marks !== undefined
          ? `${profile.marks}%`
          : null,
    },
    {
      key: 'college_type',
      label: form.fields.collegeType.label,
      displayValue: findOptionLabel(
        form.options.collegeTypes,
        profile?.college_type
      ),
    },
  ]

  const collectedCount = rows.filter((r) => Boolean(r.displayValue)).length
  const isComplete =
    collectedCount === 7 && Object.keys(ambiguousFields || {}).length === 0
  const progressPct = Math.round((collectedCount / 7) * 100)

  return (
    <aside className="profile-tracker" aria-label={tracker.title}>
      <div className="tracker-header">
        <div>
          <h2 className="tracker-title">{tracker.title}</h2>
          <span className="tracker-count">
            {collectedCount} {tracker.progressSuffix}
          </span>
        </div>
        <span
          className={`tracker-status-pill ${isComplete ? 'is-complete' : ''}`}
        >
          {isComplete ? tracker.completeBadge : tracker.inProgressBadge}
        </span>
      </div>

      <div className="tracker-progress-track" aria-hidden="true">
        <div
          className="tracker-progress-fill"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <dl className="tracker-list">
        {rows.map((row) => {
          const isAmbiguous = Boolean(ambiguousFields?.[row.key])
          const isCollected = Boolean(row.displayValue)

          return (
            <div
              key={row.key}
              className={`tracker-item ${isCollected ? 'is-collected' : ''} ${isAmbiguous ? 'is-ambiguous' : ''}`}
            >
              <dt className="tracker-item-label">
                <span className="tracker-dot" aria-hidden="true">
                  {isCollected ? '✓' : isAmbiguous ? '!' : '•'}
                </span>
                {row.label}
              </dt>
              <dd className="tracker-item-value">
                {isCollected
                  ? row.displayValue
                  : isAmbiguous
                    ? tracker.needsClarification
                    : tracker.pendingValue}
              </dd>
            </div>
          )
        })}
      </dl>

      <div className="tracker-footer">
        <p className="tracker-hint">{tracker.openFormHint}</p>
        <button
          type="button"
          className="btn btn-outline-blue btn-sm tracker-form-btn"
          onClick={onSwitchToForm}
        >
          {chat.switchToFormBtn}
        </button>
      </div>
    </aside>
  )
}

export default ProfileTrackerPanel
