import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { sendChatMessage, startChatSession } from './api/chatApi'
import { fetchScholarshipMatches } from './api/scholarshipsApi'
import Header from './components/Header'
import HeroSection from './components/HeroSection'
import ScholarshipChat from './components/ScholarshipChat'
import ScholarshipResults from './components/ScholarshipResults'
import StudentForm from './components/StudentForm'
import { SAMPLE_SCHOLARSHIPS } from './data/sampleScholarships'
import { TRANSLATIONS } from './i18n/translations'
import {
  EMPTY_UNIFIED_PROFILE,
  apiProfileToFormValues,
  formValuesToApiProfile,
  mergeNonNullApiProfiles,
} from './utils/profileMapper'

const LOCAL_FALLBACK_GREETINGS = {
  en: 'Namaskar! I am Yojana Saathi, your scholarship assistant for Maharashtra and National scholarships. Which state is your permanent domicile/residence in?',
  mr: 'नमस्कार! मी योजना साथी आहे — महाराष्ट्र (महाडीबीटी) आणि राष्ट्रीय शिष्यवृत्तीसाठी तुमचा मार्गदर्शक. तुमचे कायमचे अधिवास (Domicile) राज्य कोणते आहे?',
  hi: 'नमस्कार! मैं योजना साथी हूँ — महाराष्ट्र (महाडीबीटी) और राष्ट्रीय छात्रवृत्ति के लिए आपकी सहायक। आपका स्थायी निवास (Domicile) किस राज्य में है?',
}

function App() {
  const [language, setLanguage] = useState('en')
  // Conversational assistant is the primary landing experience
  const [activeView, setActiveView] = useState('chat')

  // Shared in-memory student profile synced across Chat & Manual Form (no localStorage PII)
  const [sharedApiProfile, setSharedApiProfile] = useState(EMPTY_UNIFIED_PROFILE)
  const [submittedFormProfile, setSubmittedFormProfile] = useState(null)

  // Manual form result state
  const [liveResult, setLiveResult] = useState(null)
  const [isFormSubmitting, setIsFormSubmitting] = useState(false)
  const [formApiError, setFormApiError] = useState('')

  // Conversational chat state
  const [chatSessionId, setChatSessionId] = useState(null)
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: LOCAL_FALLBACK_GREETINGS.en },
  ])
  const [chatAmbiguousFields, setChatAmbiguousFields] = useState({})
  const [chatMatchedScholarships, setChatMatchedScholarships] = useState([])
  const [chatChecklist, setChatChecklist] = useState([])
  const [chatDisclaimer, setChatDisclaimer] = useState('')
  const [isChatSending, setIsChatSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const [lastFailedChatMessage, setLastFailedChatMessage] = useState('')
  const hasUserChattedRef = useRef(false)

  const t = TRANSLATIONS[language] || TRANSLATIONS.en
  const sampleScholarships =
    SAMPLE_SCHOLARSHIPS[language] || SAMPLE_SCHOLARSHIPS.en

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const initServerChatSession = useCallback(
    async (targetLang, seedProfile, resetProfile = false) => {
      setChatError('')
      setLastFailedChatMessage('')
      try {
        const res = await startChatSession({
          language: targetLang,
          profileSeed: resetProfile ? null : seedProfile,
        })
        setChatSessionId(res.session_id)
        setChatMessages(
          res.messages?.length
            ? res.messages
            : [{ role: 'assistant', content: res.reply }]
        )
        setChatAmbiguousFields(res.ambiguous_fields || {})
        setChatDisclaimer(res.disclaimer || '')
        if (resetProfile) {
          setSharedApiProfile(EMPTY_UNIFIED_PROFILE)
          setChatMatchedScholarships([])
          setChatChecklist([])
        } else if (res.profile) {
          setSharedApiProfile((prev) => mergeNonNullApiProfiles(prev, res.profile))
        }
      } catch {
        // Keep local greeting responsive even if backend isn't reachable yet
        setChatSessionId(null)
        setChatMessages([
          {
            role: 'assistant',
            content:
              LOCAL_FALLBACK_GREETINGS[targetLang] ||
              LOCAL_FALLBACK_GREETINGS.en,
          },
        ])
      }
    },
    []
  )

  // Initialize greeting session on mount, and update initial greeting when language changes before user chats
  useEffect(() => {
    if (!hasUserChattedRef.current) {
      initServerChatSession(language, sharedApiProfile, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, initServerChatSession])

  function navigateTo(nextView) {
    setFormApiError('')
    setChatError('')
    setActiveView(nextView)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function executeChatTurn(messageText, isRetry = false) {
    setIsChatSending(true)
    setChatError('')
    hasUserChattedRef.current = true

    if (!isRetry) {
      setChatMessages((prev) => [
        ...prev,
        { role: 'user', content: messageText },
      ])
    }

    try {
      const response = await sendChatMessage({
        sessionId: chatSessionId,
        message: messageText,
        language,
        profileSeed: sharedApiProfile,
      })

      setChatSessionId(response.session_id)
      setLastFailedChatMessage('')
      setChatMessages(
        response.messages?.length
          ? response.messages
          : [
              ...chatMessages,
              ...(isRetry ? [] : [{ role: 'user', content: messageText }]),
              { role: 'assistant', content: response.reply },
            ]
      )
      setSharedApiProfile((prev) =>
        mergeNonNullApiProfiles(prev, response.profile)
      )
      setChatAmbiguousFields(response.ambiguous_fields || {})
      setChatMatchedScholarships(response.matched_scholarships || [])
      setChatChecklist(response.document_checklist || [])
      setChatDisclaimer(response.disclaimer || '')
    } catch (err) {
      setLastFailedChatMessage(messageText)
      setChatError(
        err instanceof Error && err.message
          ? err.message
          : 'Unexpected error while communicating with the assistant.'
      )
    } finally {
      setIsChatSending(false)
    }
  }

  function handleStartNewConversation() {
    hasUserChattedRef.current = false
    setChatMatchedScholarships([])
    setChatChecklist([])
    setChatAmbiguousFields({})
    setSharedApiProfile(EMPTY_UNIFIED_PROFILE)
    initServerChatSession(language, null, true)
  }

  function handleFormDraftChange(nextFormValues) {
    setSharedApiProfile(formValuesToApiProfile(nextFormValues))
  }

  async function runManualMatchingRequest(profileData, targetLanguage) {
    setIsFormSubmitting(true)
    setFormApiError('')

    try {
      const response = await fetchScholarshipMatches(profileData, targetLanguage)
      setSubmittedFormProfile(profileData)
      setSharedApiProfile(formValuesToApiProfile(profileData))
      setLiveResult(response)
      setActiveView('results')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setFormApiError(
        err instanceof Error && err.message
          ? err.message
          : 'Unexpected error while matching scholarships.'
      )
    } finally {
      setIsFormSubmitting(false)
    }
  }

  function handleProfileSubmit(profileData) {
    setSubmittedFormProfile(profileData)
    setSharedApiProfile(formValuesToApiProfile(profileData))
    runManualMatchingRequest(profileData, language)
  }

  function handleRefreshInCurrentLanguage() {
    if (!submittedFormProfile || isFormSubmitting) return
    runManualMatchingRequest(submittedFormProfile, language)
  }

  const formInitialValues = apiProfileToFormValues(sharedApiProfile)

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        t={t}
        language={language}
        onLanguageChange={setLanguage}
        activeView={activeView}
        hasLiveResults={Boolean(liveResult)}
        onNavigate={navigateTo}
      />

      <main id="main-content" className="main-content">
        {activeView === 'chat' && (
          <ScholarshipChat
            t={t}
            currentLanguage={language}
            messages={chatMessages}
            profile={sharedApiProfile}
            ambiguousFields={chatAmbiguousFields}
            matchedScholarships={chatMatchedScholarships}
            documentChecklist={chatChecklist}
            disclaimer={chatDisclaimer}
            isSending={isChatSending}
            chatError={chatError}
            canRetry={Boolean(lastFailedChatMessage)}
            onSendMessage={(text) => executeChatTurn(text, false)}
            onRetryLastMessage={() => {
              if (lastFailedChatMessage && !isChatSending) {
                executeChatTurn(lastFailedChatMessage, true)
              }
            }}
            onStartNewConversation={handleStartNewConversation}
            onSwitchToForm={() => navigateTo('form')}
          />
        )}

        {activeView === 'home' && (
          <HeroSection
            t={t}
            onStartChat={() => navigateTo('chat')}
            onStartForm={() => navigateTo('form')}
            onViewSample={() => navigateTo('sample')}
          />
        )}

        {activeView === 'form' && (
          <StudentForm
            t={t}
            currentLanguage={language}
            initialValues={formInitialValues}
            isSubmitting={isFormSubmitting}
            apiError={formApiError}
            onDraftChange={handleFormDraftChange}
            onSubmitProfile={handleProfileSubmit}
            onBackHome={() => navigateTo('chat')}
          />
        )}

        {activeView === 'results' && liveResult && (
          <ScholarshipResults
            t={t}
            mode="live"
            currentLanguage={language}
            studentProfile={submittedFormProfile}
            liveResult={liveResult}
            sampleScholarships={sampleScholarships}
            isRefreshing={isFormSubmitting}
            refreshError={formApiError}
            onRefreshLanguage={handleRefreshInCurrentLanguage}
            onEditDetails={() => navigateTo('form')}
          />
        )}

        {activeView === 'sample' && (
          <ScholarshipResults
            t={t}
            mode="sample"
            currentLanguage={language}
            studentProfile={null}
            liveResult={null}
            sampleScholarships={sampleScholarships}
            isRefreshing={false}
            refreshError=""
            onRefreshLanguage={() => {}}
            onEditDetails={() => navigateTo('form')}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="container">
          <p className="footer-note">{t.footer.note}</p>
        </div>
      </footer>
    </div>
  )
}

export default App
