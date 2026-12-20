const DEVANAGARI_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
}

const NUMBER_WORDS = {
  one: 1,
  एक: 1,
  two: 2,
  दोन: 2,
  दो: 2,
  three: 3,
  तीन: 3,
  four: 4,
  चार: 4,
  five: 5,
  पाच: 5,
  पांच: 5,
  six: 6,
  सहा: 6,
  छह: 6,
  seven: 7,
  सात: 7,
  eight: 8,
  आठ: 8,
  nine: 9,
  नऊ: 9,
  नौ: 9,
  ten: 10,
  दहा: 10,
  दस: 10,
  fifteen: 15,
  पंधरा: 15,
  पंद्रह: 15,
  twenty: 20,
  वीस: 20,
  बीस: 20,
  twentyfive: 25,
  पंचवीस: 25,
  पच्चीस: 25,
  thirty: 30,
  तीस: 30,
  forty: 40,
  चाळीस: 40,
  चालीस: 40,
  fifty: 50,
  पन्नास: 50,
  पचास: 50,
  sixty: 60,
  साठ: 60,
  seventy: 70,
  सत्तर: 70,
  seventyfive: 75,
  पंचाहत्तर: 75,
  पचहत्तर: 75,
  eighty: 80,
  ऐंशी: 80,
  अस्सी: 80,
  ninety: 90,
  नव्वद: 90,
  नब्बे: 90,
}

export function normalizeSpeechText(raw) {
  if (!raw) return ''
  let normalized = String(raw)
  for (const [devDigit, asciiDigit] of Object.entries(DEVANAGARI_DIGITS)) {
    normalized = normalized.replaceAll(devDigit, asciiDigit)
  }
  return normalized.trim()
}

function parseState(text) {
  const lower = text.toLowerCase()
  if (
    lower.includes('studying in maharashtra') ||
    lower.includes('महाराष्ट्रात शिक्षण') ||
    lower.includes('महाराष्ट्र में अध्ययन')
  ) {
    return 'Other State (Studying in Maharashtra)'
  }
  if (
    lower.includes('other state') ||
    lower.includes('outside maharashtra') ||
    lower.includes('इतर राज्य') ||
    lower.includes('अन्य राज्य') ||
    lower.includes('दूसरा राज्य') ||
    /\b(karnataka|gujarat|madhya pradesh|uttar pradesh|goa|telangana|rajasthan|bihar|delhi)\b/i.test(
      lower
    ) ||
    /(कर्नाटक|गुजरात|मध्य प्रदेश|उत्तर प्रदेश|गोवा|तेलंगणा|राजस्थान|बिहार|दिल्ली)/.test(text)
  ) {
    return 'Other State'
  }
  if (lower.includes('maharashtra') || text.includes('महाराष्ट्र')) {
    return 'Maharashtra'
  }
  return null
}

function parseCategory(text) {
  const lower = text.toLowerCase()

  if (
    /\bvjnt\b/i.test(lower) ||
    /\bnt\b/i.test(lower) ||
    lower.includes('vimukta') ||
    lower.includes('nomadic') ||
    text.includes('विमुक्त') ||
    text.includes('भटक्या') ||
    text.includes('घुमंतू') ||
    text.includes('व्हीजेएनटी') ||
    text.includes('एनटी')
  ) {
    return 'VJNT / NT'
  }
  if (
    /\bsebc\b/i.test(lower) ||
    lower.includes('socially and educationally') ||
    text.includes('एसईबीसी') ||
    text.includes('सामाजिक व शैक्षणिक') ||
    text.includes('सामाजिक और शैक्षणिक')
  ) {
    return 'SEBC'
  }
  if (
    /\bsbc\b/i.test(lower) ||
    lower.includes('special backward') ||
    text.includes('एसबीसी') ||
    text.includes('विशेष मागास') ||
    text.includes('विशेष पिछड़ा')
  ) {
    return 'SBC'
  }
  if (
    /\bobc\b/i.test(lower) ||
    lower.includes('other backward') ||
    text.includes('ओबीसी') ||
    text.includes('इतर मागास') ||
    text.includes('अन्य पिछड़ा')
  ) {
    return 'OBC'
  }
  if (
    /\bsc\b/i.test(lower) ||
    lower.includes('scheduled caste') ||
    text.includes('अनुसूचित जाती') ||
    text.includes('अनुसूचित जाति') ||
    text.includes('एससी') ||
    text.includes('नवबौद्ध')
  ) {
    return 'SC'
  }
  if (
    /\bst\b/i.test(lower) ||
    lower.includes('scheduled tribe') ||
    text.includes('अनुसूचित जमाती') ||
    text.includes('अनुसूचित जनजाति') ||
    text.includes('एसटी') ||
    text.includes('आदिवासी')
  ) {
    return 'ST'
  }
  if (
    /\bews\b/i.test(lower) ||
    lower.includes('economically weaker') ||
    text.includes('ईडब्ल्यूएस') ||
    text.includes('आर्थिकदृष्ट्या दुर्बल') ||
    text.includes('आर्थिक रूप से कमजोर')
  ) {
    return 'EWS'
  }
  if (
    lower.includes('minority') ||
    /\b(muslim|christian|sikh|jain|buddhist|parsi)\b/i.test(lower) ||
    /(अल्पसंख्याक|अल्पसंख्यक|मुस्लिम|ख्रिश्चन|ईसाई|शीख|सिख|जैन|बौद्ध|पारशी|पारसी)/.test(text)
  ) {
    return 'Minority'
  }
  if (
    /\b(general|open)\b/i.test(lower) ||
    /(खुला प्रवर्ग|खुला|ओपन|सामान्य वर्ग|सामान्य|जनरल)/.test(text)
  ) {
    return 'General / Open'
  }
  return null
}

function parseCourse(text) {
  const lower = text.toLowerCase()

  if (
    /\b(engineering|b\.?tech|b\.?e\.?)\b/i.test(lower) ||
    /(इंजिनिअरिंग|इंजीनियरिंग|अभियांत्रिकी|बीटेक|बी\.टेक)/.test(text)
  ) {
    return 'Engineering / B.E. / B.Tech'
  }
  if (
    /\b(medical|mbbs|bds|bams|bhms|nursing|pharmacy|b\.?pharm|d\.?pharm)\b/i.test(lower) ||
    /(वैद्यकीय|मेडिकल|एमबीबीएस|नर्सिंग|फार्मसी|फार्मेसी)/.test(text)
  ) {
    return 'Medical / Nursing / Pharmacy'
  }
  if (
    /\b(polytechnic|diploma)\b/i.test(lower) ||
    /(पॉलिटेक्निक|डिप्लोमा|पदविका)/.test(text)
  ) {
    return 'Polytechnic Diploma'
  }
  if (
    /\b(iti|vocational)\b/i.test(lower) ||
    /(आयटीआय|आईटीआई|व्यावसायिक)/.test(text)
  ) {
    return 'ITI / Vocational Course'
  }
  if (
    /\b(agriculture|agri|dairy|horticulture|veterinary)\b/i.test(lower) ||
    /(कृषी|कृषि|दुग्ध|शेतकी|पशुसंवर्धन)/.test(text)
  ) {
    return 'Agriculture / Dairy / Allied Sciences'
  }
  if (
    /\b(law|llb|b\.?ed|d\.?ed)\b/i.test(lower) ||
    /(विधी|लॉ|एलएलबी|बीएड|डीएड|बी\.एड|डी\.एड)/.test(text)
  ) {
    return 'Law / B.Ed / D.Ed'
  }
  if (
    /\b(postgraduate|post graduate|m\.?a\.?|m\.?sc|m\.?com|mba|mca|m\.?tech)\b/i.test(
      lower
    ) ||
    /(पदव्युत्तर|स्नातकोत्तर|एमए|एमएससी|एमकॉम|एमबीए|एमसीए)/.test(text)
  ) {
    return 'Postgraduate (MA / MSc / MCom / MBA / MCA)'
  }
  if (
    /\b(11th|12th|class 11|class 12|junior college|hsc|fyjc|syjc)\b/i.test(lower) ||
    /(11\s*वी|12\s*वी|11वीं|12वीं|अकरावी|बारावी|ग्यारहवीं|बारहवीं|ज्युनिअर|जूनियर)/.test(text)
  ) {
    return 'Class 11 / Class 12 (Junior College)'
  }
  if (
    /\b(undergraduate|graduation|degree|b\.?a\.?|b\.?com|b\.?sc|bca|bba)\b/i.test(lower) ||
    /(पदवी|स्नातक|बीए|बीकॉम|बीएससी|बीसीए|ग्रॅज्युएशन|ग्रेजुएशन)/.test(text)
  ) {
    return 'Undergraduate (BA / BCom / BSc / BCA)'
  }
  return null
}

function parseYearOfStudy(text) {
  const lower = text.toLowerCase()

  if (
    /\b(5th|fifth|final)\s*(year|yr)?\b/i.test(lower) ||
    /(पाचवे|पाचव्या|शेवटचे|शेवटच्या|पंचम|पांचवे|अंतिम\s*वर्ष)/.test(text)
  ) {
    return '5th Year / Final Year'
  }
  if (
    /\b(4th|fourth)\s*(year|yr)?\b/i.test(lower) ||
    /(चौथे|चौथ्या|चतुर्थ)/.test(text)
  ) {
    return '4th Year'
  }
  if (
    /\b(3rd|third|ty)\s*(year|yr)?\b/i.test(lower) ||
    /(तिसरे|तिसऱ्या|तृतीय|तीसरे)/.test(text)
  ) {
    return '3rd Year'
  }
  if (
    /\b(2nd|second|sy)\s*(year|yr)?\b/i.test(lower) ||
    /(दुसरे|दुसऱ्या|द्वितीय|दूसरे)/.test(text)
  ) {
    return '2nd Year'
  }
  if (
    /\b(1st|first|fy)\s*(year|yr)?\b/i.test(lower) ||
    /(पहिले|पहिल्या|प्रथम|पहले)/.test(text)
  ) {
    return '1st Year'
  }
  return null
}

function parseCollegeType(text) {
  const lower = text.toLowerCase()

  if (
    /\b(private|unaided|self[- ]?financed)\b/i.test(lower) ||
    /(खाजगी|खासगी|विनाअनुदानित|निजी|प्राइवेट)/.test(text)
  ) {
    return 'Private'
  }
  if (
    /\b(government|govt|aided)\b/i.test(lower) ||
    /(सरकारी|शासकीय|अनुदानित|सहायता\s*प्राप्त)/.test(text)
  ) {
    return 'Government'
  }
  return null
}

function resolveWordOrNumber(token) {
  if (!token) return null
  const cleaned = token.replace(/,/g, '').trim().toLowerCase()
  const numeric = Number(cleaned)
  if (!Number.isNaN(numeric) && cleaned !== '') {
    return numeric
  }
  return NUMBER_WORDS[cleaned] ?? null
}

function parseAnnualIncome(text, { strictContext = false } = {}) {
  const cleaned = text.replace(/,/g, '')
  const lower = cleaned.toLowerCase()

  // Fractional lakh phrases ("दीड लाख", "डेढ़ लाख", "अडीच लाख", "ढाई लाख")
  if (/(दीड|डेढ़)\s*(लाख|lakh|lac)/i.test(cleaned)) {
    return '150000'
  }
  if (/(अडीच|ढाई)\s*(लाख|lakh|lac)/i.test(cleaned)) {
    return '250000'
  }

  // "<X> lakh [<Y> thousand]"
  const lakhMatch = cleaned.match(
    /(\d+(?:\.\d+)?|[\p{L}\p{M}]+)\s*(?:lakh|lakhs|lac|lacs|लाख)(?:\s*(\d+(?:\.\d+)?|[\p{L}\p{M}]+)\s*(?:thousand|hazar|hazaar|हजार))?/iu
  )
  if (lakhMatch) {
    const lakhs = resolveWordOrNumber(lakhMatch[1])
    const thousands = lakhMatch[2] ? resolveWordOrNumber(lakhMatch[2]) : 0
    if (lakhs !== null) {
      return String(Math.round(lakhs * 100000 + (thousands || 0) * 1000))
    }
  }

  // "<X> thousand / hazar / हजार"
  const thousandMatch = cleaned.match(
    /(\d+(?:\.\d+)?|[\p{L}\p{M}]+)\s*(?:thousand|hazar|hazaar|हजार)/iu
  )
  if (thousandMatch) {
    const thousands = resolveWordOrNumber(thousandMatch[1])
    if (thousands !== null) {
      return String(Math.round(thousands * 1000))
    }
  }

  // Contextual income phrase (e.g., "income 120000", "उत्पन्न 90000", "आय 150000")
  const contextualMatch = cleaned.match(
    /(?:income|rupees|rs\.?|inr|₹|उत्पन्न|आय|रुपये|रुपए)\s*(?:is|आहे|है|:)?\s*(\d{4,8})/i
  )
  if (contextualMatch) {
    return contextualMatch[1]
  }

  const reverseContextMatch = cleaned.match(
    /(\d{4,8})\s*(?:rupees|rs\.?|inr|income|उत्पन्न|आय|रुपये|रुपए)/i
  )
  if (reverseContextMatch) {
    return reverseContextMatch[1]
  }

  if (!strictContext) {
    // Direct numeric entry when targeting the Annual Income field specifically
    const bareNumMatch = lower.match(/\b(\d{4,8})\b/)
    if (bareNumMatch) {
      return bareNumMatch[1]
    }
    const zeroMatch = lower.match(/^\s*(\d{1,8})\s*$/)
    if (zeroMatch) {
      return zeroMatch[1]
    }
  } else {
    // In multi-field speech, any standalone >= 4 digit number (>= 10000) is unambiguously income
    const largeNumMatch = lower.match(/\b(\d{5,8})\b/)
    if (largeNumMatch) {
      return largeNumMatch[1]
    }
  }

  return null
}

function parseMarks(text, { strictContext = false } = {}) {
  const cleaned = text.replace(/,/g, '')

  // Contextual percentage match ("78.5%", "78 percent", "78 टक्के", "78 प्रतिशत", "marks 82")
  const pctAfter = cleaned.match(
    /(\d{1,3}(?:\.\d{1,2})?)\s*(?:%|percent|percentage|टक्के|प्रतिशत|फीसदी)/i
  )
  if (pctAfter) {
    const num = Number(pctAfter[1])
    if (num >= 0 && num <= 100) return String(num)
  }

  const marksBefore = cleaned.match(
    /(?:marks|percentage|score|गुण|मार्क्स|अंक|टक्केवारी|प्रतिशत)\s*(?:is|आहे|आहेत|है|हैं|:)?\s*(\d{1,3}(?:\.\d{1,2})?)/i
  )
  if (marksBefore) {
    const num = Number(marksBefore[1])
    if (num >= 0 && num <= 100) return String(num)
  }

  if (!strictContext) {
    const bare = cleaned.match(/\b(\d{1,3}(?:\.\d{1,2})?)\b/)
    if (bare) {
      const num = Number(bare[1])
      if (num >= 0 && num <= 100) return String(num)
    }
    const wordVal = resolveWordOrNumber(cleaned)
    if (wordVal !== null && wordVal >= 0 && wordVal <= 100) {
      return String(wordVal)
    }
  }

  return null
}

/**
 * Parse speech transcript for either ONE targeted field (`targetField !== 'all'`)
 * so unrelated fields can never be overwritten, OR extract only explicitly mentioned
 * fields when `targetField === 'all'`.
 */
export function extractFormUpdatesFromSpeech(rawTranscript, targetField = 'all') {
  const normalized = normalizeSpeechText(rawTranscript)
  if (!normalized) {
    return {}
  }

  if (targetField !== 'all') {
    const single = {}
    switch (targetField) {
      case 'state': {
        const v = parseState(normalized)
        if (v) single.state = v
        break
      }
      case 'category': {
        const v = parseCategory(normalized)
        if (v) single.category = v
        break
      }
      case 'course': {
        const v = parseCourse(normalized)
        if (v) single.course = v
        break
      }
      case 'yearOfStudy': {
        const v = parseYearOfStudy(normalized)
        if (v) single.yearOfStudy = v
        break
      }
      case 'annualIncome': {
        const v = parseAnnualIncome(normalized, { strictContext: false })
        if (v !== null) single.annualIncome = v
        break
      }
      case 'previousMarks': {
        const v = parseMarks(normalized, { strictContext: false })
        if (v !== null) single.previousMarks = v
        break
      }
      case 'collegeType': {
        const v = parseCollegeType(normalized)
        if (v) single.collegeType = v
        break
      }
      default:
        break
    }
    return single
  }

  // Summary mode ('all'): only populate fields explicitly detected in the spoken text
  const updates = {}
  const state = parseState(normalized)
  if (state) updates.state = state

  const category = parseCategory(normalized)
  if (category) updates.category = category

  const course = parseCourse(normalized)
  if (course) updates.course = course

  const yearOfStudy = parseYearOfStudy(normalized)
  if (yearOfStudy) updates.yearOfStudy = yearOfStudy

  const annualIncome = parseAnnualIncome(normalized, { strictContext: true })
  if (annualIncome !== null) updates.annualIncome = annualIncome

  const previousMarks = parseMarks(normalized, { strictContext: true })
  if (previousMarks !== null) updates.previousMarks = previousMarks

  const collegeType = parseCollegeType(normalized)
  if (collegeType) updates.collegeType = collegeType

  return updates
}
