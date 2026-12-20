/**
 * Clearly labelled SAMPLE PREVIEW DATA for frontend UI verification only.
 * These entries reference real Maharashtra MahaDBT portals/schemes for realistic formatting,
 * and every item carries `isSample: true` so it is never mistaken for live AI output.
 */
export const SAMPLE_SCHOLARSHIPS = {
  en: [
    {
      id: 'sample-ebc-shahu-maharaj',
      isSample: true,
      name: 'Rajarshi Chhatrapati Shahu Maharaj Shikshan Shulkh Shishyavrutti Yojana (EBC)',
      department: 'Directorate of Technical / Higher Education, Govt. of Maharashtra',
      eligibility:
        'Domicile of Maharashtra; admitted through CAP round in Government, Govt-Aided, or approved Private unaided professional/non-professional courses; annual family income up to ₹8,00,000.',
      benefits:
        'Up to 50% to 100% reimbursement of Tuition Fee and Examination Fee (as per course and category norms on MahaDBT).',
      documents: [
        'Maharashtra Domicile Certificate',
        'Tehsildar Annual Family Income Certificate',
        'Previous Year Marksheet (SSC / HSC / Last Exam)',
        'CAP Allotment Letter & Bonafide / Fee Receipt',
        'Aadhaar-linked Bank Passbook',
      ],
      deadline: 'Check active academic year cycle on MahaDBT (typically 31 March)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'Sample preview: Shown as an example for Maharashtra students from families with annual income within ₹8,00,000 pursuing post-matric or degree courses.',
    },
    {
      id: 'sample-post-matric-goi',
      isSample: true,
      name: 'Government of India Post-Matric Scholarship (MahaDBT)',
      department: 'Social Justice & Special Assistance / OBC, SEBC, VJNT & SBC Welfare Dept., Maharashtra',
      eligibility:
        'Maharashtra domicile student belonging to eligible reserved categories (SC / ST / OBC / VJNT / SBC) studying in Class 11 up to Postgraduation with annual family income within prescribed department limits.',
      benefits:
        'Tuition & compulsory fee reimbursement plus monthly maintenance allowance directly transferred via Aadhaar DBT.',
      documents: [
        'Caste Certificate (and Caste Validity for professional courses)',
        'Tehsildar Income Certificate',
        'Maharashtra Domicile Certificate',
        'Previous Exam Marksheet & College Bonafide Certificate',
        'Non-Creamy Layer Certificate (where applicable)',
      ],
      deadline: 'Check active academic year cycle on MahaDBT (typically 31 March)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'Sample preview: Illustrates how category-based Post-Matric fee + maintenance support appears once Gemini AI evaluates your profile.',
    },
    {
      id: 'sample-panjabrao-deshmukh-hostel',
      isSample: true,
      name: 'Dr. Panjabrao Deshmukh Vasatigruh Nirvah Bhatta Yojana',
      department: 'Directorate of Higher / Technical Education, Govt. of Maharashtra',
      eligibility:
        'Maharashtra domicile students admitted to Government, Govt-Aided, or recognized Private professional courses living away from home / in hostels; special full benefit for children of registered marginal farmers (Alpabhudharak) or registered labourers, or income up to ₹8,00,000.',
      benefits:
        'Annual hostel / living maintenance allowance (up to ₹20,000–₹30,000 per year depending on city tier and eligibility category).',
      documents: [
        'Maharashtra Domicile Certificate',
        'Tehsildar Income Certificate or Alpabhudharak / Registered Labour Certificate',
        'Hostel Certificate or Registered Rent Agreement',
        'CAP Admission Receipt & Previous Marksheet',
      ],
      deadline: 'Check active academic year cycle on MahaDBT (typically 31 March)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'Sample preview: Illustrates living/hostel allowance cards for rural Maharashtra students studying away from their home village or taluka.',
    },
  ],

  mr: [
    {
      id: 'sample-ebc-shahu-maharaj',
      isSample: true,
      name: 'राजर्षी छत्रपती शाहू महाराज शिक्षण शुल्क शिष्यवृत्ती योजना (EBC)',
      department: 'उच्च व तंत्रशिक्षण संचालनालय, महाराष्ट्र शासन',
      eligibility:
        'महाराष्ट्राचा अधिवास (Domicile) असलेले विद्यार्थी; शासकीय, अनुदानित किंवा मान्यताप्राप्त खाजगी महाविद्यालयात प्रवेश; कुटुंबाचे वार्षिक उत्पन्न ₹८,००,००० पर्यंत.',
      benefits:
        'शिक्षण शुल्क (Tuition Fee) आणि परीक्षा शुल्कात नियमानुसार ५०% ते १००% पर्यंत प्रतिपूर्ती.',
      documents: [
        'महाराष्ट्र अधिवास प्रमाणपत्र (Domicile Certificate)',
        'तहसीलदार यांचा वार्षिक उत्पन्नाचा दाखला',
        'मागील परीक्षेची गुणपत्रिका (१० वी / १२ वी / मागील वर्ष)',
        'प्रवेश पावती / CAP अलॉटमेंट लेटर व बोनाफाईड प्रमाणपत्र',
        'आधार लिंक असलेले बँक पासबुक',
      ],
      deadline: 'महाडीबीटी पोर्टलवरील चालू शैक्षणिक वर्षाची मुदत तपासा (साधारण ३१ मार्च)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'नमुना पूर्वावलोकन: ₹८,००,००० च्या आतील कौटुंबिक उत्पन्न असलेल्या महाराष्ट्रातील महाविद्यालयीन विद्यार्थ्यांसाठी कार्ड कसे दिसेल याचे उदाहरण.',
    },
    {
      id: 'sample-post-matric-goi',
      isSample: true,
      name: 'भारत सरकार मॅट्रिकोत्तर शिष्यवृत्ती योजना (Post-Matric Scholarship - MahaDBT)',
      department: 'सामाजिक न्याय व विशेष सहाय्य / इतर मागास बहुजन कल्याण विभाग, महाराष्ट्र',
      eligibility:
        '११ वी ते पदव्युत्तर शिक्षण घेणारे पात्र राखीव प्रवर्गातील (SC / ST / OBC / VJNT / SBC) महाराष्ट्राचे रहिवासी विद्यार्थी; विभागाच्या विहित उत्पन्न मर्यादेत कौटुंबिक उत्पन्न.',
      benefits:
        'शिक्षण व परीक्षा शुल्काची परतफेड तसेच मासिक निर्वाह भत्ता थेट आधार संलग्न बँक खात्यात (DBT).',
      documents: [
        'जातीचा दाखला (व्यावसायिक अभ्यासक्रमांसाठी जात वैधता प्रमाणपत्र)',
        'तहसीलदार उत्पन्नाचा दाखला',
        'महाराष्ट्र अधिवास प्रमाणपत्र',
        'मागील वर्षाची गुणपत्रिका व महाविद्यालय बोनाफाईड',
        'नॉन-क्रिमी लेयर प्रमाणपत्र (लागू असल्यास)',
      ],
      deadline: 'महाडीबीटी पोर्टलवरील चालू शैक्षणिक वर्षाची मुदत तपासा (साधारण ३१ मार्च)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'नमुना पूर्वावलोकन: प्रवर्गनिहाय मॅट्रिकोत्तर शिष्यवृत्ती व निर्वाह भत्त्याची माहिती AI द्वारे कशी दर्शवली जाईल याचे उदाहरण.',
    },
    {
      id: 'sample-panjabrao-deshmukh-hostel',
      isSample: true,
      name: 'डॉ. पंजाबराव देशमुख वसतिगृह निर्वाह भत्ता योजना',
      department: 'उच्च व तंत्रशिक्षण संचालनालय, महाराष्ट्र शासन',
      eligibility:
        'गावाबाहेर राहून शिक्षण घेणारे महाराष्ट्रातील पात्र व्यावसायिक अभ्यासक्रमाचे विद्यार्थी; अल्पभूधारक शेतकरी / नोंदणीकृत कामगारांची मुले किंवा वार्षिक उत्पन्न ₹८,००,००० पर्यंत.',
      benefits:
        'वसतिगृह व राहणीमान खर्चासाठी वार्षिक निर्वाह भत्ता (शहर व पात्रतेनुसार प्रति वर्ष ₹२०,००० ते ₹३०,००० पर्यंत).',
      documents: [
        'महाराष्ट्र अधिवास प्रमाणपत्र',
        'उत्पन्नाचा दाखला किंवा अल्पभूधारक शेतकरी / नोंदणीकृत कामगार प्रमाणपत्र',
        'वसतिगृह प्रमाणपत्र किंवा नोंदणीकृत भाडेकरार',
        'प्रवेशाची पावती व मागील गुणपत्रिका',
      ],
      deadline: 'महाडीबीटी पोर्टलवरील चालू शैक्षणिक वर्षाची मुदत तपासा (साधारण ३१ मार्च)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'नमुना पूर्वावलोकन: ग्रामीण भागातून शहरात येऊन राहणाऱ्या विद्यार्थ्यांसाठी वसतिगृह भत्ता कार्डाचे उदाहरण.',
    },
  ],

  hi: [
    {
      id: 'sample-ebc-shahu-maharaj',
      isSample: true,
      name: 'राजर्षि छत्रपति शाहू महाराज शिक्षण शुल्क छात्रवृत्ति योजना (EBC)',
      department: 'उच्च एवं तकनीकी शिक्षा निदेशालय, महाराष्ट्र शासन',
      eligibility:
        'महाराष्ट्र के मूल निवासी विद्यार्थी; सरकारी, सहायता प्राप्त या मान्यता प्राप्त निजी कॉलेजों में प्रवेश; वार्षिक पारिवारिक आय ₹8,00,000 तक।',
      benefits:
        'नियमानुसार ट्यूशन फीस और परीक्षा शुल्क में 50% से 100% तक की प्रतिपूर्ति।',
      documents: [
        'महाराष्ट्र निवास प्रमाण पत्र (Domicile Certificate)',
        'तहसीलदार द्वारा जारी वार्षिक आय प्रमाण पत्र',
        'पिछली परीक्षा की मार्कशीट (10वीं / 12वीं / पिछला वर्ष)',
        'प्रवेश रसीद / CAP आवंटन पत्र व बोनाफाइड प्रमाण पत्र',
        'आधार से जुड़ा बैंक पासबुक',
      ],
      deadline: 'महाडीबीटी पोर्टल पर चालू शैक्षणिक सत्र की अंतिम तिथि देखें (सामान्यतः 31 मार्च)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'नमूना पूर्वावलोकन: ₹8,00,000 तक की वार्षिक पारिवारिक आय वाले महाराष्ट्र के कॉलेज विद्यार्थियों के लिए परिणाम कार्ड का उदाहरण।',
    },
    {
      id: 'sample-post-matric-goi',
      isSample: true,
      name: 'भारत सरकार पोस्ट-मैट्रिक छात्रवृत्ति योजना (MahaDBT)',
      department: 'सामाजिक न्याय एवं विशेष सहायता / OBC, VJNT व SBC कल्याण विभाग, महाराष्ट्र',
      eligibility:
        'कक्षा 11 से स्नातकोत्तर तक अध्ययनरत पात्र आरक्षित श्रेणी (SC / ST / OBC / VJNT / SBC) के महाराष्ट्र निवासी विद्यार्थी जिनकी पारिवारिक आय निर्धारित सीमा के भीतर हो।',
      benefits:
        'ट्यूशन व अनिवार्य शुल्क की प्रतिपूर्ति तथा आधार DBT के माध्यम से मासिक निर्वाह भत्ता।',
      documents: [
        'जाति प्रमाण पत्र (व्यावसायिक कोर्स हेतु जाति वैधता प्रमाण पत्र)',
        'तहसीलदार आय प्रमाण पत्र',
        'महाराष्ट्र निवास प्रमाण पत्र',
        'पिछली परीक्षा की मार्कशीट और कॉलेज बोनाफाइड',
        'नॉन-क्रीमी लेयर प्रमाण पत्र (जहाँ लागू हो)',
      ],
      deadline: 'महाडीबीटी पोर्टल पर चालू शैक्षणिक सत्र की अंतिम तिथि देखें (सामान्यतः 31 मार्च)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'नमूना पूर्वावलोकन: श्रेणी-आधारित पोस्ट-मैट्रिक शुल्क और निर्वाह भत्ते का कार्ड AI मिलान के बाद कैसा दिखेगा इसका उदाहरण।',
    },
    {
      id: 'sample-panjabrao-deshmukh-hostel',
      isSample: true,
      name: 'डॉ. पंजाबराव देशमुख छात्रावास निर्वाह भत्ता योजना',
      department: 'उच्च एवं तकनीकी शिक्षा निदेशालय, महाराष्ट्र शासन',
      eligibility:
        'घर से बाहर रहकर मान्यता प्राप्त व्यावसायिक कोर्स में पढ़ने वाले महाराष्ट्र के विद्यार्थी; अल्पभूधारक किसान / पंजीकृत श्रमिकों के बच्चे या ₹8,00,000 तक पारिवारिक आय।',
      benefits:
        'छात्रावास एवं रहने के खर्च हेतु वार्षिक निर्वाह भत्ता (शहर और पात्रता के अनुसार ₹20,000 से ₹30,000 प्रति वर्ष तक)।',
      documents: [
        'महाराष्ट्र निवास प्रमाण पत्र',
        'आय प्रमाण पत्र या अल्पभूधारक किसान / पंजीकृत श्रमिक प्रमाण पत्र',
        'हॉस्टल प्रमाण पत्र या पंजीकृत किरायानामा',
        'प्रवेश रसीद एवं पिछली मार्कशीट',
      ],
      deadline: 'महाडीबीटी पोर्टल पर चालू शैक्षणिक सत्र की अंतिम तिथि देखें (सामान्यतः 31 मार्च)',
      officialLink: 'https://mahadbt.maharashtra.gov.in/',
      matchReason:
        'नमूना पूर्वावलोकन: ग्रामीण क्षेत्रों से शहर में आकर पढ़ाई करने वाले विद्यार्थियों के लिए छात्रावास भत्ता कार्ड का उदाहरण।',
    },
  ],
}
