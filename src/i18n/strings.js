// PlantSaathi i18n dictionaries.
//
// Lightweight, no library — a flat key → string map per language. Keys
// use dot notation grouped by screen. Hindi (hi) covers the static UI
// chrome (nav, buttons, labels, headers, empty states). Dynamically
// generated content (AI care tips, seasonal-tip bodies, climate-zone
// descriptions) stays English for now and is tracked as a later pass.
//
// Any key missing from a language falls back to English (see t() in
// ./index.jsx), so a partial translation never shows a blank or crashes.
//
// Interpolation: use {name} placeholders, filled via t(key, { name }).
//
// Per-screen dictionaries live in ./screens/*.js (one module per screen
// group) and are merged into the base tables at the bottom of this file.

import { caretips }   from './screens/caretips.js'
import { places }     from './screens/places.js'
import { addhome }    from './screens/addhome.js'
import { aipages }    from './screens/aipages.js'
import { browse }     from './screens/browse.js'
import { onboarding } from './screens/onboarding.js'
import { components } from './screens/components.js'
import { funnel }     from './screens/funnel.js'
import { lightmeter } from './screens/lightmeter.js'
import { community }  from './screens/community.js'

export const DEFAULT_LANG = 'en'

// Shown in the language switcher. `native` is what the user sees.
export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi',   native: 'हिंदी'   },
]

export const STRINGS = {
  en: {
    // ── Bottom navigation ──────────────────────────────────────────
    'nav.home':     'Home',
    'nav.garden':   'Garden',
    'nav.diagnose': 'Diagnose',
    'nav.identify': 'Identify',
    'nav.learn':    'Learn',
    'nav.discovery': 'Discover',
    'nav.profile':  'Profile',
    'scan.title':        'Scan a plant',
    'scan.subtitle':     'What would you like to do?',
    'scan.identify':     'Identify a plant',
    'scan.identifySub':  'Point your camera at any plant',
    'scan.diagnose':     'Diagnose a problem',
    'scan.diagnoseSub':  'Check leaves for pests or disease',
    'scan.cancel':       'Cancel',

    // ── Common ─────────────────────────────────────────────────────
    'common.cancel': 'Cancel',

    // ── Reminder type labels ───────────────────────────────────────
    'reminder.watering':    'Watering',
    'reminder.misting':     'Misting',
    'reminder.fertilizing': 'Fertilizing',
    'reminder.rotating':    'Rotating',
    'reminder.pruning':     'Pruning',
    'reminder.repotting':   'Repotting',

    // ── Garden (home) ──────────────────────────────────────────────
    'garden.goodMorning':   'Good morning',
    'garden.goodAfternoon': 'Good afternoon',
    'garden.goodEvening':   'Good evening',
    'garden.titleSuffix':   '’s garden',
    'garden.streak':        '{n}-day streak',
    'garden.feelsLike':     'Feels like {temp}°C',
    'garden.humidity':      'Humidity {value}%',
    'garden.wind':          'Wind {value} km/h',
    'garden.clouds':        'Clouds {value}%',
    'garden.next3Days':     'Next 3 days',
    'garden.tasksToday':    'tasks today',
    'garden.plant':         'plant',
    'garden.plants':        'plants',
    'garden.dayTogether':   'day together',
    'garden.daysTogether':  'days together',
    'garden.seasonalTip':   'Seasonal tip',
    'garden.myLocations':   'My Locations',
    'garden.addLocation':   'Add location',
    'garden.all':           'All',
    'garden.myPlants':      'My plants',
    'garden.gardenHealth':  'Garden health',
    'garden.myGarden':      'My Garden',
    'garden.chipThirsty':   'Thirsty',
    'garden.chipHealthy':   'Healthy',
    'garden.statusSoon':    'Soon',
    'garden.thirstyOne':    '{n} plant is thirsty',
    'garden.thirstyMany':   '{n} plants are thirsty',
    'garden.waterBtn':      'Water',
    'garden.waterNow':      'Water now',
    'garden.waterTomorrow': 'Water tomorrow',
    'garden.waterInDays':   'Water in {n} days',
    // ── Saathi companion block — lives on the Garden screen ──────────────
    'saathi.greeting':      'Namaste',
    'saathi.gardenToday':   'Your garden, today',
    'saathi.streakDays':    '{n} days',
    'saathi.name':          'SAATHI',
    'saathi.sub':           'your plant companion',
    'saathi.thirstyOne':    '{name} needs water today. Shall we tend to it?',
    'saathi.thirstyMany':   '{n} plants need water today. Shall we tend to them?',
    'saathi.happy':         'Everything looks happy today — your garden is in good shape.',
    'saathi.empty':         'Add your first plant and I will handle the reminders.',
    'saathi.startCare':     'Start care',
    'saathi.addPlant':      'Add a plant',
    'saathi.later':         'Later',
    'saathi.gardenHealth':  'Garden health',
    'saathi.healthNote':    'Across {n} plants in your garden.',
    'saathi.tipOfDay':      'TIP OF THE DAY',
    'saathi.suggWater':     'Water {name}',
    'saathi.suggIdentify':  'Identify a plant',
    'saathi.suggDiagnose':  'Check a problem',
    'saathi.suggLight':     'Find a sunny spot',
    'saathi.suggFinder':    'Find your plant',
    // ── Home (browse) header ─────────────────────────────────────────────
    'home.greeting':        'Namaste',
    'home.findNext':        'Find your next plant',
    'garden.emptyTitle':    'Your garden is empty',
    'garden.emptySubtitle': 'Add your first plant to get started',
    'garden.addPlant':      'Add a plant',
    'garden.notWateredYet': 'Not watered yet',
    'garden.wateredToday':  'Watered today',
    'garden.dayAgo':        '1 day ago',
    'garden.daysAgo':       '{n} days ago',
    'garden.betterIn':      'Better in {place}',
    'garden.reminderDue':   '1 reminder due',
    'garden.remindersDue':  '{n} reminders due',
    'garden.markDone':      'Mark {label} done',
    'garden.todaysTasks':         'Today’s Tasks',
    'garden.allCaughtUp':         'All caught up!',
    'garden.noRemindersToday':    'No reminders due today',
    'garden.remindersAcrossOne':  '{n} reminder due across your garden',
    'garden.remindersAcrossMany': '{n} reminders due across your garden',
    'garden.done':                'Done ✓',

    // ── Profile ────────────────────────────────────────────────────
    'profile.title':           'My Profile',
    'profile.myWishlist':      'My Wishlist',
    'profile.signedIn':        'Signed in · synced ☁️',
    'profile.signOut':         'Sign out',
    'profile.signInToSync':    'Sign in to sync your garden',
    'profile.careReminders':   'Care reminders',
    'profile.pushSignInFirst': 'Sign in first to get reminder notifications',
    'profile.pushBlocked':     'Blocked in browser settings — allow notifications for plantsaathi.com',
    'profile.pushOn':          'On — we’ll notify you when plants need care',
    'profile.pushOff':         'Get notified when watering / fertilizing is due',
    'profile.updateLocation':  'Update Location',
    'profile.totalPlants':     'Total plants',
    'profile.wateredToday':    'Watered today',
    'profile.daysTogether':    'Days together',

    // Gamification
    'profile.plantParent': 'Plant Parent',
    'profile.xpEarned':    '{n} XP earned',
    'profile.streak':      '{n}-day streak',
    'profile.xpToLevel':   '{a} / {b} XP to Level {lvl}',
    'profile.badges':      'Badges · {earned}/{total}',

    // My plants
    'profile.myPlants':    'My plants',
    'profile.noPlantsYet': 'No plants yet — add one from the Garden tab 🌿',

    // Climate zone
    'profile.climateZone':   'Your climate zone',
    'profile.peakTempLine':  'Peak temperature: {temp}°C',
    'profile.zoneWatering':  '💧 Watering',
    'profile.zoneHumidity':  '🌫️ Humidity',
    'profile.zoneMonsoon':   '🌧️ Monsoon',
    'profile.zonePeakHeat':  '🌡️ Peak heat',
    'profile.bestPlants':    '✅ Best plants for your zone',
    'profile.plantsToAvoid': '⚠️ Plants to avoid',

    // About
    'profile.about':       'About',
    'profile.madeWith':    'Made with ❤️ for Indian plant lovers',
    'profile.dataFrom':    'Data from PlantsHub',

    // Settings / language
    'profile.language':    'Language',

    // Update-location sheet
    'profile.sheetTitle':         'Update Location',
    'profile.sheetSubtitle':      'Choose how you’d like to update your city',
    'profile.useGps':             'Use my GPS',
    'profile.useGpsSub':          'Detect from your current location',
    'profile.typeManually':       'Type city manually',
    'profile.typeManuallySub':    'Search from 400+ Indian cities',
    'profile.detectionWrong':     'Detection wrong? Clear cache & retry GPS',
    'profile.detectionWrongSub':  'Wipes saved location, forces fresh detection',

    // ── Level names (Plant Parent tiers) ───────────────────────────
    'level.1': 'Seedling',
    'level.2': 'Sprout',
    'level.3': 'Gardener',
    'level.4': 'Green Thumb',
    'level.5': 'Plant Whisperer',
    'level.6': 'Garden Guru',
    'level.7': 'Botanist',
    'level.8': 'Master Mali',

    // ── Badge labels ───────────────────────────────────────────────
    'badge.first_plant':  'First Plant',
    'badge.five_plants':  'Green Thumb',
    'badge.ten_plants':   'Plant Collector',
    'badge.first_care':   'First Care',
    'badge.streak_7':     '7-Day Streak',
    'badge.streak_30':    '30-Day Streak',
    'badge.doctor':       'Plant Doctor',
    'badge.photographer': 'Plant Photographer',
  },

  hi: {
    // ── Bottom navigation ──────────────────────────────────────────
    'nav.home':     'होम',
    'nav.garden':   'बगीचा',
    'nav.diagnose': 'जाँच',
    'nav.identify': 'पहचानें',
    'nav.learn':    'सीखें',
    'nav.discovery': 'खोज',
    'nav.profile':  'प्रोफ़ाइल',
    'scan.title':        'पौधा स्कैन करें',
    'scan.subtitle':     'क्या करना चाहते हैं?',
    'scan.identify':     'पौधा पहचानें',
    'scan.identifySub':  'कैमरा किसी भी पौधे पर रखें',
    'scan.diagnose':     'बीमारी जाँचें',
    'scan.diagnoseSub':  'पत्तों पर कीड़े या रोग देखें',
    'scan.cancel':       'रद्द करें',

    // ── Common ─────────────────────────────────────────────────────
    'common.cancel': 'रद्द करें',

    // ── Reminder type labels ───────────────────────────────────────
    'reminder.watering':    'पानी देना',
    'reminder.misting':     'छिड़काव',
    'reminder.fertilizing': 'खाद देना',
    'reminder.rotating':    'घुमाना',
    'reminder.pruning':     'छँटाई',
    'reminder.repotting':   'गमला बदलना',

    // ── Garden (home) ──────────────────────────────────────────────
    'garden.goodMorning':   'सुप्रभात',
    'garden.goodAfternoon': 'शुभ दोपहर',
    'garden.goodEvening':   'शुभ संध्या',
    'garden.titleSuffix':   ' का बगीचा',
    'garden.streak':        '{n} दिन लगातार',
    'garden.feelsLike':     'महसूस {temp}°C',
    'garden.humidity':      'नमी {value}%',
    'garden.wind':          'हवा {value} km/h',
    'garden.clouds':        'बादल {value}%',
    'garden.next3Days':     'अगले 3 दिन',
    'garden.tasksToday':    'आज के काम',
    'garden.plant':         'पौधा',
    'garden.plants':        'पौधे',
    'garden.dayTogether':   'दिन साथ',
    'garden.daysTogether':  'दिन साथ',
    'garden.seasonalTip':   'मौसमी सुझाव',
    'garden.myLocations':   'मेरी जगहें',
    'garden.addLocation':   'जगह जोड़ें',
    'garden.all':           'सभी',
    'garden.myPlants':      'मेरे पौधे',
    'garden.emptyTitle':    'आपका बगीचा खाली है',
    'garden.emptySubtitle': 'शुरू करने के लिए अपना पहला पौधा जोड़ें',
    'garden.addPlant':      'पौधा जोड़ें',
    'garden.notWateredYet': 'अभी पानी नहीं दिया',
    'garden.wateredToday':  'आज पानी दिया',
    'garden.dayAgo':        '1 दिन पहले',
    'garden.daysAgo':       '{n} दिन पहले',
    'garden.betterIn':      '{place} में बेहतर',
    'garden.reminderDue':   '1 रिमाइंडर बाकी',
    'garden.remindersDue':  '{n} रिमाइंडर बाकी',
    'garden.markDone':      '{label} पूरा करें',
    'garden.todaysTasks':         'आज के काम',
    'garden.allCaughtUp':         'सब हो गया!',
    'garden.noRemindersToday':    'आज कोई रिमाइंडर बाकी नहीं',
    'garden.remindersAcrossOne':  'आपके बगीचे में {n} रिमाइंडर बाकी',
    'garden.remindersAcrossMany': 'आपके बगीचे में {n} रिमाइंडर बाकी',
    'garden.done':                'हो गया ✓',

    // ── Profile ────────────────────────────────────────────────────
    'profile.title':           'मेरी प्रोफ़ाइल',
    'profile.myWishlist':      'मेरी इच्छा-सूची',
    'profile.signedIn':        'साइन इन · सिंक ☁️',
    'profile.signOut':         'साइन आउट',
    'profile.signInToSync':    'अपना बगीचा सिंक करने के लिए साइन इन करें',
    'profile.careReminders':   'देखभाल रिमाइंडर',
    'profile.pushSignInFirst': 'रिमाइंडर पाने के लिए पहले साइन इन करें',
    'profile.pushBlocked':     'ब्राउज़र सेटिंग में बंद — plantsaathi.com के लिए नोटिफिकेशन चालू करें',
    'profile.pushOn':          'चालू — पौधों को देखभाल चाहिए होने पर हम बताएँगे',
    'profile.pushOff':         'पानी / खाद देय होने पर सूचना पाएँ',
    'profile.updateLocation':  'जगह बदलें',
    'profile.totalPlants':     'कुल पौधे',
    'profile.wateredToday':    'आज पानी दिया',
    'profile.daysTogether':    'दिन साथ',

    // Gamification
    'profile.plantParent': 'पौधा अभिभावक',
    'profile.xpEarned':    '{n} XP कमाए',
    'profile.streak':      '{n} दिन लगातार',
    'profile.xpToLevel':   'स्तर {lvl} तक {a} / {b} XP',
    'profile.badges':      'बैज · {earned}/{total}',

    // My plants
    'profile.myPlants':    'मेरे पौधे',
    'profile.noPlantsYet': 'अभी कोई पौधा नहीं — गार्डन टैब से एक जोड़ें 🌿',

    // Climate zone
    'profile.climateZone':   'आपका जलवायु क्षेत्र',
    'profile.peakTempLine':  'अधिकतम तापमान: {temp}°C',
    'profile.zoneWatering':  '💧 पानी',
    'profile.zoneHumidity':  '🌫️ नमी',
    'profile.zoneMonsoon':   '🌧️ मानसून',
    'profile.zonePeakHeat':  '🌡️ अधिकतम गर्मी',
    'profile.bestPlants':    '✅ आपके क्षेत्र के लिए बेहतरीन पौधे',
    'profile.plantsToAvoid': '⚠️ बचने योग्य पौधे',

    // About
    'profile.about':       'परिचय',
    'profile.madeWith':    'भारतीय पौधा-प्रेमियों के लिए ❤️ से बनाया',
    'profile.dataFrom':    'PlantsHub से डेटा',

    // Settings / language
    'profile.language':    'भाषा',

    // Update-location sheet
    'profile.sheetTitle':         'जगह बदलें',
    'profile.sheetSubtitle':      'अपना शहर बदलने का तरीका चुनें',
    'profile.useGps':             'मेरा GPS इस्तेमाल करें',
    'profile.useGpsSub':          'आपकी मौजूदा जगह से पता लगाएँ',
    'profile.typeManually':       'शहर खुद टाइप करें',
    'profile.typeManuallySub':    '400+ भारतीय शहरों में खोजें',
    'profile.detectionWrong':     'पता गलत? कैश साफ़ करें और GPS दोबारा आज़माएँ',
    'profile.detectionWrongSub':  'सहेजी गई जगह मिटाकर नई पहचान करें',

    // ── Level names (Plant Parent tiers) ───────────────────────────
    'level.1': 'अंकुर',
    'level.2': 'कोंपल',
    'level.3': 'माली',
    'level.4': 'हरित हस्त',
    'level.5': 'पौधा मर्मज्ञ',
    'level.6': 'बाग़ गुरु',
    'level.7': 'वनस्पतिशास्त्री',
    'level.8': 'महा माली',

    // ── Badge labels ───────────────────────────────────────────────
    'badge.first_plant':  'पहला पौधा',
    'badge.five_plants':  'हरित हस्त',
    'badge.ten_plants':   'पौधा संग्राहक',
    'badge.first_care':   'पहली देखभाल',
    'badge.streak_7':     '7 दिन लगातार',
    'badge.streak_30':    '30 दिन लगातार',
    'badge.doctor':       'पौधा डॉक्टर',
    'badge.photographer': 'पौधा फ़ोटोग्राफ़र',
  },
}

// ── Merge per-screen modules ─────────────────────────────────────────
// Each module is { en: {...}, hi: {...} } with screen-namespaced keys, so
// there are no collisions with the spine keys defined above.
for (const mod of [caretips, places, addhome, aipages, browse, onboarding, components, funnel, lightmeter, community]) {
  Object.assign(STRINGS.en, mod.en)
  Object.assign(STRINGS.hi, mod.hi)
}
