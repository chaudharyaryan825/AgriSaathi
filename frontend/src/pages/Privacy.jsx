import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useT } from "../i18n";

const CONTACT = import.meta.env.VITE_CONTACT_EMAIL || "";

export default function Privacy() {
  const { hi } = useT();
  if (hi) return <PrivacyHi />;
  return (
    <div className="min-h-screen bg-mesh px-4 py-8 sm:py-12">
      <div className="max-w-2xl mx-auto space-y-6 text-sm text-slate-700 rounded-[2rem] bg-paper border border-slate-200/80 shadow-lift p-6 sm:p-10">
        <Link to={-1} className="inline-flex items-center gap-1 text-emerald-700 font-semibold"><ArrowLeft size={16} /> Back</Link>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">Privacy notice</h1>
        <p className="text-xs text-slate-500">AgriSaathi is a farm decision tool. This page explains in plain language what it stores and why.</p>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">What we store</h2>
          <ul className="list-disc pl-5 space-y-1 mt-1">
            <li>Your name, phone number and password. The password is stored only in scrambled (hashed) form and cannot be read back.</li>
            <li>Your farm details: state, district, village or town, location coordinates (only if you pick a place or allow your device location), land size, soil, water and irrigation, past crops, and the yearly income range if you choose to give it.</li>
            <li>Your language choice.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">Why</h2>
          <p className="mt-1">To log you in and to show crop suggestions, nearby mandi prices, weather advice, alternative-income options and scheme information that fit your farm.</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">Who else sees data</h2>
          <ul className="list-disc pl-5 space-y-1 mt-1">
            <li>Weather and place search use Open-Meteo. Your browser sends the place names you type and the coordinates of your farm to Open-Meteo to get weather and search results.</li>
            <li>Mandi prices come from the government's AGMARKNET data on data.gov.in. Our server asks for prices by crop and district only; no personal details are sent.</li>
            <li>We do not sell your data and do not show advertisements.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">Keeping and deleting</h2>
          <p className="mt-1">We keep your data until you delete your account. To delete it, open <b>Profile</b> and choose <b>Delete my account</b>. This permanently removes your account and farm details. Public market prices that the app saves are not personal data and are not removed.</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">Limits of the advice</h2>
          <p className="mt-1">Prices are reported market observations, not offers. Profit and income figures are estimates for planning. Scheme details change; confirm with the official website, your bank or the agriculture office before acting.</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">Contact</h2>
          <p className="mt-1">{CONTACT ? <>Questions or requests about your data: <a className="text-emerald-700 font-semibold" href={`mailto:${CONTACT}`}>{CONTACT}</a></> : "Contact details for the AgriSaathi team will be published here before launch."}</p>
        </section>

        <section className="text-xs text-slate-500 border-t border-slate-200 pt-4">
          <p>Data sources: AGMARKNET via data.gov.in (Government of India), Open-Meteo (weather and place search), GeoNames (district locations, CC BY 4.0), government MSP announcements and scheme pages.</p>
        </section>
      </div>
    </div>
  );
}

/** Hindi version of the same notice (kept as a whole page so the legal wording stays coherent). */
function PrivacyHi() {
  return (
    <div className="min-h-screen bg-mesh px-4 py-8 sm:py-12">
      <div className="max-w-2xl mx-auto space-y-6 text-sm text-slate-700 rounded-[2rem] bg-paper border border-slate-200/80 shadow-lift p-6 sm:p-10">
        <Link to={-1} className="inline-flex items-center gap-1 text-emerald-700 font-semibold"><ArrowLeft size={16} /> पीछे</Link>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">गोपनीयता सूचना</h1>
        <p className="text-xs text-slate-500">एग्रीसाथी खेती के फ़ैसलों में मदद करने वाला ऐप है। यह पेज सरल भाषा में बताता है कि हम क्या जानकारी रखते हैं और क्यों।</p>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">हम क्या रखते हैं</h2>
          <ul className="list-disc pl-5 space-y-1 mt-1">
            <li>आपका नाम, फ़ोन नंबर और पासवर्ड। पासवर्ड सिर्फ़ बदले हुए (हैश) रूप में रखा जाता है, उसे वापस पढ़ा नहीं जा सकता।</li>
            <li>आपके खेत की जानकारी: राज्य, ज़िला, गाँव या कस्बा, लोकेशन (सिर्फ़ तब जब आप जगह चुनें या फ़ोन की लोकेशन दें), ज़मीन का रकबा, मिट्टी, पानी और सिंचाई, पिछली फसलें, और सालाना आमदनी का दायरा अगर आप बताना चाहें।</li>
            <li>आपकी चुनी हुई भाषा।</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">क्यों</h2>
          <p className="mt-1">आपको लॉग इन कराने और आपके खेत के हिसाब से फसल सुझाव, पास की मंडियों के भाव, मौसम की सलाह, दूसरी आमदनी के विकल्प और योजनाओं की जानकारी दिखाने के लिए।</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">और कौन जानकारी देखता है</h2>
          <ul className="list-disc pl-5 space-y-1 mt-1">
            <li>मौसम और जगह खोजने के लिए Open-Meteo का इस्तेमाल होता है। आपका ब्राउज़र आपके लिखे जगह के नाम और आपके खेत की लोकेशन Open-Meteo को भेजता है ताकि मौसम और खोज के नतीजे मिल सकें।</li>
            <li>मंडी भाव data.gov.in पर सरकार के एगमार्कनेट डेटा से आते हैं। हमारा सर्वर सिर्फ़ फसल और ज़िले के हिसाब से भाव माँगता है; आपकी कोई निजी जानकारी नहीं भेजी जाती।</li>
            <li>हम आपकी जानकारी नहीं बेचते और विज्ञापन नहीं दिखाते।</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">जानकारी कब तक रहती है और कैसे हटाएँ</h2>
          <p className="mt-1">जब तक आप अपना खाता नहीं हटाते, हम आपकी जानकारी रखते हैं। हटाने के लिए <b>प्रोफ़ाइल</b> खोलें और <b>मेरा खाता हटाएँ</b> चुनें। इससे आपका खाता और खेत की जानकारी हमेशा के लिए हट जाती है। ऐप जो सार्वजनिक मंडी भाव सहेजता है वे निजी जानकारी नहीं हैं और नहीं हटते।</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">सलाह की सीमाएँ</h2>
          <p className="mt-1">भाव मंडियों में दर्ज किए गए भाव हैं, खरीद का वादा नहीं। मुनाफ़े और आमदनी के आँकड़े योजना के लिए अनुमान हैं। योजनाओं की जानकारी बदलती रहती है; कोई कदम उठाने से पहले सरकारी वेबसाइट, अपने बैंक या कृषि कार्यालय से पक्का कर लें।</p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-slate-900">संपर्क</h2>
          <p className="mt-1">{CONTACT ? <>अपनी जानकारी से जुड़े सवाल या अनुरोध: <a className="text-emerald-700 font-semibold" href={`mailto:${CONTACT}`}>{CONTACT}</a></> : "एग्रीसाथी टीम से संपर्क की जानकारी लॉन्च से पहले यहाँ दी जाएगी।"}</p>
        </section>

        <section className="text-xs text-slate-500 border-t border-slate-200 pt-4">
          <p>डेटा स्रोत: data.gov.in के ज़रिए एगमार्कनेट (भारत सरकार), Open-Meteo (मौसम और जगह खोज), GeoNames (ज़िलों की लोकेशन, CC BY 4.0), सरकारी MSP घोषणाएँ और योजनाओं के पेज।</p>
        </section>
      </div>
    </div>
  );
}
