import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

async function runFrontendTests() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })

  try {
    const { extractFormUpdatesFromSpeech, normalizeSpeechText } =
      await vite.ssrLoadModule('/src/utils/voiceFormParser.js')
    const { stripMarkdownAndUrls, prepareAutoSpeakText } =
      await vite.ssrLoadModule('/src/utils/speechTextUtils.js')
    const { selectVoiceForLanguage } = await vite.ssrLoadModule(
      '/src/hooks/useSpeechSynthesis.js'
    )
    const { uiLangToSpeechLocale } = await vite.ssrLoadModule(
      '/src/hooks/useSpeechRecognition.js'
    )
    const {
      apiProfileToFormValues,
      formValuesToApiProfile,
      mergeNonNullApiProfiles,
    } = await vite.ssrLoadModule('/src/utils/profileMapper.js')
    const { TRANSLATIONS } = await vite.ssrLoadModule(
      '/src/i18n/translations.js'
    )
    const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
    const { default: StudentForm } = await vite.ssrLoadModule(
      '/src/components/StudentForm.jsx'
    )
    const { default: ScholarshipChat } = await vite.ssrLoadModule(
      '/src/components/ScholarshipChat.jsx'
    )

    // 1. Speech locale mapping (en-IN, mr-IN, hi-IN)
    assert.equal(uiLangToSpeechLocale('en'), 'en-IN')
    assert.equal(uiLangToSpeechLocale('mr'), 'mr-IN')
    assert.equal(uiLangToSpeechLocale('hi'), 'hi-IN')

    // 2. Devanagari digit normalization & trilingual voice parsing + single-field isolation
    assert.equal(normalizeSpeechText('१,३५,०००'), '1,35,000')
    const isolated = extractFormUpdatesFromSpeech(
      'Maharashtra OBC Engineering 135000',
      'category'
    )
    assert.deepEqual(isolated, { category: 'OBC' })

    const mrParsed = extractFormUpdatesFromSpeech(
      'महाराष्ट्र ओबीसी इंजिनिअरिंग दुसरे वर्ष दीड लाख उत्पन्न ८२ टक्के सरकारी महाविद्यालय',
      'all'
    )
    assert.equal(mrParsed.state, 'Maharashtra')
    assert.equal(mrParsed.category, 'OBC')
    assert.equal(mrParsed.course, 'Engineering / B.E. / B.Tech')
    assert.equal(mrParsed.study_year || mrParsed.yearOfStudy, '2nd Year')
    assert.equal(mrParsed.annualIncome, '150000')
    assert.equal(mrParsed.previousMarks, '82')
    assert.equal(mrParsed.collegeType, 'Government')

    // 3. Honest TTS voice availability check (never fake Marathi/Hindi with English voice)
    const voicesEnOnly = [{ lang: 'en-IN', name: 'English India' }]
    assert.ok(selectVoiceForLanguage(voicesEnOnly, 'en'))
    assert.equal(selectVoiceForLanguage(voicesEnOnly, 'mr'), null)
    assert.equal(selectVoiceForLanguage(voicesEnOnly, 'hi'), null)

    const voicesAll = [
      { lang: 'en-IN', name: 'English India' },
      { lang: 'hi-IN', name: 'Hindi India' },
      { lang: 'mr-IN', name: 'Marathi India' },
    ]
    assert.equal(selectVoiceForLanguage(voicesAll, 'mr').lang, 'mr-IN')
    assert.equal(selectVoiceForLanguage(voicesAll, 'hi').lang, 'hi-IN')

    // 4. Markdown/URL stripping & long-list auto-speak guard
    const sanitized = stripMarkdownAndUrls(
      '### **OBC Post-Matric**\n- Visit [MahaDBT](https://mahadbt2.maharashtra.gov.in/) or https://scholarships.gov.in/'
    )
    assert.ok(!sanitized.includes('https://'))
    assert.ok(!sanitized.includes('**'))
    assert.ok(!sanitized.includes('###'))
    assert.ok(sanitized.includes('MahaDBT'))

    const autoSpeakShort = prepareAutoSpeakText(
      'Here is your profile summary.\n---\n### 1. Scheme A\n- Document 1\n- Document 2',
      { hasScholarships: true, shortSummaryFallback: 'Please check the cards below.' }
    )
    assert.ok(!autoSpeakShort.includes('Document 1'))
    assert.ok(autoSpeakShort.includes('Please check the cards below.'))

    // 5. Bi-directional Chat <-> Pre-filled Manual Form profile sync
    const partialChatProfile = mergeNonNullApiProfiles(null, {
      state: 'Maharashtra',
      course: 'Engineering / B.E. / B.Tech',
      study_year: '2nd Year',
      category: 'OBC',
    })
    const formPrefill = apiProfileToFormValues(partialChatProfile)
    assert.equal(formPrefill.state, 'Maharashtra')
    assert.equal(formPrefill.course, 'Engineering / B.E. / B.Tech')
    assert.equal(formPrefill.yearOfStudy, '2nd Year')
    assert.equal(formPrefill.category, 'OBC')
    assert.equal(formPrefill.annualIncome, '')

    const backToApi = formValuesToApiProfile({
      ...formPrefill,
      annualIncome: '135000',
      previousMarks: '81.5',
      collegeType: 'Government',
    })
    assert.equal(backToApi.annual_income, 135000)
    assert.equal(backToApi.marks, 81.5)
    assert.equal(backToApi.college_type, 'Government')

    // 6. SSR rendering verification across English, Marathi, and Hindi (Chat + Pre-filled Form)
    const appHtml = renderToStaticMarkup(React.createElement(App))
    assert.ok(appHtml.includes('Chat with Yojana Saathi'))

    for (const lang of ['en', 'mr', 'hi']) {
      const chatHtml = renderToStaticMarkup(
        React.createElement(ScholarshipChat, {
          t: TRANSLATIONS[lang],
          currentLanguage: lang,
          messages: [{ role: 'assistant', content: 'Welcome message' }],
          profile: backToApi,
          ambiguousFields: {},
          matchedScholarships: [
            {
              id: 'mahadbt-obc-vjnt-sbc-post-matric',
              name: 'Post-Matric Scholarship to OBC, VJNT and SBC Students',
              department: 'OBC Welfare Dept',
              eligibility_status: 'Likely eligible',
              eligibility_conditions: 'OBC Maharashtra student',
              reason_for_matching: 'Matches OBC and income',
              missing_information: ['Valid NCL certificate'],
              benefits: 'Tuition & Exam Fee reimbursement',
              documents: ['Caste Certificate', 'Income Certificate'],
              deadline: 'Not confirmed — check official portal',
              official_application_link: 'https://mahadbt2.maharashtra.gov.in/',
              source_url: 'https://mahadbt2.maharashtra.gov.in/',
              last_verified_date: '2026-12-19',
            },
          ],
          documentChecklist: [
            {
              document: 'Caste Certificate',
              required_for_schemes: ['Post-Matric Scholarship'],
            },
          ],
          disclaimer: 'Advisory only.',
          isSending: false,
          chatError: 'Sample error',
          canRetry: true,
          onSendMessage: () => {},
          onRetryLastMessage: () => {},
          onStartNewConversation: () => {},
          onSwitchToForm: () => {},
        })
      )
      assert.ok(chatHtml.includes('mahadbt2.maharashtra.gov.in'))
      assert.ok(chatHtml.includes('2026-12-19'))

      const formHtml = renderToStaticMarkup(
        React.createElement(StudentForm, {
          t: TRANSLATIONS[lang],
          currentLanguage: lang,
          initialValues: apiProfileToFormValues(backToApi),
          isSubmitting: false,
          apiError: '',
          onDraftChange: () => {},
          onSubmitProfile: () => {},
          onBackHome: () => {},
        })
      )
      assert.ok(formHtml.includes('135000'))
      assert.ok(formHtml.includes('81.5'))
    }

    console.log('ALL_FRONTEND_PHASE4_TESTS_PASSED (6/6 suites)')
  } finally {
    await vite.close()
  }
}

runFrontendTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
