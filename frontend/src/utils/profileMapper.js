/**
 * Bi-directional conversion between backend `ConversationProfile` (snake_case)
 * and frontend `StudentForm` values (camelCase) so switching between Chat and
 * the Manual Form never loses collected student details.
 */

export const EMPTY_UNIFIED_PROFILE = {
  state: null,
  course: null,
  study_year: null,
  category: null,
  annual_income: null,
  marks: null,
  college_type: null,
}

export function apiProfileToFormValues(apiProfile) {
  const p = apiProfile || EMPTY_UNIFIED_PROFILE
  return {
    state: p.state || 'Maharashtra',
    course: p.course || '',
    yearOfStudy: p.study_year || '',
    category: p.category || '',
    annualIncome:
      p.annual_income !== null && p.annual_income !== undefined
        ? String(p.annual_income)
        : '',
    previousMarks:
      p.marks !== null && p.marks !== undefined ? String(p.marks) : '',
    collegeType: p.college_type || '',
  }
}

export function formValuesToApiProfile(formValues) {
  if (!formValues) return { ...EMPTY_UNIFIED_PROFILE }

  const incomeStr = String(formValues.annualIncome ?? '').trim()
  const marksStr = String(formValues.previousMarks ?? '').trim()

  return {
    state: formValues.state ? String(formValues.state).trim() : null,
    course: formValues.course ? String(formValues.course).trim() : null,
    study_year: formValues.yearOfStudy ? String(formValues.yearOfStudy).trim() : null,
    category: formValues.category ? String(formValues.category).trim() : null,
    annual_income:
      incomeStr !== '' && !Number.isNaN(Number(incomeStr))
        ? Number(incomeStr)
        : null,
    marks:
      marksStr !== '' && !Number.isNaN(Number(marksStr))
        ? Number(marksStr)
        : null,
    college_type: formValues.collegeType
      ? String(formValues.collegeType).trim()
      : null,
  }
}

export function mergeNonNullApiProfiles(baseProfile, incomingProfile) {
  const base = baseProfile || EMPTY_UNIFIED_PROFILE
  const next = incomingProfile || {}
  return {
    state: next.state ?? base.state ?? null,
    course: next.course ?? base.course ?? null,
    study_year: next.study_year ?? base.study_year ?? null,
    category: next.category ?? base.category ?? null,
    annual_income: next.annual_income ?? base.annual_income ?? null,
    marks: next.marks ?? base.marks ?? null,
    college_type: next.college_type ?? base.college_type ?? null,
  }
}
