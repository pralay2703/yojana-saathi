const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export async function fetchScholarshipMatches(studentProfile, language) {
  const payload = {
    state: studentProfile.state,
    course: studentProfile.course,
    study_year: studentProfile.yearOfStudy,
    category: studentProfile.category,
    annual_income: Number(studentProfile.annualIncome),
    marks: Number(studentProfile.previousMarks),
    college_type: studentProfile.collegeType,
    language,
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/scholarships/match`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })
  } catch {
    const networkError = new Error(
      'Could not reach the Yojana Saathi backend server. Please verify the backend is running and try again.'
    )
    networkError.code = 'NETWORK_ERROR'
    throw networkError
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const detail =
      body && typeof body.detail === 'string'
        ? body.detail
        : `Request failed with status ${response.status}.`
    const apiError = new Error(detail)
    apiError.status = response.status
    throw apiError
  }

  return body
}
