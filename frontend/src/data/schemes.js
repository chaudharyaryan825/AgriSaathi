// Central schemes, summarised from official/PIB-based reporting. Check "link" for the authoritative page.
export const SCHEMES_VERIFIED_ON = "30 Oct 2026";

export function seasonHint(date = new Date()) {
  const m = date.getMonth() + 1;
  if (m >= 10) return "rabi";
  if (m >= 5 && m <= 7) return "kharif";
  return null;
}

export const SCHEMES = [
  {
    id: "pmkisan", name: "PM-KISAN", nameHi: "पीएम-किसान", tag: "Income support", icon: "wallet",
    headline: "₹6,000 a year, paid as three ₹2,000 instalments",
    headlineHi: "साल में ₹6,000, तीन किस्तों में (हर किस्त ₹2,000)",
    points: [
      "Paid directly to your Aadhaar-linked bank account.",
      "For farmer families who own cultivable land; e-KYC is needed to keep receiving payments.",
      "Tenant farmers and sharecroppers without land records are not covered.",
    ],
    pointsHi: [
      "पैसा सीधे आपके आधार से जुड़े बैंक खाते में आता है।",
      "खेती योग्य ज़मीन वाले किसान परिवारों के लिए; किस्त मिलती रहे इसके लिए e-KYC ज़रूरी है।",
      "बिना ज़मीन के रिकॉर्ड वाले बटाईदार और किराये पर खेती करने वाले किसान इसमें शामिल नहीं हैं।",
    ],
    how: "Register at pmkisan.gov.in or at a Common Service Centre.",
    howHi: "pmkisan.gov.in पर या नज़दीकी जन सेवा केंद्र (CSC) पर पंजीकरण करें।",
    link: "https://pmkisan.gov.in",
  },
  {
    id: "pmfby", name: "PM Fasal Bima Yojana", nameHi: "प्रधानमंत्री फसल बीमा योजना", tag: "Crop insurance", icon: "shield",
    headline: "Insure your crop by paying only 1.5% (rabi), 2% (kharif) or 5% (commercial/horticulture) of the sum insured",
    headlineHi: "रबी में 1.5%, खरीफ में 2% और व्यावसायिक/बागवानी फसलों में 5% प्रीमियम देकर फसल का बीमा",
    points: [
      "The Centre and the state share the rest of the premium.",
      "Enrol before the season's last date. Dates are set by each state; for rabi 2026-27 it is commonly 31 December, so confirm yours.",
      "Report crop loss within 72 hours through the PMFBY app, your bank or the insurer's helpline.",
    ],
    pointsHi: [
      "बाकी प्रीमियम केंद्र और राज्य सरकार मिलकर देती हैं।",
      "सीज़न की आखिरी तारीख से पहले नामांकन करें। तारीख हर राज्य तय करता है; रबी 2026-27 के लिए आमतौर पर 31 दिसंबर होती है, अपने राज्य की तारीख पक्की कर लें।",
      "फसल नुकसान की सूचना 72 घंटे के अंदर PMFBY ऐप, अपने बैंक या बीमा कंपनी की हेल्पलाइन पर दें।",
    ],
    how: "Apply at pmfby.gov.in, your bank, a cooperative society or a CSC.",
    howHi: "pmfby.gov.in, अपने बैंक, सहकारी समिति या जन सेवा केंद्र (CSC) पर आवेदन करें।",
    link: "https://pmfby.gov.in",
  },
  {
    id: "kcc", name: "Kisan Credit Card (KCC)", nameHi: "किसान क्रेडिट कार्ड (केसीसी)", tag: "Cheap credit", icon: "card",
    headline: "Short-term crop loans at 7%, effectively 4% if you repay on time",
    headlineHi: "फसल ऋण 7% पर, समय पर चुकाने पर प्रभावी दर 4%",
    points: [
      "The 3% prompt-repayment benefit applies to loans up to ₹3 lakh; Budget 2025-26 announced raising the limit to ₹5 lakh, so ask your bank which limit it applies.",
      "Loans up to ₹2 lakh per borrower can be taken without collateral.",
      "It is a revolving limit: borrow for seed, fertiliser or labour and repay after harvest.",
    ],
    pointsHi: [
      "समय पर चुकाने का 3% लाभ ₹3 लाख तक के कर्ज़ पर मिलता है; बजट 2025-26 में इस सीमा को ₹5 लाख करने की घोषणा हुई थी, इसलिए अपने बैंक से पूछें कि कौन सी सीमा लागू है।",
      "₹2 लाख तक का कर्ज़ बिना गिरवी (कोलैटरल) के मिल सकता है।",
      "यह घूमने वाली सीमा है: बीज, खाद या मज़दूरी के लिए उधार लें और फसल के बाद चुका दें।",
    ],
    how: "Apply at your bank branch or primary agricultural cooperative society (PACS).",
    howHi: "अपनी बैंक शाखा या प्राथमिक कृषि सहकारी समिति (PACS) में आवेदन करें।",
    link: null,
  },
  {
    id: "shc", name: "Soil Health Card", nameHi: "मृदा स्वास्थ्य कार्ड", tag: "Soil testing", icon: "flask",
    headline: "A free soil test with nutrient recommendations for your field",
    headlineHi: "आपके खेत की निःशुल्क मिट्टी जाँच और खाद की सिफ़ारिश",
    points: [
      "Tells you which nutrients your soil lacks, so you do not over-spend on fertiliser.",
      "Ask your block agriculture office or Krishi Vigyan Kendra how to submit a sample.",
    ],
    pointsHi: [
      "बताता है कि आपकी मिट्टी में कौन से पोषक तत्व कम हैं, ताकि खाद पर ज़रूरत से ज़्यादा खर्च न हो।",
      "मिट्टी का नमूना कैसे जमा करें, यह अपने ब्लॉक कृषि कार्यालय या कृषि विज्ञान केंद्र से पूछें।",
    ],
    how: "Apply through your agriculture department or the Soil Health Card portal.",
    howHi: "अपने कृषि विभाग या मृदा स्वास्थ्य कार्ड पोर्टल के ज़रिए आवेदन करें।",
    link: "https://soilhealth.dac.gov.in",
  },
  {
    id: "enam", name: "e-NAM", nameHi: "ई-नाम", tag: "Online selling", icon: "globe",
    headline: "An online platform that connects mandis so you can sell beyond your local market",
    headlineHi: "मंडियों को जोड़ने वाला ऑनलाइन बाज़ार, ताकि आप अपनी स्थानीय मंडी से आगे बेच सकें",
    points: [
      "Works only in mandis that have joined e-NAM; check whether yours has.",
      "Register as a farmer on the portal with your Aadhaar and bank details.",
    ],
    pointsHi: [
      "सिर्फ़ उन मंडियों में काम करता है जो e-NAM से जुड़ी हैं; देख लें कि आपकी मंडी जुड़ी है या नहीं।",
      "पोर्टल पर आधार और बैंक की जानकारी के साथ किसान के रूप में पंजीकरण करें।",
    ],
    how: "Register at enam.gov.in or at your nearest e-NAM mandi.",
    howHi: "enam.gov.in पर या नज़दीकी e-NAM मंडी में पंजीकरण करें।",
    link: "https://enam.gov.in",
  },
];
