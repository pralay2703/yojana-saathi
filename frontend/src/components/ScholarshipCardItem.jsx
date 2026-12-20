function getStatusBadgeInfo(status, statusLabels) {
  if (status === 'Likely eligible') {
    return {
      className: 'badge-status-likely',
      label: statusLabels.likelyEligible,
    }
  }
  if (status === 'Possibly eligible – more information required') {
    return {
      className: 'badge-status-possible',
      label: statusLabels.possiblyEligible,
    }
  }
  return {
    className: 'badge-status-not',
    label: statusLabels.notEligible,
  }
}

function isUnconfirmedDeadlineText(deadlineStr) {
  if (!deadlineStr) return true
  return /not confirmed|निश्चित नाही|पुष्टि नहीं/i.test(String(deadlineStr))
}

function ScholarshipCardItem({
  item,
  isSampleMode = false,
  resultsStrings,
  unconfirmedDeadlineLabel,
}) {
  const labels = resultsStrings.cardLabels
  const eligibilityText = isSampleMode
    ? item.eligibility
    : item.eligibility_conditions
  const matchReasonText = isSampleMode
    ? item.matchReason
    : item.reason_for_matching
  const applyUrl = isSampleMode
    ? item.officialLink
    : item.official_application_link
  const statusInfo = !isSampleMode
    ? getStatusBadgeInfo(item.eligibility_status, resultsStrings.statusLabels)
    : null

  const deadlineUnconfirmed =
    !isSampleMode && isUnconfirmedDeadlineText(item.deadline)

  return (
    <article className="scholarship-card">
      <div className="card-top">
        <div className="card-badges">
          {isSampleMode && (
            <span className="badge-sample">{resultsStrings.sampleBadge}</span>
          )}
          {statusInfo && (
            <span className={`badge-status ${statusInfo.className}`}>
              {statusInfo.label}
            </span>
          )}
          {item.department && (
            <span className="badge-dept">{item.department}</span>
          )}
        </div>
        <h3 className="card-title">{item.name}</h3>
      </div>

      {/* Why this scholarship matches the student */}
      <div className="match-reason-box">
        <h4 className="detail-heading match-heading">{labels.whyMatch}</h4>
        <p className="detail-text">{matchReasonText}</p>
      </div>

      {/* Missing Information / Verification Needed */}
      {!isSampleMode && item.missing_information?.length > 0 && (
        <div className="missing-info-box">
          <h4 className="detail-heading missing-heading">{labels.missingInfo}</h4>
          <ul className="doc-list">
            {item.missing_information.map((info) => (
              <li key={info}>{info}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="card-details">
        <div className="detail-block">
          <h4 className="detail-heading">{labels.eligibility}</h4>
          <p className="detail-text">{eligibilityText}</p>
        </div>

        <div className="detail-block">
          <h4 className="detail-heading">{labels.benefits}</h4>
          <p className="detail-text benefits-highlight">{item.benefits}</p>
        </div>

        <div className="detail-block">
          <h4 className="detail-heading">{labels.documents}</h4>
          <ul className="doc-list">
            {item.documents.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card-footer">
        <div className="deadline-box">
          <div className="deadline-label-row">
            <span className="deadline-label">{labels.deadline}</span>
            {deadlineUnconfirmed && unconfirmedDeadlineLabel && (
              <span className="badge-deadline-unconfirmed">
                {unconfirmedDeadlineLabel}
              </span>
            )}
          </div>
          <span
            className={`deadline-value ${deadlineUnconfirmed ? 'is-unconfirmed' : ''}`}
          >
            {item.deadline}
          </span>
          {!isSampleMode && item.source_url && (
            <span className="source-meta">
              {labels.source}:{' '}
              <a
                href={item.source_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.source_url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </a>{' '}
              · {labels.verifiedOn}: {item.last_verified_date}
            </span>
          )}
        </div>

        <a
          href={applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-saffron card-apply-btn"
        >
          {labels.applyLink}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  )
}

export default ScholarshipCardItem
