// Onboarding + Login screen strings.
//
// Shape required by the i18n loader:
//   export const onboarding = { en: { 'key': '...' }, hi: { 'key': '...' } }
// The `en` and `hi` objects MUST contain the IDENTICAL set of keys — a
// missing key on either side is a bug. Sub-namespaces:
//   onboarding.*  → Onboarding.jsx (3-step welcome flow)
//   login.*       → Login.jsx (kept here per the single-module convention)
//
// Placeholders use {name} / {n} / {place} / {country} / {signal} / {km} /
// {city} tokens, filled at call time via t('key', { ... }).
export const onboarding = {
  en: {
    // ── Shared ────────────────────────────────────────────────────────────
    'onboarding.pageTitle': 'Welcome',
    'onboarding.next': 'Next →',

    // ── Step 1 — Name ─────────────────────────────────────────────────────
    'onboarding.step1.heading': 'Care for your plants, better',
    'onboarding.step1.subtitle': "India's first plant care app built for Indian soil, Indian seasons and Indian homes",
    'onboarding.step1.nameLabel': 'Your name',
    'onboarding.step1.namePlaceholder': 'e.g. Priya',

    // ── Step 2 — City / location ──────────────────────────────────────────
    'onboarding.step2.heading': 'Where do you grow?',
    'onboarding.step2.subtitle': "We'll tailor care tips to your local climate",
    'onboarding.step2.cityLabel': 'Your city',
    'onboarding.step2.cityPlaceholder': 'Search city…',
    'onboarding.step2.noMatches': 'No matching cities — try one of these:',
    'onboarding.step2.useGps': '📍 Use current location (GPS)',
    'onboarding.step2.addCustom': '+ Add "{name}" as custom city',
    'onboarding.step2.addCustomHint': "Saved without climate zone — care tips won't be tailored.",
    'onboarding.step2.detecting': '⏳ Detecting location…',
    'onboarding.step2.useMyLocation': '📍 Use my location',

    // ── Step 2 — GPS confirmation card ────────────────────────────────────
    'onboarding.location.detectedLabel': '📍 Detected location',
    'onboarding.location.areaPlaceholder': 'Your area name',
    'onboarding.location.fallbackName': 'My location',
    'onboarding.location.renameHint': 'Tap to rename if the auto-detected name is wrong',
    'onboarding.location.viaSignal': 'via {signal}',
    'onboarding.location.ipAgreed': '✓ IP-based check agreed (within {km} km)',
    'onboarding.location.ipUnknown': 'unknown',
    'onboarding.location.ipCheck': 'IP-based check: {city} ({km} km away)',
    'onboarding.location.ipUnavailablePrefix': 'IP-based cross-check unavailable — your IP traces to',
    'onboarding.location.ipUnavailableSuffix': '(likely VPN or ISP egress). If GPS looks wrong, type your city manually.',
    'onboarding.location.disagreeTitle': '⚠️ Two detections disagreed by {km} km',
    'onboarding.location.disagreeBodyPrefix': 'IP-based detection found',
    'onboarding.location.disagreeBodySuffix': "instead. WiFi-based GPS can be wrong on desktop — if you're actually closer to that, switch.",
    'onboarding.location.useInstead': 'Use {signal} instead → {place}',
    'onboarding.location.signalGps': 'GPS/WiFi',
    'onboarding.location.signalIp': 'IP',
    'onboarding.location.signalIpBased': 'IP-based',
    'onboarding.location.nearestAnchor': 'Nearest known location: {name} ({km} km away). If this seems wrong, choose manually.',
    'onboarding.location.confirm': 'Haan, yahi hai ✓',
    'onboarding.location.chooseManually': 'Manually choose karna hai',
    'onboarding.location.retryGps': 'GPS phir se try karein',
    'onboarding.location.zoneUpTo': '· up to {temp}°C',

    // ── Step 3 — Plants ───────────────────────────────────────────────────
    'onboarding.step3.heading': 'What do you grow?',
    'onboarding.step3.subtitle': 'Select your plants — you can add more later',
    'onboarding.step3.skip': 'Skip',
    'onboarding.step3.done': 'Done ✓',

    // ── Location errors / toasts ──────────────────────────────────────────
    'onboarding.errors.notSupported': 'Location not supported on this device',
    'onboarding.errors.gpsFailed': 'Hum aapki location detect nahi kar paye. Please type your city manually.',
    'onboarding.errors.detectFailed': 'Could not detect location. Please type your city.',
    'onboarding.errors.accessDenied': 'Location access denied. Please type your city.',

    // ── Login (Login.jsx) ─────────────────────────────────────────────────
    'login.pageTitle': 'Sign In',
    'login.heading': 'Welcome back',
    'login.headingRegister': 'Create your account',
    'login.subtitle': 'Sign in to sync your garden across devices',
    'login.subtitleRegister': 'Save your garden and access it from any device',
    'login.tabSignIn': 'Sign In',
    'login.tabCreateAccount': 'Create Account',
    'login.emailLabel': 'Email',
    'login.emailPlaceholder': 'Email',
    'login.passwordLabel': 'Password',
    'login.passwordPlaceholder': 'Password (min 6 characters)',
    'login.signIn': 'Sign In',
    'login.createAccount': 'Create Account',
    'login.busy': 'Please wait…',
    'login.continueAsGuest': 'Continue as guest',
    'login.guestNote': 'Login is optional. Without it your garden stays on this device only.',
    'login.errorInvalidEmail': 'Enter a valid email address',
    'login.errorPasswordShort': 'Password must be at least 6 characters',
    'login.errorGeneric': 'Something went wrong',
    'login.errorInvalid': 'Invalid email or password',
  },
  hi: {
    // ── Shared ────────────────────────────────────────────────────────────
    'onboarding.pageTitle': 'स्वागत है',
    'onboarding.next': 'आगे →',

    // ── Step 1 — Name ─────────────────────────────────────────────────────
    'onboarding.step1.heading': 'अपने पौधों की बेहतर देखभाल करें',
    'onboarding.step1.subtitle': 'भारत का पहला पौध-देखभाल ऐप, जो भारतीय मिट्टी, भारतीय मौसम और भारतीय घरों के लिए बना है',
    'onboarding.step1.nameLabel': 'आपका नाम',
    'onboarding.step1.namePlaceholder': 'जैसे प्रिया',

    // ── Step 2 — City / location ──────────────────────────────────────────
    'onboarding.step2.heading': 'आप कहाँ पौधे उगाते हैं?',
    'onboarding.step2.subtitle': 'हम आपकी स्थानीय जलवायु के अनुसार देखभाल के सुझाव देंगे',
    'onboarding.step2.cityLabel': 'आपका शहर',
    'onboarding.step2.cityPlaceholder': 'शहर खोजें…',
    'onboarding.step2.noMatches': 'कोई मिलता-जुलता शहर नहीं — इनमें से कोई आज़माएँ:',
    'onboarding.step2.useGps': '📍 मौजूदा जगह इस्तेमाल करें (GPS)',
    'onboarding.step2.addCustom': '+ "{name}" को अपने शहर के रूप में जोड़ें',
    'onboarding.step2.addCustomHint': 'जलवायु ज़ोन के बिना सहेजा गया — देखभाल के सुझाव अनुकूलित नहीं होंगे।',
    'onboarding.step2.detecting': '⏳ जगह का पता लगाया जा रहा है…',
    'onboarding.step2.useMyLocation': '📍 मेरी जगह इस्तेमाल करें',

    // ── Step 2 — GPS confirmation card ────────────────────────────────────
    'onboarding.location.detectedLabel': '📍 पता लगाई गई जगह',
    'onboarding.location.areaPlaceholder': 'आपके इलाके का नाम',
    'onboarding.location.fallbackName': 'मेरी जगह',
    'onboarding.location.renameHint': 'अगर अपने-आप पता लगाया गया नाम गलत है तो बदलने के लिए टैप करें',
    'onboarding.location.viaSignal': '{signal} से',
    'onboarding.location.ipAgreed': '✓ IP-आधारित जाँच सहमत है ({km} किमी के भीतर)',
    'onboarding.location.ipUnknown': 'अज्ञात',
    'onboarding.location.ipCheck': 'IP-आधारित जाँच: {city} ({km} किमी दूर)',
    'onboarding.location.ipUnavailablePrefix': 'IP-आधारित जाँच उपलब्ध नहीं — आपका IP यहाँ तक जाता है',
    'onboarding.location.ipUnavailableSuffix': '(शायद VPN या ISP की वजह से)। अगर GPS गलत लगे, तो अपना शहर खुद टाइप करें।',
    'onboarding.location.disagreeTitle': '⚠️ दो जाँचों में {km} किमी का अंतर मिला',
    'onboarding.location.disagreeBodyPrefix': 'IP-आधारित जाँच में मिला',
    'onboarding.location.disagreeBodySuffix': 'इसके बजाय। डेस्कटॉप पर WiFi-आधारित GPS गलत हो सकता है — अगर आप उसके ज़्यादा करीब हैं, तो बदल लें।',
    'onboarding.location.useInstead': 'इसके बजाय {signal} इस्तेमाल करें → {place}',
    'onboarding.location.signalGps': 'GPS/WiFi',
    'onboarding.location.signalIp': 'IP',
    'onboarding.location.signalIpBased': 'IP-आधारित',
    'onboarding.location.nearestAnchor': 'सबसे नज़दीकी ज्ञात जगह: {name} ({km} किमी दूर)। अगर यह गलत लगे, तो खुद चुनें।',
    'onboarding.location.confirm': 'हाँ, यही है ✓',
    'onboarding.location.chooseManually': 'खुद चुनना है',
    'onboarding.location.retryGps': 'GPS फिर से आज़माएँ',
    'onboarding.location.zoneUpTo': '· {temp}°C तक',

    // ── Step 3 — Plants ───────────────────────────────────────────────────
    'onboarding.step3.heading': 'आप क्या उगाते हैं?',
    'onboarding.step3.subtitle': 'अपने पौधे चुनें — आप बाद में और जोड़ सकते हैं',
    'onboarding.step3.skip': 'छोड़ें',
    'onboarding.step3.done': 'हो गया ✓',

    // ── Location errors / toasts ──────────────────────────────────────────
    'onboarding.errors.notSupported': 'इस डिवाइस पर जगह की सुविधा उपलब्ध नहीं है',
    'onboarding.errors.gpsFailed': 'हम आपकी जगह का पता नहीं लगा पाए। कृपया अपना शहर खुद टाइप करें।',
    'onboarding.errors.detectFailed': 'जगह का पता नहीं लगा सके। कृपया अपना शहर टाइप करें।',
    'onboarding.errors.accessDenied': 'जगह की अनुमति नहीं मिली। कृपया अपना शहर टाइप करें।',

    // ── Login (Login.jsx) ─────────────────────────────────────────────────
    'login.pageTitle': 'साइन इन',
    'login.heading': 'वापसी पर स्वागत है',
    'login.headingRegister': 'अपना खाता बनाएँ',
    'login.subtitle': 'अपने बगीचे को सभी डिवाइस पर सिंक करने के लिए साइन इन करें',
    'login.subtitleRegister': 'अपना बगीचा सहेजें और किसी भी डिवाइस से देखें',
    'login.tabSignIn': 'साइन इन',
    'login.tabCreateAccount': 'खाता बनाएँ',
    'login.emailLabel': 'ईमेल',
    'login.emailPlaceholder': 'ईमेल',
    'login.passwordLabel': 'पासवर्ड',
    'login.passwordPlaceholder': 'पासवर्ड (कम से कम 6 अक्षर)',
    'login.signIn': 'साइन इन',
    'login.createAccount': 'खाता बनाएँ',
    'login.busy': 'कृपया प्रतीक्षा करें…',
    'login.continueAsGuest': 'मेहमान के रूप में जारी रखें',
    'login.guestNote': 'साइन इन वैकल्पिक है। इसके बिना आपका बगीचा सिर्फ़ इसी डिवाइस पर रहेगा।',
    'login.errorInvalidEmail': 'मान्य ईमेल पता डालें',
    'login.errorPasswordShort': 'पासवर्ड कम से कम 6 अक्षर का होना चाहिए',
    'login.errorGeneric': 'कुछ गलत हो गया',
    'login.errorInvalid': 'गलत ईमेल या पासवर्ड',
  },
}
