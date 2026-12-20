export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
]

export const TRANSLATIONS = {
  en: {
    brandName: 'Yojana Saathi',
    brandTagline: 'Maharashtra Student Scholarship Assistant',
    nav: {
      chatAssistant: 'AI Chat Assistant',
      manualForm: 'Manual Form',
      liveResults: 'Form Results',
      samplePreview: 'Sample Cards',
      about: 'How It Works',
      languageLabel: 'Select language',
    },
    hero: {
      badge: 'For Students Across Maharashtra',
      title: 'Find the Right Government & Education Scholarships Easily',
      subtitle:
        'Chat naturally by text or voice—or use our classic 7-field form—to discover verified MahaDBT and National Scholarship Portal schemes in English, Marathi, or Hindi.',
      primaryCta: 'Start AI Chat Assistant',
      formCta: 'Use Manual Form Instead',
      secondaryCta: 'View Sample Scholarship Cards',
      highlights: [
        {
          step: '1',
          title: 'Chat or Fill Form',
          description: 'Answer one question at a time in chat, or use the manual form.',
        },
        {
          step: '2',
          title: 'Verified Rules Check',
          description: 'Checks your profile against official MahaDBT & NSP eligibility rules.',
        },
        {
          step: '3',
          title: 'Apply on Official Portal',
          description: 'Review required documents, verification notes, and official links.',
        },
      ],
    },
    chat: {
      badge: 'Multilingual AI Scholarship Advisor',
      title: 'Chat with Yojana Saathi',
      subtitle:
        'Answer one simple question at a time in English, Marathi, or Hindi. Prefer filling fields directly? Switch to the Manual Form anytime without losing your details.',
      newChatBtn: 'New Conversation',
      switchToFormBtn: 'Switch to Manual Form',
      typingIndicator: 'Yojana Saathi is checking your details and official scholarship rules…',
      inputPlaceholder: 'Type your answer or question here… (e.g., Maharashtra, Engineering 2nd year, OBC)',
      sendBtn: 'Send',
      micBtn: 'Speak',
      micListeningBtn: 'Stop Mic',
      stopSpeakingBtn: 'Stop Speaking',
      listenMessageBtn: 'Listen',
      autoSpeakLabel: 'Auto-speak replies',
      ttsUnavailableNote:
        'Spoken voice output for English is not available in this browser — text chat works normally.',
      sttUnavailableNote:
        'Voice microphone input is not supported in this browser — please type your message below.',
      listeningHint: 'Listening now — speak clearly, then review and press Send.',
      shortListSpokenFallback:
        'Please review the matched scholarship cards and document checklist shown below.',
      retryBtn: 'Retry Last Message',
      errorPrefix: 'Could not complete chat request',
      profileTracker: {
        title: 'Collected Student Profile',
        progressSuffix: 'of 7 collected',
        pendingValue: 'Not provided yet',
        needsClarification: 'Needs clarification',
        completeBadge: 'Profile Complete',
        inProgressBadge: 'Collecting Info',
        openFormHint:
          'All collected details stay synced if you switch to the Manual Form.',
      },
      matchedSectionTitle: 'Verified Scholarship Matches',
      matchedSectionSubtitle:
        'Generated strictly from verified MahaDBT and National Scholarship Portal catalogue rules.',
      unconfirmedDeadlineBadge: 'Deadline Not Confirmed',
      checklistTitle: 'Required Official Document Checklist',
      checklistUsedFor: 'Needed for',
    },
    form: {
      sectionTag: 'Manual Fallback Form · Student Profile',
      title: 'Enter Your Student Details Manually',
      subtitle:
        'Fill in accurate details from your mark sheet and family income certificate, or switch back to the AI Chat Assistant anytime.',
      switchToChatBtn: 'Switch to AI Chat Assistant',
      requiredNote: 'All fields marked with * are required.',
      loadingTitle: 'Checking verified scholarships with Gemini AI…',
      loadingSubtitle:
        'Reviewing MahaDBT and National Scholarship Portal eligibility rules for your profile.',
      apiErrorTitle: 'Could not fetch scholarship matches',
      voice: {
        badge: 'Voice-to-Form',
        title: 'Fill Details by Speaking (Optional)',
        subtitle:
          'Choose your speech language and tap the microphone to speak all details together, or tap the mic button next to any individual field.',
        speechLangLabel: 'Speech Language',
        targetFieldLabel: 'Field to Fill',
        allFieldsOption: 'All Mentioned Fields (Smart Fill)',
        startBtn: 'Tap to Speak',
        stopBtn: 'Stop Listening',
        micShort: 'Speak',
        listeningShort: 'Listening…',
        speakFieldPrefix: 'Speak value for',
        listeningStatus: 'Listening now — please speak clearly',
        listeningTargetPrefix: 'Filling',
        exampleHint:
          'Example: "Maharashtra, OBC category, Engineering 2nd year, income 1 lakh 20 thousand, marks 78 percent, Government college"',
        transcriptLabel: 'Recognized Speech (Editable before applying or submitting)',
        transcriptPlaceholder: 'Your spoken words will appear here…',
        transcriptEditHint:
          'You can edit the text above and click "Apply Edited Text", or adjust any form field directly below before submitting.',
        applyTranscriptBtn: 'Apply Edited Text',
        clearTranscriptBtn: 'Clear Voice Text',
        filledFieldsLabel: 'Updated from speech',
        unmatchedHint:
          'Could not match a valid option from that phrase. You can edit the text above and re-apply, or select the field manually below.',
        errors: {
          unsupported:
            'Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge for voice input, or fill in the form manually below.',
          unsupportedShort: 'Voice input not supported in this browser',
          permissionDenied:
            'Microphone permission was denied. Please allow microphone access in your browser address bar to use voice input, or enter your details manually.',
          languageNotSupported:
            'Speech recognition for this language is not supported by your browser. You can switch speech language or type manually.',
          noSpeech:
            'No speech was detected. Please tap the microphone button again and speak clearly near your device.',
          audioCapture:
            'No working microphone was found on this device. Please check your microphone connection or type your details manually.',
          network:
            'Speech recognition encountered a network issue. Please check your internet connection or continue filling the form manually.',
          recognitionError:
            'Could not recognize speech clearly. Please try speaking again or enter the value manually.',
        },
      },
      fields: {
        state: {
          label: 'State',
          hint: 'Select the state where you hold domicile / residence.',
          placeholder: 'Select your state',
        },
        course: {
          label: 'Course / Stream',
          hint: 'Choose your current course of study after Class 10 or Class 12.',
          placeholder: 'Select your course',
        },
        yearOfStudy: {
          label: 'Current Year of Study',
          hint: 'Which year of your current course are you studying in?',
          placeholder: 'Select study year',
        },
        category: {
          label: 'Category',
          hint: 'Select your social / reservation category as per caste or EWS certificate.',
          placeholder: 'Select your category',
        },
        annualIncome: {
          label: 'Annual Family Income (₹ per year)',
          hint: 'Total yearly family income as written on your Tehsildar Income Certificate.',
          placeholder: 'e.g. 120000',
          quickLabel: 'Quick fill:',
        },
        previousMarks: {
          label: 'Previous Exam Marks / Percentage (%)',
          hint: 'Enter your last passed exam percentage (between 0 and 100).',
          placeholder: 'e.g. 74.5',
        },
        collegeType: {
          label: 'College / Institute Type',
          hint: 'Select whether your school or college is Government or Private.',
        },
      },
      incomePresets: [
        { label: '₹75,000', value: '75000' },
        { label: '₹1,50,000', value: '150000' },
        { label: '₹2,50,000', value: '250000' },
        { label: '₹6,00,000', value: '600000' },
      ],
      options: {
        states: [
          { value: 'Maharashtra', label: 'Maharashtra' },
          { value: 'Other State (Studying in Maharashtra)', label: 'Other State (Studying in Maharashtra)' },
          { value: 'Other State', label: 'Other State' },
        ],
        courses: [
          { value: 'Class 11 / Class 12 (Junior College)', label: 'Class 11 / Class 12 (Junior College)' },
          { value: 'ITI / Vocational Course', label: 'ITI / Vocational Course' },
          { value: 'Polytechnic Diploma', label: 'Polytechnic Diploma' },
          { value: 'Undergraduate (BA / BCom / BSc / BCA)', label: 'Undergraduate (BA / BCom / BSc / BCA)' },
          { value: 'Engineering / B.E. / B.Tech', label: 'Engineering / B.E. / B.Tech' },
          { value: 'Medical / Nursing / Pharmacy', label: 'Medical / Nursing / Pharmacy' },
          { value: 'Agriculture / Dairy / Allied Sciences', label: 'Agriculture / Dairy / Allied Sciences' },
          { value: 'Law / B.Ed / D.Ed', label: 'Law / B.Ed / D.Ed' },
          { value: 'Postgraduate (MA / MSc / MCom / MBA / MCA)', label: 'Postgraduate (MA / MSc / MCom / MBA / MCA)' },
        ],
        years: [
          { value: '1st Year', label: '1st Year' },
          { value: '2nd Year', label: '2nd Year' },
          { value: '3rd Year', label: '3rd Year' },
          { value: '4th Year', label: '4th Year' },
          { value: '5th Year / Final Year', label: '5th Year / Final Year' },
        ],
        categories: [
          { value: 'General / Open', label: 'General / Open' },
          { value: 'OBC', label: 'OBC (Other Backward Class)' },
          { value: 'SC', label: 'SC (Scheduled Caste)' },
          { value: 'ST', label: 'ST (Scheduled Tribe)' },
          { value: 'VJNT / NT', label: 'VJNT / NT (Vimukta Jati & Nomadic Tribes)' },
          { value: 'SBC', label: 'SBC (Special Backward Class)' },
          { value: 'SEBC', label: 'SEBC (Socially & Educationally Backward Class)' },
          { value: 'EWS', label: 'EWS (Economically Weaker Section)' },
          { value: 'Minority', label: 'Minority Community' },
        ],
        collegeTypes: [
          {
            value: 'Government',
            label: 'Government / Govt-Aided',
            desc: 'Run or aided by State / Central Government',
          },
          {
            value: 'Private',
            label: 'Private Institute',
            desc: 'Private unaided / self-financed college',
          },
        ],
      },
      validation: {
        stateRequired: 'Please select your state.',
        courseRequired: 'Please select your course or stream.',
        yearRequired: 'Please select your current year of study.',
        categoryRequired: 'Please select your category.',
        incomeRequired: 'Please enter your annual family income in rupees.',
        incomeInvalid: 'Please enter a valid income amount (0 or higher).',
        marksRequired: 'Please enter your previous exam percentage.',
        marksInvalid: 'Percentage must be between 0 and 100.',
        collegeTypeRequired: 'Please select your college type.',
        summaryAlert: 'Please check the highlighted fields below before continuing.',
      },
      actions: {
        submit: 'Find Matching Scholarships',
        submitting: 'Matching Scholarships…',
        reset: 'Clear Form',
        backToHome: 'Back to Chat Assistant',
      },
    },
    results: {
      sectionTag: 'Step 2 of 2 · Live AI Scholarship Matches',
      sampleSectionTag: 'UI Preview · Sample Data Only',
      titleLiveResults: 'Your Matched Scholarships',
      titleSampleOnly: 'Sample Scholarship Cards (UI Preview)',
      sampleBannerTitle: 'Sample Data Preview (Not Live Results)',
      sampleBannerBody:
        'These sample cards only demonstrate the card layout using real Maharashtra MahaDBT portals. Use the AI Chat Assistant or Manual Form to run live eligibility matching for your profile.',
      sampleBadge: 'Sample Data',
      liveAiBadge: 'Live Gemini AI Guidance',
      poweredByLabel: 'Model',
      explanationHeading: 'Personalized Eligibility Summary',
      followUpHeading: 'Details to Confirm Before Applying',
      languageChangedPrompt:
        'You changed the interface language. Would you like Gemini AI to regenerate your results in English?',
      refreshLanguageBtn: 'Update Results in English',
      profileSummaryTitle: 'Your Entered Student Details',
      editDetailsBtn: 'Edit Student Details',
      fillFormBtn: 'Open Manual Form',
      statusLabels: {
        likelyEligible: 'Likely eligible',
        possiblyEligible: 'Possibly eligible – more information required',
        notEligible: 'Not eligible',
      },
      cardLabels: {
        eligibility: 'Eligibility Criteria',
        benefits: 'Scholarship Benefits',
        documents: 'Required Documents',
        missingInfo: 'Information Still Needed to Confirm',
        deadline: 'Application Deadline',
        whyMatch: 'Why This Scholarship Matches You',
        applyLink: 'Visit Official Portal',
        source: 'Official Source',
        verifiedOn: 'Verified',
      },
    },
    footer: {
      note: 'Yojana Saathi · Built for Maharashtra students. Always verify final dates and rules on the official government scholarship portal before applying.',
    },
  },

  mr: {
    brandName: 'योजना साथी',
    brandTagline: 'महाराष्ट्रातील विद्यार्थ्यांसाठी शिष्यवृत्ती सहाय्यक',
    nav: {
      chatAssistant: 'AI संवाद सहाय्यक',
      manualForm: 'मॅन्युअल फॉर्म',
      liveResults: 'फॉर्म निकाल',
      samplePreview: 'नमुना कार्डे',
      about: 'माहिती',
      languageLabel: 'भाषा निवडा',
    },
    hero: {
      badge: 'महाराष्ट्रातील विद्यार्थ्यांसाठी',
      title: 'तुमच्यासाठी योग्य सरकारी व शैक्षणिक शिष्यवृत्ती सहज शोधा',
      subtitle:
        'मराठी, हिंदी किंवा इंग्रजीतून संवाद साधून किंवा ७ रकान्यांचा सोपा फॉर्म भरून महाडीबीटी (MahaDBT) व राष्ट्रीय शिष्यवृत्ती पोर्टलवरील अधिकृत योजना शोधा.',
      primaryCta: 'AI संवाद सुरू करा',
      formCta: 'मॅन्युअल फॉर्म वापरा',
      secondaryCta: 'नमुना शिष्यवृत्ती कार्डे पहा',
      highlights: [
        {
          step: '१',
          title: 'संवाद साधा किंवा फॉर्म भरा',
          description: 'एका वेळी एका सोप्या प्रश्नाचे उत्तर द्या किंवा थेट फॉर्म भरा.',
        },
        {
          step: '२',
          title: 'अधिकृत पात्रता तपासणी',
          description: 'महाडीबीटी (MahaDBT) व NSP नियमांशी तुमची माहिती तपासली जाते.',
        },
        {
          step: '३',
          title: 'अधिकृत पोर्टलवर अर्ज करा',
          description: 'लागणारी कागदपत्रे, पडताळणी सूचना आणि थेट अधिकृत लिंक पहा.',
        },
      ],
    },
    chat: {
      badge: 'बहुभाषिक AI शिष्यवृत्ती मार्गदर्शक',
      title: 'योजना साथीशी संवाद साधा',
      subtitle:
        'एका वेळी एका सोप्या प्रश्नाचे उत्तर मराठी, हिंदी किंवा इंग्रजीत द्या. थेट फॉर्म भरायचा असल्यास तुमची माहिती न गमावता केव्हाही मॅन्युअल फॉर्मवर जा.',
      newChatBtn: 'नवीन संवाद सुरू करा',
      switchToFormBtn: 'मॅन्युअल फॉर्मवर जा',
      typingIndicator: 'योजना साथी तुमची माहिती आणि अधिकृत शिष्यवृत्ती नियम तपासत आहे…',
      inputPlaceholder: 'तुमचे उत्तर किंवा प्रश्न येथे लिहा… (उदा. महाराष्ट्र, इंजिनिअरिंग दुसरे वर्ष, OBC)',
      sendBtn: 'पाठवा',
      micBtn: 'बोला',
      micListeningBtn: 'थांबवा',
      stopSpeakingBtn: 'आवाज थांबवा',
      listenMessageBtn: 'ऐका',
      autoSpeakLabel: 'उत्तरे आवाजात ऐका',
      ttsUnavailableNote:
        'या ब्राउझरमध्ये मराठी आवाजात वाचण्याची सुविधा (TTS) उपलब्ध नाही — मजकूर संवाद पूर्णपणे सुरू आहे.',
      sttUnavailableNote:
        'या ब्राउझरमध्ये व्हॉइस माइक सुविधा उपलब्ध नाही — कृपया खाली मजकूर टाइप करा.',
      listeningHint: 'ऐकत आहे — स्पष्ट बोला, मजकूर तपासा आणि "पाठवा" दाबा.',
      shortListSpokenFallback:
        'कृपया खाली दिलेली शिष्यवृत्ती कार्डे आणि लागणाऱ्या कागदपत्रांची यादी पहा.',
      retryBtn: 'पुन्हा प्रयत्न करा',
      errorPrefix: 'संदेश पाठवता आला नाही',
      profileTracker: {
        title: 'संकलित विद्यार्थी माहिती',
        progressSuffix: '/ ७ पूर्ण',
        pendingValue: 'अद्याप भरायचे आहे',
        needsClarification: 'स्पष्टीकरण आवश्यक',
        completeBadge: 'माहिती पूर्ण',
        inProgressBadge: 'माहिती घेत आहोत',
        openFormHint:
          'मॅन्युअल फॉर्मवर गेल्यास येथे दिलेली सर्व माहिती आपोआप भरलेली दिसेल.',
      },
      matchedSectionTitle: 'अधिकृत शिष्यवृत्ती निकाल',
      matchedSectionSubtitle:
        'केवळ महाडीबीटी (MahaDBT) आणि राष्ट्रीय शिष्यवृत्ती पोर्टलच्या सत्यापित नियमांनुसार.',
      unconfirmedDeadlineBadge: 'अंतिम मुदत निश्चित नाही',
      checklistTitle: 'लागणाऱ्या अधिकृत कागदपत्रांची यादी',
      checklistUsedFor: 'या योजनांसाठी आवश्यक',
    },
    form: {
      sectionTag: 'पर्यायी मॅन्युअल फॉर्म · विद्यार्थी माहिती',
      title: 'तुमची शैक्षणिक माहिती फॉर्ममध्ये भरा',
      subtitle:
        'तुमच्या गुणपत्रिकेनुसार आणि तहसीलदार उत्पन्नाच्या दाखल्यानुसार अचूक माहिती भरा, किंवा AI संवाद सहाय्यकाकडे परत जा.',
      switchToChatBtn: 'AI संवाद सहाय्यकाकडे जा',
      requiredNote: '* चिन्ह असलेले सर्व रकाने भरणे आवश्यक आहे.',
      loadingTitle: 'Gemini AI द्वारे पात्र शिष्यवृत्ती तपासत आहोत…',
      loadingSubtitle:
        'महाडीबीटी (MahaDBT) आणि राष्ट्रीय शिष्यवृत्ती पोर्टलवरील अधिकृत नियमांची तपासणी सुरू आहे.',
      apiErrorTitle: 'शिष्यवृत्ती माहिती मिळू शकली नाही',
      voice: {
        badge: 'आवाजाने फॉर्म भरा',
        title: 'बोलून माहिती भरा (ऐच्छिक)',
        subtitle:
          'बोलण्याची भाषा निवडा आणि सर्व माहिती एकत्र बोलण्यासाठी माइक दाबा, किंवा प्रत्येक रकान्याशेजारील छोट्या माइक बटणाचा वापर करा.',
        speechLangLabel: 'बोलण्याची भाषा',
        targetFieldLabel: 'कोणता रकाना भरायचा आहे',
        allFieldsOption: 'बोललेली सर्व माहिती (Smart Fill)',
        startBtn: 'बोलण्यासाठी टॅप करा',
        stopBtn: 'ऐकणे थांबवा',
        micShort: 'बोला',
        listeningShort: 'ऐकत आहे…',
        speakFieldPrefix: 'यासाठी बोला',
        listeningStatus: 'आता ऐकत आहे — कृपया स्पष्ट बोला',
        listeningTargetPrefix: 'भरत असलेला रकाना',
        exampleHint:
          'उदाहरण: "महाराष्ट्र, ओबीसी प्रवर्ग, इंजिनिअरिंग दुसरे वर्ष, उत्पन्न १ लाख २० हजार, गुण ७८ टक्के, सरकारी महाविद्यालय"',
        transcriptLabel: 'ओळखलेला मजकूर (अर्ज करण्यापूर्वी तुम्ही यात बदल करू शकता)',
        transcriptPlaceholder: 'तुम्ही बोललेला मजकूर येथे दिसेल…',
        transcriptEditHint:
          'तुम्ही वरील मजकुरात बदल करून "बदललेला मजकूर लागू करा" दाबू शकता किंवा खालील रकान्यांमध्ये थेट बदल करू शकता.',
        applyTranscriptBtn: 'बदललेला मजकूर लागू करा',
        clearTranscriptBtn: 'मजकूर पुसा',
        filledFieldsLabel: 'आवाजाद्वारे भरलेले रकाने',
        unmatchedHint:
          'या वाक्यातून योग्य पर्याय ओळखता आला नाही. कृपया वरील मजकूर दुरुस्त करून पुन्हा लागू करा किंवा खालील रकाना स्वतः निवडा.',
        errors: {
          unsupported:
            'या ब्राउझरमध्ये व्हॉइस इनपुट उपलब्ध नाही. कृपया आवाजाने माहिती भरण्यासाठी Google Chrome किंवा Microsoft Edge वापरा, अथवा खालील फॉर्म स्वतः भरा.',
          unsupportedShort: 'या ब्राउझरमध्ये व्हॉइस इनपुट उपलब्ध नाही',
          permissionDenied:
            'मायक्रोफोनची परवानगी नाकारली गेली आहे. कृपया ब्राउझरच्या अ‍ॅड्रेस बारमधून मायक्रोफोनला परवानगी द्या किंवा माहिती टाइप करून भरा.',
          languageNotSupported:
            'या ब्राउझरमध्ये मराठी/निवडलेल्या भाषेतील आवाज ओळख उपलब्ध नाही. कृपया इतर भाषा निवडा किंवा टाइप करा.',
          noSpeech:
            'कोणताही आवाज ऐकू आला नाही. कृपया पुन्हा माइक बटण दाबून स्पष्ट बोला.',
          audioCapture:
            'तुमच्या उपकरणावर मायक्रोफोन आढळला नाही. कृपया माइक तपासा किंवा माहिती टाइप करून भरा.',
          network:
            'आवाज ओळखताना नेटवर्क अडचण आली. कृपया इंटरनेट तपासा किंवा फॉर्म स्वतः भरा.',
          recognitionError:
            'आवाज स्पष्टपणे ओळखता आला नाही. कृपया पुन्हा प्रयत्न करा किंवा माहिती टाइप करा.',
        },
      },
      fields: {
        state: {
          label: 'राज्य',
          hint: 'तुमचे अधिवास (Domicile) असलेले राज्य निवडा.',
          placeholder: 'राज्य निवडा',
        },
        course: {
          label: 'अभ्यासक्रम / शाखा',
          hint: '१० वी किंवा १२ वी नंतरचा तुमचा सध्याचा अभ्यासक्रम निवडा.',
          placeholder: 'अभ्यासक्रम निवडा',
        },
        yearOfStudy: {
          label: 'सध्याचे शैक्षणिक वर्ष',
          hint: 'तुम्ही सध्या अभ्यासक्रमाच्या कोणत्या वर्षात शिकत आहात?',
          placeholder: 'शैक्षणिक वर्ष निवडा',
        },
        category: {
          label: 'प्रवर्ग (Category)',
          hint: 'जातीच्या दाखल्यानुसार किंवा EWS प्रमाणपत्रानुसार प्रवर्ग निवडा.',
          placeholder: 'प्रवर्ग निवडा',
        },
        annualIncome: {
          label: 'कौटुंबिक वार्षिक उत्पन्न (₹ प्रति वर्ष)',
          hint: 'तहसीलदार उत्पन्नाच्या दाखल्यावर लिहिलेले एकूण वार्षिक उत्पन्न टाका.',
          placeholder: 'उदा. 120000',
          quickLabel: 'जलद निवड:',
        },
        previousMarks: {
          label: 'मागील परीक्षेचे गुण / टक्केवारी (%)',
          hint: 'मागील उत्तीर्ण परीक्षेची टक्केवारी लिहा (० ते १०० दरम्यान).',
          placeholder: 'उदा. 74.5',
        },
        collegeType: {
          label: 'महाविद्यालयाचा प्रकार',
          hint: 'तुमचे महाविद्यालय सरकारी आहे की खाजगी ते निवडा.',
        },
      },
      incomePresets: [
        { label: '₹७५,०००', value: '75000' },
        { label: '₹१,५०,०००', value: '150000' },
        { label: '₹२,५०,०००', value: '250000' },
        { label: '₹६,००,०००', value: '600000' },
      ],
      options: {
        states: [
          { value: 'Maharashtra', label: 'महाराष्ट्र (Maharashtra)' },
          {
            value: 'Other State (Studying in Maharashtra)',
            label: 'इतर राज्य (महाराष्ट्रात शिक्षण घेत असलेले)',
          },
          { value: 'Other State', label: 'इतर राज्य' },
        ],
        courses: [
          { value: 'Class 11 / Class 12 (Junior College)', label: '११ वी / १२ वी (ज्युनिअर कॉलेज)' },
          { value: 'ITI / Vocational Course', label: 'आयटीआय (ITI) / व्यावसायिक अभ्यासक्रम' },
          { value: 'Polytechnic Diploma', label: 'पॉलिटेक्निक डिप्लोमा' },
          { value: 'Undergraduate (BA / BCom / BSc / BCA)', label: 'पदवी (BA / BCom / BSc / BCA)' },
          { value: 'Engineering / B.E. / B.Tech', label: 'इंजिनिअरिंग (B.E. / B.Tech)' },
          { value: 'Medical / Nursing / Pharmacy', label: 'वैद्यकीय / नर्सिंग / फार्मसी' },
          { value: 'Agriculture / Dairy / Allied Sciences', label: 'कृषी / दुग्धव्यवसाय / संलग्न शाखा' },
          { value: 'Law / B.Ed / D.Ed', label: 'विधी (Law) / B.Ed / D.Ed' },
          {
            value: 'Postgraduate (MA / MSc / MCom / MBA / MCA)',
            label: 'पदव्युत्तर (MA / MSc / MCom / MBA / MCA)',
          },
        ],
        years: [
          { value: '1st Year', label: 'पहिले वर्ष (1st Year)' },
          { value: '2nd Year', label: 'दुसरे वर्ष (2nd Year)' },
          { value: '3rd Year', label: 'तिसरे वर्ष (3rd Year)' },
          { value: '4th Year', label: 'चौथे वर्ष (4th Year)' },
          { value: '5th Year / Final Year', label: 'पाचवे / शेवटचे वर्ष' },
        ],
        categories: [
          { value: 'General / Open', label: 'खुला प्रवर्ग (General / Open)' },
          { value: 'OBC', label: 'इतर मागासवर्ग (OBC)' },
          { value: 'SC', label: 'अनुसूचित जाती (SC)' },
          { value: 'ST', label: 'अनुसूचित जमाती (ST)' },
          { value: 'VJNT / NT', label: 'विमुक्त जाती व भटक्या जमाती (VJNT / NT)' },
          { value: 'SBC', label: 'विशेष मागास प्रवर्ग (SBC)' },
          { value: 'SEBC', label: 'सामाजिक व शैक्षणिकदृष्ट्या मागासवर्ग (SEBC)' },
          { value: 'EWS', label: 'आर्थिकदृष्ट्या दुर्बल घटक (EWS)' },
          { value: 'Minority', label: 'अल्पसंख्याक प्रवर्ग (Minority)' },
        ],
        collegeTypes: [
          {
            value: 'Government',
            label: 'सरकारी / अनुदानित महाविद्यालय',
            desc: 'शासकीय किंवा शासन अनुदानित संस्था',
          },
          {
            value: 'Private',
            label: 'खाजगी महाविद्यालय',
            desc: 'खाजगी विनाअनुदानित संस्था',
          },
        ],
      },
      validation: {
        stateRequired: 'कृपया तुमचे राज्य निवडा.',
        courseRequired: 'कृपया तुमचा अभ्यासक्रम निवडा.',
        yearRequired: 'कृपया तुमचे सध्याचे शैक्षणिक वर्ष निवडा.',
        categoryRequired: 'कृपया तुमचा प्रवर्ग निवडा.',
        incomeRequired: 'कृपया तुमचे वार्षिक कौटुंबिक उत्पन्न टाका.',
        incomeInvalid: 'कृपया योग्य उत्पन्नाची रक्कम लिहा (० किंवा त्याहून अधिक).',
        marksRequired: 'कृपया मागील परीक्षेची टक्केवारी लिहा.',
        marksInvalid: 'टक्केवारी ० ते १०० च्या दरम्यान असावी.',
        collegeTypeRequired: 'कृपया महाविद्यालयाचा प्रकार निवडा.',
        summaryAlert: 'कृपया पुढे जाण्यापूर्वी खालील लाल रंगात दर्शवलेले रकाने तपासा.',
      },
      actions: {
        submit: 'योग्य शिष्यवृत्ती शोधा',
        submitting: 'शिष्यवृत्ती शोधत आहोत…',
        reset: 'माहिती पुसा',
        backToHome: 'AI संवादाकडे परत जा',
      },
    },
    results: {
      sectionTag: 'टप्पा २ / २ · थेट AI शिष्यवृत्ती निकाल',
      sampleSectionTag: 'UI पूर्वावलोकन · केवळ नमुना माहिती',
      titleLiveResults: 'तुमच्यासाठी जुळणाऱ्या शिष्यवृत्ती योजना',
      titleSampleOnly: 'नमुना शिष्यवृत्ती कार्डे (UI पूर्वावलोकन)',
      sampleBannerTitle: 'नमुना माहिती (Sample Data — प्रत्यक्ष निकाल नाही)',
      sampleBannerBody:
        'ही कार्डे केवळ डिझाइन पाहण्यासाठी नमुना म्हणून दिली आहेत. तुमच्या स्वतःच्या माहितीसाठी AI संवाद सहाय्यक किंवा मॅन्युअल फॉर्म वापरा.',
      sampleBadge: 'नमुना माहिती (Sample)',
      liveAiBadge: 'थेट Gemini AI मार्गदर्शन',
      poweredByLabel: 'मॉडेल',
      explanationHeading: 'तुमच्या पात्रतेचा सोपा गोषवारा',
      followUpHeading: 'अर्ज करण्यापूर्वी खालील बाबींची खात्री करा',
      languageChangedPrompt:
        'तुम्ही मराठी भाषा निवडली आहे. तुम्हाला हा निकाल मराठीतून पुन्हा मिळवायचा आहे का?',
      refreshLanguageBtn: 'मराठीत निकाल मिळवा',
      profileSummaryTitle: 'तुम्ही भरलेली माहिती',
      editDetailsBtn: 'माहितीमध्ये बदल करा',
      fillFormBtn: 'मॅन्युअल फॉर्म उघडा',
      statusLabels: {
        likelyEligible: 'पात्र असण्याची दाट शक्यता (Likely eligible)',
        possiblyEligible: 'संभाव्य पात्र – अधिक माहिती आवश्यक',
        notEligible: 'पात्र नाही (Not eligible)',
      },
      cardLabels: {
        eligibility: 'पात्रता अटी',
        benefits: 'शिष्यवृत्तीचे लाभ',
        documents: 'लागणारी कागदपत्रे',
        missingInfo: 'पडताळणीसाठी आवश्यक अतिरिक्त माहिती',
        deadline: 'अर्जाची अंतिम मुदत',
        whyMatch: 'ही शिष्यवृत्ती तुमच्यासाठी का लागू होते',
        applyLink: 'अधिकृत पोर्टल पहा',
        source: 'अधिकृत स्रोत',
        verifiedOn: 'पडताळणी दिनांक',
      },
    },
    footer: {
      note: 'योजना साथी · महाराष्ट्रातील विद्यार्थ्यांसाठी उपयुक्त मार्गदर्शक. अर्ज करण्यापूर्वी नेहमी अधिकृत शासकीय पोर्टलवर अंतिम तारखा व नियम तपासा.',
    },
  },

  hi: {
    brandName: 'योजना साथी',
    brandTagline: 'महाराष्ट्र के विद्यार्थियों के लिए छात्रवृत्ति सहायक',
    nav: {
      chatAssistant: 'AI चैट सहायक',
      manualForm: 'मैन्युअल फ़ॉर्म',
      liveResults: 'फ़ॉर्म परिणाम',
      samplePreview: 'नमूना कार्ड',
      about: 'जानकारी',
      languageLabel: 'भाषा चुनें',
    },
    hero: {
      badge: 'महाराष्ट्र के विद्यार्थियों के लिए',
      title: 'अपने लिए सही सरकारी और शैक्षणिक छात्रवृत्ति आसानी से खोजें',
      subtitle:
        'हिंदी, मराठी या अंग्रेज़ी में चैट/वॉइस द्वारा बात करें या 7 फ़ील्ड वाला सरल फ़ॉर्म भरकर महाडीबीटी (MahaDBT) और राष्ट्रीय छात्रवृत्ति पोर्टल की योजनाएं खोजें।',
      primaryCta: 'AI चैट सहायक शुरू करें',
      formCta: 'मैन्युअल फ़ॉर्म का उपयोग करें',
      secondaryCta: 'नमूना छात्रवृत्ति कार्ड देखें',
      highlights: [
        {
          step: '१',
          title: 'चैट करें या फ़ॉर्म भरें',
          description: 'चैट में एक बार में एक सरल प्रश्न का उत्तर दें या सीधा फ़ॉर्म भरें।',
        },
        {
          step: '२',
          title: 'सत्यापित पात्रता मिलान',
          description: 'आधिकारिक महाडीबीटी (MahaDBT) और NSP नियमों से मिलान किया जाता है।',
        },
        {
          step: '३',
          title: 'आधिकारिक पोर्टल पर आवेदन करें',
          description: 'आवश्यक दस्तावेज़, सत्यापन बिंदु और सीधा आधिकारिक लिंक देखें।',
        },
      ],
    },
    chat: {
      badge: 'बहुभाषी AI छात्रवृत्ति सलाहकार',
      title: 'योजना साथी से बात करें',
      subtitle:
        'हिंदी, मराठी या अंग्रेज़ी में एक बार में एक सरल प्रश्न का उत्तर दें। यदि आप सीधे फ़ॉर्म भरना चाहते हैं, तो बिना डेटा खोए कभी भी मैन्युअल फ़ॉर्म पर स्विच करें।',
      newChatBtn: 'नई बातचीत शुरू करें',
      switchToFormBtn: 'मैन्युअल फ़ॉर्म पर जाएं',
      typingIndicator: 'योजना साथी आपकी जानकारी और आधिकारिक छात्रवृत्ति नियमों की जांच कर रही है…',
      inputPlaceholder: 'अपना उत्तर या प्रश्न यहाँ लिखें… (जैसे: महाराष्ट्र, इंजीनियरिंग द्वितीय वर्ष, OBC)',
      sendBtn: 'भेजें',
      micBtn: 'बोलें',
      micListeningBtn: 'रोकें',
      stopSpeakingBtn: 'आवाज़ बंद करें',
      listenMessageBtn: 'सुनें',
      autoSpeakLabel: 'उत्तर आवाज़ में सुनें',
      ttsUnavailableNote:
        'इस ब्राउज़र में हिंदी आवाज़ (TTS) उपलब्ध नहीं है — टेक्स्ट चैट पूरी तरह सक्रिय है।',
      sttUnavailableNote:
        'इस ब्राउज़र में वॉइस माइक समर्थित नहीं है — कृपया नीचे अपना संदेश टाइप करें।',
      listeningHint: 'अभी सुन रहे हैं — स्पष्ट बोलें, पाठ जांचें और "भेजें" दबाएं।',
      shortListSpokenFallback:
        'कृपया नीचे दिए गए छात्रवृत्ति कार्ड और आवश्यक दस्तावेज़ों की सूची देखें।',
      retryBtn: 'पुनः प्रयास करें',
      errorPrefix: 'चैट अनुरोध पूरा नहीं हो सका',
      profileTracker: {
        title: 'एकत्रित विद्यार्थी प्रोफ़ाइल',
        progressSuffix: '/ 7 पूर्ण',
        pendingValue: 'अभी दर्ज नहीं',
        needsClarification: 'स्पष्टीकरण आवश्यक',
        completeBadge: 'प्रोफ़ाइल पूर्ण',
        inProgressBadge: 'जानकारी एकत्रित हो रही है',
        openFormHint:
          'मैन्युअल फ़ॉर्म पर जाने पर यहाँ भरी गई सभी जानकारी स्वतः भरी हुई मिलेगी।',
      },
      matchedSectionTitle: 'सत्यापित छात्रवृत्ति परिणाम',
      matchedSectionSubtitle:
        'केवल महाडीबीटी (MahaDBT) और राष्ट्रीय छात्रवृत्ति पोर्टल के सत्यापित नियमों पर आधारित।',
      unconfirmedDeadlineBadge: 'अंतिम तिथि पुष्ट नहीं',
      checklistTitle: 'आवश्यक आधिकारिक दस्तावेज़ सूची',
      checklistUsedFor: 'इन योजनाओं के लिए आवश्यक',
    },
    form: {
      sectionTag: 'वैकल्पिक मैन्युअल फ़ॉर्म · विद्यार्थी विवरण',
      title: 'अपनी शैक्षणिक जानकारी मैन्युअल रूप से भरें',
      subtitle:
        'अपनी मार्कशीट और तहसीलदार आय प्रमाण पत्र के अनुसार सही विवरण भरें, या कभी भी AI चैट सहायक पर वापस जाएं।',
      switchToChatBtn: 'AI चैट सहायक पर जाएं',
      requiredNote: '* चिह्न वाले सभी फ़ील्ड भरना अनिवार्य है।',
      loadingTitle: 'Gemini AI के साथ छात्रवृत्ति पात्रता जांची जा रही है…',
      loadingSubtitle:
        'आपकी प्रोफ़ाइल का महाडीबीटी (MahaDBT) और राष्ट्रीय छात्रवृत्ति पोर्टल के नियमों से मिलान हो रहा है।',
      apiErrorTitle: 'छात्रवृत्ति परिणाम प्राप्त नहीं हो सके',
      voice: {
        badge: 'आवाज़ से फ़ॉर्म भरें',
        title: 'बोलकर विवरण भरें (वैकल्पिक)',
        subtitle:
          'बोलने की भाषा चुनें और सभी जानकारी एक साथ बोलने के लिए माइक दबाएं, या किसी एक फ़ील्ड के पास दिए गए छोटे माइक बटन का उपयोग करें।',
        speechLangLabel: 'बोलने की भाषा',
        targetFieldLabel: 'भरा जाने वाला फ़ील्ड',
        allFieldsOption: 'बोली गई सभी जानकारी (Smart Fill)',
        startBtn: 'बोलने के लिए टैप करें',
        stopBtn: 'सुनना बंद करें',
        micShort: 'बोलें',
        listeningShort: 'सुन रहे हैं…',
        speakFieldPrefix: 'इसके लिए बोलें',
        listeningStatus: 'अभी सुन रहे हैं — कृपया स्पष्ट बोलें',
        listeningTargetPrefix: 'फ़ील्ड',
        exampleHint:
          'उदाहरण: "महाराष्ट्र, ओबीसी श्रेणी, इंजीनियरिंग द्वितीय वर्ष, आय 1 लाख 20 हजार, अंक 78 प्रतिशत, सरकारी कॉलेज"',
        transcriptLabel: 'पहचाना गया पाठ (सबमिट करने से पहले संपादित कर सकते हैं)',
        transcriptPlaceholder: 'आपके बोले गए शब्द यहाँ दिखाई देंगे…',
        transcriptEditHint:
          'आप ऊपर दिए गए पाठ को संपादित करके "संपादित पाठ लागू करें" दबा सकते हैं, या नीचे किसी भी फ़ील्ड में सीधे बदलाव कर सकते हैं।',
        applyTranscriptBtn: 'संपादित पाठ लागू करें',
        clearTranscriptBtn: 'पाठ साफ़ करें',
        filledFieldsLabel: 'आवाज़ से भरे गए फ़ील्ड',
        unmatchedHint:
          'इस वाक्य से कोई मान्य विकल्प मेल नहीं खाया। कृपया ऊपर पाठ संपादित करके पुनः लागू करें या नीचे फ़ील्ड स्वयं चुनें।',
        errors: {
          unsupported:
            'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया वॉइस इनपुट के लिए Google Chrome या Microsoft Edge का उपयोग करें, अथवा नीचे फ़ॉर्म मैन्युअल रूप से भरें।',
          unsupportedShort: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है',
          permissionDenied:
            'माइक्रोफ़ोन की अनुमति अस्वीकार कर दी गई है। कृपया ब्राउज़र के एड्रेस बार से माइक्रोफ़ोन की अनुमति दें या विवरण टाइप करके भरें।',
          languageNotSupported:
            'इस ब्राउज़र में चुनी गई भाषा के लिए वॉइस पहचान समर्थित नहीं है। आप भाषा बदल सकते हैं या टाइप कर सकते हैं।',
          noSpeech:
            'कोई आवाज़ नहीं सुनाई दी। कृपया माइक बटन फिर से दबाएं और स्पष्ट रूप से बोलें।',
          audioCapture:
            'इस डिवाइस पर कोई कार्यशील माइक्रोफ़ोन नहीं मिला। कृपया माइक जांचें या विवरण टाइप करके भरें।',
          network:
            'आवाज़ पहचानने में नेटवर्क समस्या आई। कृपया इंटरनेट कनेक्शन जांचें या फ़ॉर्म मैन्युअल रूप से भरें।',
          recognitionError:
            'आवाज़ स्पष्ट रूप से पहचानी नहीं जा सकी। कृपया पुनः प्रयास करें या विवरण मैन्युअल रूप से दर्ज करें।',
        },
      },
      fields: {
        state: {
          label: 'राज्य',
          hint: 'वह राज्य चुनें जहाँ का आपका निवास (Domicile) प्रमाण पत्र है।',
          placeholder: 'अपना राज्य चुनें',
        },
        course: {
          label: 'कोर्स / संकाय',
          hint: '10वीं या 12वीं के बाद का अपना वर्तमान कोर्स चुनें।',
          placeholder: 'अपना कोर्स चुनें',
        },
        yearOfStudy: {
          label: 'अध्ययन का वर्तमान वर्ष',
          hint: 'आप अभी अपने कोर्स के किस वर्ष में पढ़ रहे हैं?',
          placeholder: 'अध्ययन वर्ष चुनें',
        },
        category: {
          label: 'श्रेणी (Category)',
          hint: 'जाति प्रमाण पत्र या EWS प्रमाण पत्र के अनुसार अपनी श्रेणी चुनें।',
          placeholder: 'अपनी श्रेणी चुनें',
        },
        annualIncome: {
          label: 'वार्षिक पारिवारिक आय (₹ प्रति वर्ष)',
          hint: 'तहसीलदार आय प्रमाण पत्र पर लिखी कुल वार्षिक पारिवारिक आय दर्ज करें।',
          placeholder: 'उदा. 120000',
          quickLabel: 'त्वरित चयन:',
        },
        previousMarks: {
          label: 'पिछली परीक्षा के अंक / प्रतिशत (%)',
          hint: 'अपनी पिछली उत्तीर्ण परीक्षा का प्रतिशत दर्ज करें (0 से 100 के बीच)।',
          placeholder: 'उदा. 74.5',
        },
        collegeType: {
          label: 'कॉलेज / संस्थान का प्रकार',
          hint: 'चुनें कि आपका कॉलेज सरकारी है या निजी (प्राइवेट)।',
        },
      },
      incomePresets: [
        { label: '₹75,000', value: '75000' },
        { label: '₹1,50,000', value: '150000' },
        { label: '₹2,50,000', value: '250000' },
        { label: '₹6,00,000', value: '600000' },
      ],
      options: {
        states: [
          { value: 'Maharashtra', label: 'महाराष्ट्र (Maharashtra)' },
          {
            value: 'Other State (Studying in Maharashtra)',
            label: 'अन्य राज्य (महाराष्ट्र में अध्ययनरत)',
          },
          { value: 'Other State', label: 'अन्य राज्य' },
        ],
        courses: [
          { value: 'Class 11 / Class 12 (Junior College)', label: 'कक्षा 11 / 12 (जूनियर कॉलेज)' },
          { value: 'ITI / Vocational Course', label: 'आईटीआई (ITI) / व्यावसायिक कोर्स' },
          { value: 'Polytechnic Diploma', label: 'पॉलिटेक्निक डिप्लोमा' },
          { value: 'Undergraduate (BA / BCom / BSc / BCA)', label: 'स्नातक (BA / BCom / BSc / BCA)' },
          { value: 'Engineering / B.E. / B.Tech', label: 'इंजीनियरिंग (B.E. / B.Tech)' },
          { value: 'Medical / Nursing / Pharmacy', label: 'मेडिकल / नर्सिंग / फार्मेसी' },
          { value: 'Agriculture / Dairy / Allied Sciences', label: 'कृषि / डेयरी / संबद्ध विज्ञान' },
          { value: 'Law / B.Ed / D.Ed', label: 'लॉ (Law) / B.Ed / D.Ed' },
          {
            value: 'Postgraduate (MA / MSc / MCom / MBA / MCA)',
            label: 'स्नातकोत्तर (MA / MSc / MCom / MBA / MCA)',
          },
        ],
        years: [
          { value: '1st Year', label: 'प्रथम वर्ष (1st Year)' },
          { value: '2nd Year', label: 'द्वितीय वर्ष (2nd Year)' },
          { value: '3rd Year', label: 'तृतीय वर्ष (3rd Year)' },
          { value: '4th Year', label: 'चतुर्थ वर्ष (4th Year)' },
          { value: '5th Year / Final Year', label: 'पंचम / अंतिम वर्ष' },
        ],
        categories: [
          { value: 'General / Open', label: 'सामान्य वर्ग (General / Open)' },
          { value: 'OBC', label: 'अन्य पिछड़ा वर्ग (OBC)' },
          { value: 'SC', label: 'अनुसूचित जाति (SC)' },
          { value: 'ST', label: 'अनुसूचित जनजाति (ST)' },
          { value: 'VJNT / NT', label: 'विमुक्त जाति व घुमंतू जनजाति (VJNT / NT)' },
          { value: 'SBC', label: 'विशेष पिछड़ा वर्ग (SBC)' },
          { value: 'SEBC', label: 'सामाजिक व शैक्षणिक रूप से पिछड़ा वर्ग (SEBC)' },
          { value: 'EWS', label: 'आर्थिक रूप से कमजोर वर्ग (EWS)' },
          { value: 'Minority', label: 'अल्पसंख्यक वर्ग (Minority)' },
        ],
        collegeTypes: [
          {
            value: 'Government',
            label: 'सरकारी / सहायता प्राप्त कॉलेज',
            desc: 'राज्य या केंद्र सरकार द्वारा संचालित / अनुदानित',
          },
          {
            value: 'Private',
            label: 'निजी (प्राइवेट) कॉलेज',
            desc: 'निजी गैर-अनुदानित संस्थान',
          },
        ],
      },
      validation: {
        stateRequired: 'कृपया अपना राज्य चुनें।',
        courseRequired: 'कृपया अपना कोर्स चुनें।',
        yearRequired: 'कृपया अध्ययन का वर्तमान वर्ष चुनें।',
        categoryRequired: 'कृपया अपनी श्रेणी चुनें।',
        incomeRequired: 'कृपया वार्षिक पारिवारिक आय दर्ज करें।',
        incomeInvalid: 'कृपया सही आय राशि दर्ज करें (0 या उससे अधिक)।',
        marksRequired: 'कृपया पिछली परीक्षा का प्रतिशत दर्ज करें।',
        marksInvalid: 'प्रतिशत 0 से 100 के बीच होना चाहिए।',
        collegeTypeRequired: 'कृपया कॉलेज का प्रकार चुनें।',
        summaryAlert: 'कृपया आगे बढ़ने से पहले नीचे हाइलाइट किए गए फ़ील्ड जांचें।',
      },
      actions: {
        submit: 'उपयुक्त छात्रवृत्ति खोजें',
        submitting: 'छात्रवृत्ति खोजी जा रही है…',
        reset: 'फ़ॉर्म साफ़ करें',
        backToHome: 'AI चैट सहायक पर वापस जाएं',
      },
    },
    results: {
      sectionTag: 'चरण 2 / 2 · लाइव AI छात्रवृत्ति परिणाम',
      sampleSectionTag: 'UI पूर्वावलोकन · केवल नमूना डेटा',
      titleLiveResults: 'आपकी प्रोफ़ाइल से मेल खाने वाली छात्रवृत्तियां',
      titleSampleOnly: 'नमूना छात्रवृत्ति कार्ड (UI पूर्वावलोकन)',
      sampleBannerTitle: 'नमूना डेटा पूर्वावलोकन (लाइव परिणाम नहीं)',
      sampleBannerBody:
        'ये कार्ड केवल लेआउट दिखाने के लिए नमूना डेटा हैं। अपनी प्रोफ़ाइल के लिए AI चैट सहायक या मैन्युअल फ़ॉर्म का उपयोग करें।',
      sampleBadge: 'नमूना डेटा (Sample)',
      liveAiBadge: 'लाइव Gemini AI मार्गदर्शन',
      poweredByLabel: 'मॉडल',
      explanationHeading: 'आपकी पात्रता का सरल सारांश',
      followUpHeading: 'आवेदन से पहले इन बातों की पुष्टि करें',
      languageChangedPrompt:
        'आपने हिंदी भाषा चुनी है। क्या आप इन परिणामों को हिंदी में पुनः प्राप्त करना चाहते हैं?',
      refreshLanguageBtn: 'हिंदी में परिणाम अपडेट करें',
      profileSummaryTitle: 'आपके द्वारा भरी गई जानकारी',
      editDetailsBtn: 'विवरण संपादित करें',
      fillFormBtn: 'मैन्युअल फ़ॉर्म खोलें',
      statusLabels: {
        likelyEligible: 'पात्र होने की प्रबल संभावना (Likely eligible)',
        possiblyEligible: 'संभावित पात्र – अधिक जानकारी आवश्यक',
        notEligible: 'पात्र नहीं (Not eligible)',
      },
      cardLabels: {
        eligibility: 'पात्रता मानदंड',
        benefits: 'छात्रवृत्ति लाभ',
        documents: 'आवश्यक दस्तावेज़',
        missingInfo: 'पुष्टि करने योग्य अतिरिक्त जानकारी',
        deadline: 'आवेदन की अंतिम तिथि',
        whyMatch: 'यह छात्रवृत्ति आपके लिए क्यों उपयुक्त है',
        applyLink: 'आधिकारिक पोर्टल देखें',
        source: 'आधिकारिक स्रोत',
        verifiedOn: 'सत्यापन तिथि',
      },
    },
    footer: {
      note: 'योजना साथी · महाराष्ट्र के विद्यार्थियों के लिए निर्मित। आवेदन करने से पहले हमेशा आधिकारिक सरकारी पोर्टल पर अंतिम तिथियों और नियमों की पुष्टि करें।',
    },
  },
}
