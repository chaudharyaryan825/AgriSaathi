/**
 * Hindi for text that arrives as DATA (from the Spring Boot API or the offline mock engine), not from the UI.
 * The backend writes English, so instead of changing every Java string the frontend translates it here:
 *   1. exact phrases (crop facts, labels, seed notes, option names)   -> DATA_HI / hi.json
 *   2. sentences the backend builds from parts (reasons, notes)        -> PATTERNS
 * Anything unknown (market names, village names) is shown as it came.
 * When you add or change an English string in CropCatalog.java / DiversificationEngine.java /
 * MandiServiceImpl.java / cropDatabase.js, add its Hindi here.
 */

export const CROP_HI = {
  Wheat: "गेहूं", Mustard: "सरसों", "Gram (Chana)": "चना", Potato: "आलू", "Bajra (Pearl Millet)": "बाजरा",
  Sugarcane: "गन्ना", "Rice (Paddy)": "धान", Maize: "मक्का", "Lentil (Masoor)": "मसूर", "Field Pea": "मटर",
  Onion: "प्याज", Tomato: "टमाटर",
};

const MONTH_HI = { Jan: "जनवरी", Feb: "फरवरी", Mar: "मार्च", Apr: "अप्रैल", May: "मई", Jun: "जून", Jul: "जुलाई", Aug: "अगस्त", Sep: "सितंबर", Oct: "अक्टूबर", Nov: "नवंबर", Dec: "दिसंबर" };

const STATE_HI = {
  "Uttar Pradesh": "उत्तर प्रदेश", Punjab: "पंजाब", Haryana: "हरियाणा", Rajasthan: "राजस्थान", "Madhya Pradesh": "मध्य प्रदेश",
  Uttarakhand: "उत्तराखंड", "Himachal Pradesh": "हिमाचल प्रदेश", Delhi: "दिल्ली", Bihar: "बिहार", "West Bengal": "पश्चिम बंगाल",
  Gujarat: "गुजरात", Maharashtra: "महाराष्ट्र", Karnataka: "कर्नाटक", "Jammu and Kashmir": "जम्मू और कश्मीर", Chandigarh: "चंडीगढ़",
};

/** Districts offered in the app's pickers (data/locations.js). Market names from the live feed stay as reported. */
const DISTRICT_HI = {
  Agra: "आगरा", Aligarh: "अलीगढ़", "Ambedkar Nagar": "अंबेडकर नगर", Amethi: "अमेठी", Amroha: "अमरोहा", Auraiya: "औरैया", Ayodhya: "अयोध्या",
  Azamgarh: "आज़मगढ़", Baghpat: "बागपत", Bahraich: "बहराइच", Ballia: "बलिया", Balrampur: "बलरामपुर", Banda: "बांदा", Barabanki: "बाराबंकी",
  Bareilly: "बरेली", Basti: "बस्ती", Bhadohi: "भदोही", Bijnor: "बिजनौर", Budaun: "बदायूँ", Badaun: "बदायूँ", Bulandshahr: "बुलंदशहर", Chandauli: "चंदौली",
  Chitrakoot: "चित्रकूट", Deoria: "देवरिया", Etah: "एटा", Etawah: "इटावा", Farrukhabad: "फ़र्रुख़ाबाद", Fatehpur: "फ़तेहपुर", Firozabad: "फ़िरोज़ाबाद",
  "Gautam Buddha Nagar": "गौतम बुद्ध नगर", Ghaziabad: "ग़ाज़ियाबाद", Ghazipur: "ग़ाज़ीपुर", Gonda: "गोंडा", Gorakhpur: "गोरखपुर", Hamirpur: "हमीरपुर",
  Hapur: "हापुड़", Hardoi: "हरदोई", Hathras: "हाथरस", Jalaun: "जालौन", Jaunpur: "जौनपुर", Jhansi: "झाँसी", Kannauj: "कन्नौज", "Kanpur Dehat": "कानपुर देहात",
  "Kanpur Nagar": "कानपुर नगर", Kasganj: "कासगंज", Kaushambi: "कौशांबी", Kushinagar: "कुशीनगर", "Lakhimpur Kheri": "लखीमपुर खीरी", Lalitpur: "ललितपुर",
  Lucknow: "लखनऊ", Maharajganj: "महराजगंज", Mahoba: "महोबा", Mainpuri: "मैनपुरी", Mathura: "मथुरा", Mau: "मऊ", Meerut: "मेरठ", Mirzapur: "मिर्ज़ापुर",
  Moradabad: "मुरादाबाद", Muzaffarnagar: "मुज़फ़्फ़रनगर", Pilibhit: "पीलीभीत", Pratapgarh: "प्रतापगढ़", Prayagraj: "प्रयागराज", Raebareli: "रायबरेली",
  Rampur: "रामपुर", Saharanpur: "सहारनपुर", Sambhal: "संभल", "Sant Kabir Nagar": "संत कबीर नगर", Shahjahanpur: "शाहजहाँपुर", Shamli: "शामली",
  Shravasti: "श्रावस्ती", Siddharthnagar: "सिद्धार्थनगर", Sitapur: "सीतापुर", Sonbhadra: "सोनभद्र", Sultanpur: "सुल्तानपुर", Unnao: "उन्नाव", Varanasi: "वाराणसी",
  Ajmer: "अजमेर", Alwar: "अलवर", Bharatpur: "भरतपुर", Bikaner: "बीकानेर", Jaipur: "जयपुर", Jodhpur: "जोधपुर", Kota: "कोटा", "Sri Ganganagar": "श्री गंगानगर",
  Udaipur: "उदयपुर", Amritsar: "अमृतसर", Bathinda: "बठिंडा", Jalandhar: "जालंधर", Ludhiana: "लुधियाना", Patiala: "पटियाला", Sangrur: "संगरूर",
  Ambala: "अंबाला", Hisar: "हिसार", Karnal: "करनाल", Kurukshetra: "कुरुक्षेत्र", Panipat: "पानीपत", Rohtak: "रोहतक", Sirsa: "सिरसा",
  Bhopal: "भोपाल", Indore: "इंदौर", Sehore: "सीहोर", Ujjain: "उज्जैन", Darbhanga: "दरभंगा", Madhubani: "मधुबनी", Samastipur: "समस्तीपुर", "New Delhi": "नई दिल्ली",
};

/** AGMARKNET commodity names seen on the market board (the feed's own spelling). */
const COMMODITY_HI = {
  "Bengal Gram(Gram)(Whole)": "चना (साबुत)", "Gram Raw(Chholia)": "हरा चना (छोलिया)", "Bajra(Pearl Millet/Cumbu)": "बाजरा",
  "Paddy(Dhan)(Common)": "धान (सामान्य)", "Paddy(Dhan)(Basmati)": "धान (बासमती)", Rice: "चावल", "Lentil (Masur)(Whole)": "मसूर (साबुत)",
  "Masur Dal": "मसूर दाल", "Peas(Dry)": "सूखी मटर", "Peas Wet": "हरी मटर", "Peas cod": "मटर फली", Cauliflower: "फूलगोभी",
  Cabbage: "पत्तागोभी", Brinjal: "बैंगन", "Bhindi(Ladies Finger)": "भिंडी", "Green Chilli": "हरी मिर्च", Ginger: "अदरक",
  "Ginger(Green)": "हरा अदरक", Garlic: "लहसुन", Carrot: "गाजर", Raddish: "मूली", Radish: "मूली", Spinach: "पालक",
  Methi: "मेथी", "Methi(Leaves)": "मेथी (पत्ते)", Coriander: "धनिया", "Coriander(Leaves)": "हरा धनिया", Cucumbar: "खीरा",
  "Cucumbar(Kheera)": "खीरा", Cucumber: "खीरा", "Bottle gourd": "लौकी", "Bitter gourd": "करेला", Pumpkin: "कद्दू",
  "Sponge gourd": "तोरई", "Ridgeguard(Tori)": "तोरई", "Round gourd": "टिंडा", Capsicum: "शिमला मिर्च", "Sweet Potato": "शकरकंद",
  Colacasia: "अरबी", Lemon: "नींबू", Banana: "केला", "Banana - Green": "कच्चा केला", Apple: "सेब", Mango: "आम", Guava: "अमरूद",
  Papaya: "पपीता", Orange: "संतरा", Pomegranate: "अनार", Grapes: "अंगूर", "Water Melon": "तरबूज", Mousambi: "मौसमी",
  "Mousambi(Sweet Lime)": "मौसमी", Pineapple: "अनानास", "Kinnow": "किन्नू", Jowar: "ज्वार", "Jowar(Sorghum)": "ज्वार", Barley: "जौ",
  "Barley (Jau)": "जौ", "Arhar (Tur/Red Gram)(Whole)": "अरहर", "Arhar Dal(Tur Dal)": "अरहर दाल", "Black Gram (Urd Beans)(Whole)": "उड़द",
  "Black Gram Dal (Urd Dal)": "उड़द दाल", "Green Gram (Moong)(Whole)": "मूंग", "Green Gram Dal (Moong Dal)": "मूंग दाल",
  "Mustard Oil": "सरसों तेल", Soyabean: "सोयाबीन", Groundnut: "मूंगफली", Sesamum: "तिल", "Sesamum(Sesame,Gingelly,Til)": "तिल",
  Turmeric: "हल्दी", Jaggery: "गुड़", "Gur(Jaggery)": "गुड़", Cotton: "कपास", Wheat: "गेहूं", Mustard: "सरसों", Potato: "आलू",
  Onion: "प्याज", Tomato: "टमाटर", Maize: "मक्का", Sugarcane: "गन्ना", "Green Peas": "हरी मटर", Mushrooms: "मशरूम",
  "Beans": "बीन्स", "French Beans (Frasbean)": "फ्रेंच बीन्स", "Cluster beans": "ग्वार फली", Gram: "चना", "Mint(Pudina)": "पुदीना",
};

export const DATA_HI = {
  ...CROP_HI,
  ...STATE_HI,
  ...DISTRICT_HI,
  ...COMMODITY_HI,
  // seasons
  "Rabi (Oct-Mar)": "रबी (अक्टूबर-मार्च)", "Rabi (Oct-Feb)": "रबी (अक्टूबर-फरवरी)", "Rabi (Oct-Jan)": "रबी (अक्टूबर-जनवरी)",
  "Kharif (Jun-Sep)": "खरीफ (जून-सितंबर)", "Kharif (Jun-Oct)": "खरीफ (जून-अक्टूबर)", "Year-round (12-14 mo)": "पूरे साल (12-14 महीने)",
  "Kharif / Rabi": "खरीफ / रबी", "Rabi / Kharif": "रबी / खरीफ", "Rabi / Zaid": "रबी / जायद", Rabi: "रबी", Kharif: "खरीफ", Zaid: "जायद",
  "Cool Rabi season": "ठंडा रबी मौसम",
  // soils
  Loamy: "दोमट", Alluvial: "जलोढ़", Clayey: "चिकनी", Sandy: "बलुई", "Black soil": "काली मिट्टी", "Red soil": "लाल मिट्टी",
  Laterite: "लेटराइट", Other: "अन्य", "I don't know": "पता नहीं", "Not specified": "नहीं बताया",
  // water levels / irrigation
  "Excellent — reliable irrigation all season": "बहुत अच्छा — पूरे सीज़न भरोसेमंद सिंचाई",
  "Good — irrigation available when needed": "अच्छा — ज़रूरत पर सिंचाई मिल जाती है",
  "Moderate — limited irrigation": "मध्यम — सीमित सिंचाई",
  "Low — mostly rain-dependent": "कम — ज़्यादातर बारिश पर निर्भर",
  "Rain-fed only": "सिर्फ़ बारिश पर निर्भर",
  Borewell: "बोरवेल", Canal: "नहर", River: "नदी", Pond: "तालाब", "Drip irrigation": "ड्रिप सिंचाई", Sprinkler: "स्प्रिंकलर", Rainfall: "बारिश",
  excellent: "बहुत अच्छा", good: "अच्छा", moderate: "मध्यम", low: "कम", rainfed: "बारिश पर निर्भर",
  acre: "एकड़", hectare: "हेक्टेयर", bigha: "बीघा",
  // labels
  "Excellent Match": "बेहतरीन मेल", "Very Good Match": "बहुत अच्छा मेल", "Good Match": "अच्छा मेल", "Moderate Match": "ठीक-ठाक मेल", "Poor Match": "कमज़ोर मेल",
  "High Profit Potential": "ज़्यादा मुनाफ़े की संभावना", "Medium Profit Potential": "मध्यम मुनाफ़े की संभावना", "Lower Profit Potential": "कम मुनाफ़े की संभावना",
  High: "ज़्यादा", Medium: "मध्यम", Low: "कम", "Medium-High": "मध्यम-ज़्यादा", "Medium-high": "मध्यम-ज़्यादा", "Very High": "बहुत ज़्यादा",
  Moderate: "मध्यम", Good: "अच्छा", "High value": "ऊँची कीमत",
  "Higher Risk": "ज़्यादा जोखिम", "Moderate Risk": "मध्यम जोखिम", "Low Risk": "कम जोखिम",
  "Best Overall": "सबसे अच्छी", "Very Good Choice": "बहुत अच्छा विकल्प", "Good Alternative": "अच्छा विकल्प", Alternative: "विकल्प",
  "Additional Option": "और विकल्प", "top crop": "मुख्य फसल",
  STRONG: "बहुत उपयुक्त", POSSIBLE: "संभव", WEAK: "कम उपयुक्त", indicative: "अनुमानित",
  // agro-climatic zones
  "Upper Gangetic Plains": "ऊपरी गंगा का मैदान", "Middle Gangetic Plains": "मध्य गंगा का मैदान", "Trans-Gangetic Plains": "पार-गंगा का मैदान", "Thar / Arid Zone": "थार / शुष्क क्षेत्र",
  "Central Plateau": "मध्य पठार", "General Agro-Climatic Zone": "सामान्य कृषि-जलवायु क्षेत्र",
  // weather conditions
  "Clear sky": "आसमान साफ़", "Partly cloudy": "आंशिक बादल", Fog: "कोहरा", "Drizzle / rain": "बूंदाबांदी / बारिश", Snow: "बर्फ़",
  "Rain showers": "बारिश की बौछारें", Thunderstorm: "आंधी-तूफ़ान", "Weather conditions": "मौसम", Clear: "साफ़",
  "Rabi sowing period: check local soil moisture before irrigation.": "रबी बुवाई का समय: सिंचाई से पहले खेत की नमी जाँचें।",
  "Use the local crop calendar and current forecast to plan field work.": "खेत के काम की योजना स्थानीय फसल कैलेंडर और मौसम पूर्वानुमान देखकर बनाएँ।",
  // crop advantages / risks (CropCatalog.java and cropDatabase.js)
  "Strong, stable government MSP support": "सरकारी MSP का मज़बूत और स्थिर सहारा",
  "Well-established local market and storage": "स्थानीय बाज़ार और भंडारण अच्छी तरह उपलब्ध",
  "Good fit for loamy and alluvial soils": "दोमट और जलोढ़ मिट्टी के लिए उपयुक्त",
  "Needs timely irrigation at 2-3 key stages": "2-3 मुख्य अवस्थाओं में समय पर सिंचाई ज़रूरी",
  "Price dips in bumper-harvest years": "बंपर पैदावार वाले सालों में भाव गिर जाता है",
  "Needs far less water than wheat — good rain-fed option": "गेहूं से बहुत कम पानी चाहिए — बारिश पर निर्भर खेत के लिए अच्छा",
  "High per-quintal market price": "प्रति क्विंटल ऊँचा बाज़ार भाव",
  "Lower input cost than most Rabi crops": "ज़्यादातर रबी फसलों से कम लागत",
  "Sensitive to aphid attack in warm winters": "गर्म सर्दियों में माहू (एफिड) का खतरा",
  "Price swings with edible-oil imports": "खाद्य तेल के आयात से भाव ऊपर-नीचे होता है",
  "Enriches soil nitrogen for the next crop": "अगली फसल के लिए मिट्टी में नाइट्रोजन बढ़ाता है",
  "Very low water requirement": "बहुत कम पानी की ज़रूरत",
  "Good resale demand year-round": "पूरे साल अच्छी बिक्री",
  "Vulnerable to pod borer pest": "फली छेदक कीट का खतरा",
  "Yield sensitive to unseasonal rain at flowering": "फूल आने के समय बेमौसम बारिश से पैदावार घट सकती है",
  "High revenue per acre due to bulk yield": "ज़्यादा पैदावार से प्रति एकड़ अच्छी कमाई",
  "Short growing duration, quick turnaround": "कम समय की फसल, जल्दी तैयार",
  "Strong demand from cold storage & processing units": "कोल्ड स्टोरेज और प्रोसेसिंग यूनिट से अच्छी माँग",
  "High water and input cost": "पानी और लागत ज़्यादा",
  "Price crashes if regional oversupply": "इलाके में ज़्यादा आवक होने पर भाव गिर जाता है",
  "Extremely drought-tolerant — thrives on rainfall alone": "सूखा बहुत झेल लेता है — सिर्फ़ बारिश पर भी अच्छा",
  "Very low input cost": "बहुत कम लागत",
  "Good option when irrigation is unreliable": "जब सिंचाई भरोसेमंद न हो तब अच्छा विकल्प",
  "Lower revenue ceiling than irrigated cash crops": "सिंचित नकदी फसलों से कम कमाई की सीमा",
  "Local market prices can be thin": "स्थानीय बाज़ार में भाव कमज़ोर रह सकते हैं",
  "High total revenue per acre over the cycle": "पूरे चक्र में प्रति एकड़ कुल कमाई ज़्यादा",
  "Assured mill procurement in sugarcane belts": "गन्ना क्षेत्रों में मिल की पक्की खरीद",
  "Ratoon crop reduces replanting cost next cycle": "पेड़ी (रैटून) फसल से अगली बार बुवाई का खर्च घटता है",
  "Very high water need": "बहुत ज़्यादा पानी की ज़रूरत",
  "Long cycle ties up land for over a year": "लंबी फसल, ज़मीन एक साल से ज़्यादा घिरी रहती है",
  "Payment delays from mills are common": "मिलों से भुगतान में देरी आम है",
  "Established procurement and milling network in northern rice belts": "उत्तर भारत के धान क्षेत्रों में खरीद और मिलिंग का पक्का नेटवर्क",
  "Suitable varieties are available for irrigated plains": "सिंचित मैदानों के लिए उपयुक्त किस्में उपलब्ध",
  "High water requirement": "ज़्यादा पानी की ज़रूरत",
  "Avoid waterlogging and harvest-time rain where possible": "जलभराव और कटाई के समय बारिश से बचाएँ",
  "Multiple seasonal windows in suitable districts": "उपयुक्त ज़िलों में कई सीज़न में बोई जा सकती है",
  "Demand from feed and food processors": "पशु आहार और खाद्य उद्योग से माँग",
  "Needs timely weed control": "समय पर खरपतवार नियंत्रण ज़रूरी",
  "Water stress near flowering can reduce yield": "फूल आने के समय पानी की कमी से पैदावार घट सकती है",
  "Low irrigation requirement": "कम सिंचाई की ज़रूरत",
  "Useful pulse in cereal-based rotations": "अनाज वाले फसल-चक्र में उपयोगी दाल",
  "Sensitive to excess moisture": "ज़्यादा नमी से नुकसान",
  "Wilt and rust require monitoring": "उकठा और रतुआ रोग पर नज़र रखें",
  "Pulse option for cooler Rabi conditions": "ठंडे रबी मौसम के लिए दाल का विकल्प",
  "Can fit rotations with cereals": "अनाज के साथ फसल-चक्र में फिट",
  "Lodging and fungal disease in humid conditions": "नमी में पौधे गिरने और फफूंद रोग का खतरा",
  "Market price varies by quality and grade": "बाज़ार भाव गुणवत्ता और ग्रेड पर निर्भर",
  "Strong household and wholesale demand": "घरों और थोक बाज़ार में अच्छी माँग",
  "Can be stored with suitable curing and ventilation": "सही सुखाई और हवादार जगह में भंडारण हो सकता है",
  "Price volatility can be severe": "भाव में बहुत ज़्यादा उतार-चढ़ाव हो सकता है",
  "Needs careful irrigation, curing and storage": "सिंचाई, सुखाई और भंडारण में सावधानी ज़रूरी",
  "Multiple harvest pickings": "कई बार तुड़ाई",
  "Potential for nearby fresh markets": "पास के ताज़ा सब्ज़ी बाज़ारों में बिक्री का मौका",
  "Highly perishable and price-sensitive": "जल्दी खराब होता है और भाव बहुत बदलता है",
  "Requires pest, disease and irrigation management": "कीट, रोग और सिंचाई प्रबंधन ज़रूरी",
  // varieties
  "Irrigated, timely sown": "सिंचित, समय पर बुवाई", "Rust resistant": "रतुआ रोधी", "Irrigated, early sown": "सिंचित, अगेती बुवाई",
  "Good disease tolerance": "रोग सहनशीलता अच्छी", "Limited irrigation zones": "सीमित सिंचाई वाले क्षेत्र", "Drought tolerant": "सूखा सहनशील",
  "High oil content": "ज़्यादा तेल", "Wide adaptability": "हर जगह उगने योग्य", "Irrigated + rain-fed": "सिंचित + बारिश पर निर्भर",
  "Moderate aphid tolerance": "माहू के प्रति मध्यम सहनशील", "Rain-fed friendly": "बारिश पर निर्भर खेत के लिए ठीक", "Wilt resistant": "उकठा रोधी",
  "Irrigated plains": "सिंचित मैदान", "Late blight tolerant": "पछेती झुलसा सहनशील", "Arid, rain-fed": "शुष्क, बारिश पर निर्भर",
  "Downy mildew resistant": "मृदुरोमिल आसिता रोधी", "High sugar recovery": "चीनी की अच्छी रिकवरी", "Red rot susceptible in some belts": "कुछ क्षेत्रों में लाल सड़न का खतरा",
  Irrigated: "सिंचित", "Use region-recommended seed": "क्षेत्र के लिए सुझाया गया बीज लें", "Follow local seed advisories": "स्थानीय बीज सलाह मानें",
  "Rain-fed to limited irrigation": "बारिश से सीमित सिंचाई तक", "Use certified local seed": "प्रमाणित स्थानीय बीज लें",
  "Check district recommendation": "ज़िले की सिफ़ारिश देखें", "Follow state horticulture guidance": "राज्य उद्यान विभाग की सलाह मानें",
  Plains: "मैदानी क्षेत्र", "Use locally recommended hybrid or variety": "स्थानीय रूप से सुझाई गई हाइब्रिड या किस्म लें",
  // seeds
  "High yield, rust resistant": "ज़्यादा पैदावार, रतुआ रोधी", "Early sowing, good for Rabi": "अगेती बुवाई, रबी के लिए अच्छी",
  "Drought-tolerant zone pick": "सूखे वाले क्षेत्र के लिए", "High oil content, wide adaptability": "ज़्यादा तेल, हर जगह उगने योग्य",
  // alternative income (DiversificationEngine.java + mock)
  "Dairy (milch animals)": "डेयरी (दुधारू पशु)", "Goat rearing (breeding unit)": "बकरी पालन (प्रजनन इकाई)",
  "Poultry (200-bird desi/backyard unit)": "मुर्गी पालन (200 देसी मुर्गियाँ)", Beekeeping: "मधुमक्खी पालन",
  "Oyster mushroom shed": "ऑयस्टर मशरूम शेड", "Vermicompost unit": "केंचुआ खाद (वर्मीकम्पोस्ट) इकाई", "Fish pond (carp)": "मछली तालाब (कार्प)",
  "Mentha (mint) cultivation": "मेंथा (पुदीना) की खेती", "Farm machinery hiring": "कृषि मशीनें किराये पर देना", "Agroforestry (Poplar)": "कृषि वानिकी (पॉपलर)",
  "Dairy (2 cows)": "डेयरी (2 गाय)", "Poultry layer unit": "अंडा मुर्गी इकाई",
  "milch animal": "दुधारू पशु", "5-doe + 1-buck unit": "5 बकरी + 1 बकरा", "200-bird unit": "200 मुर्गियों की इकाई", "10-colony apiary": "10 बक्सों का मधुमक्खी फ़ार्म",
  "200-bag shed": "200 बैग का शेड", "10-bed unit": "10 बेड की इकाई", "half-acre pond": "आधा एकड़ तालाब", "1-acre plot": "1 एकड़ खेत",
  "implement (e.g. rotavator)": "औज़ार (जैसे रोटावेटर)", "1-acre block": "1 एकड़ का हिस्सा",
  "Needs green-fodder land alongside the animals; steady monthly cash from milk.": "पशुओं के साथ हरे चारे की ज़मीन चाहिए; दूध से हर महीने नियमित आमदनी।",
  "Hardy, low water use; income comes mainly from selling kids.": "मज़बूत पशु, कम पानी; कमाई मुख्य रूप से बच्चे (मेमने) बेचकर।",
  "Low space and low capital; first returns within a few months.": "कम जगह और कम पूँजी; कुछ ही महीनों में पहली कमाई।",
  "No land needed; also lifts yield of nearby mustard and vegetable crops.": "ज़मीन की ज़रूरत नहीं; आसपास की सरसों और सब्ज़ियों की पैदावार भी बढ़ती है।",
  "Grows indoors on straw; best in the cool months, fast cycles of ~6 weeks.": "भूसे पर अंदर उगता है; ठंडे महीनों में सबसे अच्छा, करीब 6 हफ्ते का चक्र।",
  "Uses crop residue and dung; saves your own fertiliser cost and sells the surplus.": "फसल अवशेष और गोबर से बनती है; अपनी खाद का खर्च बचता है और बची खाद बिकती है।",
  "Needs a reliable water source and clay-holding soil; stock in the right season.": "भरोसेमंद पानी और पानी रोकने वाली चिकनी मिट्टी चाहिए; सही मौसम में मछली डालें।",
  "Established cash crop of the Rohilkhand/Awadh belt; thirsty and distillation is needed.": "रुहेलखंड/अवध क्षेत्र की जानी-मानी नकदी फसल; पानी ज़्यादा लगता है और आसवन (डिस्टिलेशन) ज़रूरी।",
  "Rent implements to neighbours; works best if you already own a tractor.": "पड़ोसियों को औज़ार किराये पर दें; ट्रैक्टर पहले से हो तो सबसे अच्छा।",
  "Long-term asset; you can intercrop in the early years.": "लंबे समय की संपत्ति; शुरू के सालों में बीच में दूसरी फसल ले सकते हैं।",
  "Rs. 4-6 lakh per acre at the 6-7 year harvest": "6-7 साल पर कटाई में ₹4-6 लाख प्रति एकड़",
  "Rs. 4-6 lakh at 6-7 year harvest": "6-7 साल पर कटाई में ₹4-6 लाख",
  "Best where fodder land is available alongside crop land.": "जहाँ खेती के साथ चारे की ज़मीन हो वहाँ सबसे अच्छा।",
  "Low space requirement, quick returns within 6-8 weeks.": "कम जगह, 6-8 हफ्ते में कमाई शुरू।",
  "Long-term asset; intercropping possible in early years.": "लंबे समय की संपत्ति; शुरू के सालों में बीच में फसल ले सकते हैं।",
  "Low land requirement, high margin, boosts nearby crop pollination.": "कम ज़मीन, अच्छा मुनाफ़ा, आसपास की फसलों में परागण बढ़ता है।",
  "Needs very little land": "बहुत कम ज़मीन चाहिए",
  "Would take a large share of your land": "आपकी ज़मीन का बड़ा हिस्सा लगेगा",
  "Start-up cost is within reach for your income band": "शुरुआती खर्च आपकी आय के हिसाब से संभव है",
  "Likely needs part-financing (e.g. a KCC / bank loan)": "कुछ हिस्से के लिए कर्ज़ लेना पड़ सकता है (जैसे KCC / बैंक लोन)",
  "High upfront cost compared with your income band": "आपकी आय के मुकाबले शुरुआती खर्च ज़्यादा है",
  "Quick returns suit a tight cash position": "जल्दी कमाई, कम नकदी वाली हालत के लिए ठीक",
  "Your water availability supports it": "आपके पास पानी की उपलब्धता इसके लिए काफ़ी है",
  "Needs reliable water; your farm is low-water / rain-fed": "भरोसेमंद पानी चाहिए; आपके खेत में पानी कम है / बारिश पर निर्भर",
  "Needs some irrigation; yours is limited": "कुछ सिंचाई चाहिए; आपकी सिंचाई सीमित है",
  "Works well with limited water": "कम पानी में भी ठीक चलता है",
  "Sandy soil leaks pond water; lining adds cost": "बलुई मिट्टी में तालाब का पानी रिसता है; लाइनिंग का खर्च बढ़ता है",
  "Good season to start now": "शुरू करने का अभी अच्छा समय है",
  // mandi notes / sources
  "AGMARKNET / data.gov.in": "एगमार्कनेट / data.gov.in",
  "Local database (not live)": "स्थानीय डेटा (लाइव नहीं)",
  "Local database (not live) - nearest available": "स्थानीय डेटा (लाइव नहीं) - सबसे नज़दीकी उपलब्ध",
  "The live market feed is not configured on this server (DATA_GOV_IN_API_KEY is missing).": "इस सर्वर पर लाइव मंडी फ़ीड चालू नहीं है (DATA_GOV_IN_API_KEY नहीं है)।",
  "The live market feed is not configured on this server.": "इस सर्वर पर लाइव मंडी फ़ीड चालू नहीं है।",
  "Only 1 day saved so far. A trend appears once at least 2 days are saved.": "अभी तक सिर्फ़ 1 दिन का भाव सहेजा गया है। कम से कम 2 दिन होने पर रुझान दिखेगा।",
  // notifications (demo data)
  "Wheat price up 4% at Rampur mandi": "रामपुर मंडी में गेहूं का भाव 4% बढ़ा",
  "Rabi sowing window opens in 5 days for your zone": "आपके क्षेत्र में 5 दिन में रबी बुवाई का समय शुरू होगा",
  "Sowing window opens in 5 days": "5 दिन में बुवाई का समय शुरू होगा",
};

const monthsHi = (list) => list.split(/,\s*/).map((m) => MONTH_HI[m] || m).join(", ");
const cropHi = (c) => CROP_HI[c] || CROP_HI[Object.keys(CROP_HI).find((k) => k.toLowerCase() === String(c).toLowerCase())] || c;
const placeHi = (p) => STATE_HI[p] || DISTRICT_HI[p] || p;

/** Parts of the crop "why" sentence (RecommendationEngine.java / recommendationEngine.js). */
const WHY_PARTS = [
  [/^your soil is a strong match for (.+)$/i, (m) => `आपकी मिट्टी ${cropHi(m[1])} के लिए बहुत उपयुक्त है`],
  [/^your soil works reasonably well for (.+)$/i, (m) => `आपकी मिट्टी ${cropHi(m[1])} के लिए ठीक-ठाक है`],
  [/^it can still grow in your soil, though it isn't the ideal type$/i, () => "यह आपकी मिट्टी में उग सकती है, हालाँकि मिट्टी सबसे सही नहीं है"],
  [/^your water availability comfortably covers its needs$/i, () => "आपके पास इसके लिए पर्याप्त पानी है"],
  [/^your water supply should be enough with careful scheduling$/i, () => "सोच-समझकर सिंचाई करें तो आपका पानी काफ़ी होगा"],
  [/^it may be stretched by your current water availability$/i, () => "आपके पास मौजूद पानी इसके लिए कम पड़ सकता है"],
  [/^it's widely grown and well understood in (.+)$/i, (m) => `${m[1].toLowerCase() === "your area" ? "आपके इलाके" : placeHi(m[1])} में यह खूब उगाई जाती है और किसान इसे अच्छी तरह जानते हैं`],
];

function translateWhy(text) {
  // "<Part>, and <part>, and <part>. Its listed season aligns with the current Rabi window."
  const m = /^(.*?)\.(?:\s+(.*))?$/.exec(text.trim());
  if (!m) return null;
  const parts = m[1].split(/, and /);
  const out = [];
  for (const p of parts) {
    const rule = WHY_PARTS.find(([re]) => re.test(p.trim()));
    if (!rule) return null;
    out.push(rule[1](p.trim().match(rule[0])));
  }
  let tail = "";
  if (m[2]) {
    const s = /^Its listed season aligns with the current (\w+) window\.$/.exec(m[2]);
    if (s) tail = ` इसका मौसम अभी के ${DATA_HI[s[1]] || s[1]} सीज़न से मेल खाता है।`;
    else if (m[2] === "Check the district crop calendar before sowing outside its listed season.") tail = " तय मौसम से बाहर बोने से पहले ज़िले का फसल कैलेंडर देखें।";
    else return null;
  }
  return out.join(", और ") + "।" + tail;
}

/** Sentences the backend builds with values inside them. */
const PATTERNS = [
  [/^Needs about ([\d.]+) acre\(s\); you have ([\d.]+)$/, (m) => `करीब ${m[1]} एकड़ चाहिए; आपके पास ${m[2]} एकड़ है`],
  [/^Slow payback \((\d+) months\) is hard on a small income$/, (m) => `लागत वापस आने में ${m[1]} महीने लगते हैं, कम आय में मुश्किल`],
  [/^Well established in (.+)$/, (m) => `${placeHi(m[1])} में अच्छी तरह स्थापित`],
  [/^Proven in (.+)$/, (m) => `${placeHi(m[1])} में आज़माया हुआ`],
  [/^Better to start in (.+)$/, (m) => `${monthsHi(m[1])} में शुरू करना बेहतर`],
  [/^(\d+) x (.+)$/, (m, tr) => `${m[1]} x ${tr(m[2])}`],
  [/^(.+) \(x(\d+) acres\)$/, (m, tr) => `${tr(m[1])} (x${m[2]} एकड़)`],
  [/^Saved history \(last reported (\d+) day\(s\) ago\)$/, (m) => `सहेजा हुआ भाव (${m[1]} दिन पहले दर्ज)`],
  [/^No market in (.+) reported prices today, and none were saved in the last (\d+) days\. Showing (.+) \(~(\d+) km away\), the nearest district that did\.$/,
    (m) => `आज ${placeHi(m[1])} की किसी मंडी ने भाव दर्ज नहीं किया, और पिछले ${m[2]} दिनों का भी कोई भाव सहेजा नहीं है। ${placeHi(m[3])} (लगभग ${m[4]} किमी) दिखा रहे हैं, जो सबसे नज़दीकी ज़िला है जहाँ भाव दर्ज हुआ।`],
  [/^None of these districts reported prices today: (.+)\. AGMARKNET only lists markets that upload that day's arrivals\.$/,
    (m) => `आज इनमें से किसी ज़िले ने भाव दर्ज नहीं किया: ${m[1]}। एगमार्कनेट में सिर्फ़ वही मंडियाँ दिखती हैं जो उस दिन की आवक अपलोड करती हैं।`],
  [/^No prices for (.+) have been saved for (.+) yet\. History builds up as the app saves each day's prices\.$/,
    (m) => `${placeHi(m[2])} के लिए ${cropHi(m[1])} का कोई भाव अभी तक सहेजा नहीं गया है। ऐप हर दिन का भाव सहेजता है, इसलिए इतिहास धीरे-धीरे बनेगा।`],
  [/^Simple average of today's prices across the (\d+) market\(s\) in (.+) that reported (.+)\.$/,
    (m) => `${placeHi(m[2])} की उन ${m[1]} मंडियों के आज के भाव का साधारण औसत जिन्होंने ${cropHi(m[3])} का भाव दर्ज किया।`],
  [/^No market in (.+) has reported (.+) today\.$/, (m) => `आज ${placeHi(m[1])} की किसी मंडी ने ${cropHi(m[2])} का भाव दर्ज नहीं किया है।`],
];

/**
 * @param {string} text English text from data or the server
 * @param {(s:string)=>string} t i18next t (for phrases kept in hi.json)
 */
export function translateData(text, t) {
  if (typeof text !== "string" || !text) return text;
  const key = text.trim();
  if (DATA_HI[key]) return DATA_HI[key];
  const viaDict = t ? t(key) : key;
  if (viaDict !== key) return viaDict;
  const why = /^(your|it|It|Your)/.test(key) ? translateWhy(key) : null;
  if (why) return why;
  const tr = (s) => translateData(s, t);
  for (const [re, fn] of PATTERNS) {
    const m = key.match(re);
    if (m) return fn(m, tr);
  }
  return text;
}
