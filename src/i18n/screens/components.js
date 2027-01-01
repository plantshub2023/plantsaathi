// PlantSaathi i18n — shared "components" dictionary.
//
// Static UI strings for the reusable components under ../../components:
//   - NotificationBell.jsx    → notif.*
//   - CareCalendar.jsx        → calendar.*
//   - AddLocationSheet.jsx    → addlocation.*
//   - FertilizerSchedule.jsx  → fertschedule.*
//   - SoilMixChart.jsx        → soilmix.*
//   - HealthScoreDonut.jsx    → health.*
//
// (PlantCard.jsx and ZonePill.jsx are placeholder stubs with no user-visible
// copy, so they carry no keys here.)
//
// Same flat key → string shape as ../strings.js. `en` and `hi` MUST carry the
// identical set of keys. Data values (plant / location / ingredient names,
// zone codes, anything from props) stay out of here. Reminder type names reuse
// the global reminder.* keys, so notif.due / health rows interpolate them.
//
// Interpolation: {n}, {type} placeholders, filled via t(key, { n }).

export const components = {
  en: {
    // ── NotificationBell ───────────────────────────────────────────
    'notif.aria':            'Notifications',
    'notif.ariaDue':         'Notifications ({n} due)',
    'notif.title':           '🔔 Care reminders',
    'notif.allCaught':       'All caught up! Nothing due right now.',
    'notif.tasksDueOne':     '{n} task due across your garden',
    'notif.tasksDueMany':    '{n} tasks due across your garden',
    'notif.emptyBody':       'Your plants are all happy.',
    'notif.due':             '{type} due',
    'notif.done':            'Done ✓',

    // ── CareCalendar ───────────────────────────────────────────────
    'calendar.title':        'Care calendar',
    'calendar.close':        'Close',
    'calendar.prevMonth':    'Previous month',
    'calendar.nextMonth':    'Next month',
    'calendar.noneThisMonth': 'No plant care recorded this month',
    'calendar.careDaysOne':  '{n} day of plant care this month',
    'calendar.careDaysMany': '{n} days of plant care this month',
    'calendar.month.1':      'January',
    'calendar.month.2':      'February',
    'calendar.month.3':      'March',
    'calendar.month.4':      'April',
    'calendar.month.5':      'May',
    'calendar.month.6':      'June',
    'calendar.month.7':      'July',
    'calendar.month.8':      'August',
    'calendar.month.9':      'September',
    'calendar.month.10':     'October',
    'calendar.month.11':     'November',
    'calendar.month.12':     'December',
    'calendar.dow.0':        'Su',
    'calendar.dow.1':        'Mo',
    'calendar.dow.2':        'Tu',
    'calendar.dow.3':        'We',
    'calendar.dow.4':        'Th',
    'calendar.dow.5':        'Fr',
    'calendar.dow.6':        'Sa',

    // ── AddLocationSheet ───────────────────────────────────────────
    'addlocation.editTitle':     'Edit Location',
    'addlocation.addTitle':      'Add Location',
    'addlocation.close':         'Close',
    'addlocation.category':      'Category',
    'addlocation.name':          'Name',
    'addlocation.namePlaceholder': 'e.g. Raj ka Balcony',
    'addlocation.saveChanges':   'Save Changes',
    'addlocation.saveLocation':  'Save Location',
    'addlocation.deleteLocation': 'Delete this location',
    'addlocation.deleteConfirm': 'Delete "{name}"? Plants in this location won\'t be deleted.',
    'addlocation.cancel':        'Cancel',
    'addlocation.yesDelete':     'Yes, delete',
    'addlocation.cat_living_room':    'Living Room',
    'addlocation.cat_bedroom':        'Bedroom',
    'addlocation.cat_balcony':        'Balcony',
    'addlocation.cat_potted_outdoor': 'Potted Outdoor',
    'addlocation.cat_outdoor':        'Outdoor / On Ground',
    'addlocation.cat_office':         'Office',

    // ── FertilizerSchedule ─────────────────────────────────────────
    'fertschedule.treatmentTitle': '🚨 Treatment Plan',
    'fertschedule.scheduleTitle':  '🧪 Fertilizer Schedule',
    'fertschedule.healthBased':    'Health-based',
    'fertschedule.aiRecommended':  'AI recommended',
    'fertschedule.analysing':      '🔍 Analysing plant health…',
    'fertschedule.notAvailable':   'Fertilizer schedule not available',
    'fertschedule.regenHint':      'Regenerate your Care Plan to get a custom schedule',
    'fertschedule.regenButton':    'Regenerate Care Plan',
    'fertschedule.rolePrimary':    'Primary',
    'fertschedule.roleSupplement': 'Supplement',
    'fertschedule.roleTreatment':  'Treatment',
    'fertschedule.roleRecovery':   'Recovery',

    // ── SoilMixChart ───────────────────────────────────────────────
    'soilmix.notAvailable':  'Soil mix recipe not available',
    'soilmix.regenHint':     'Regenerate your Care Plan to get a custom mix',
    'soilmix.regenButton':   'Regenerate Care Plan',
    'soilmix.title':         '🪣 Soil Mix Recipe',
    'soilmix.aiRecommended': 'AI recommended',
    'soilmix.centerLine1':   'Soil',
    'soilmix.centerLine2':   'Mix',

    // ── HealthScoreDonut ───────────────────────────────────────────
    'health.title':          '💚 Plant Health',
    'health.liveScore':      'Live score',
    'health.factorWatering':  '💧 Watering',
    'health.factorDiagnosis': '🔬 Diagnosis',
    'health.factorTasks':     '✅ Tasks',
    'health.factorLastCare':  '📅 Last care',
  },

  hi: {
    // ── NotificationBell ───────────────────────────────────────────
    'notif.aria':            'नोटिफिकेशन',
    'notif.ariaDue':         'नोटिफिकेशन ({n} देय)',
    'notif.title':           '🔔 देखभाल रिमाइंडर',
    'notif.allCaught':       'सब हो गया! अभी कुछ देय नहीं।',
    'notif.tasksDueOne':     'आपके बगीचे में {n} काम देय',
    'notif.tasksDueMany':    'आपके बगीचे में {n} काम देय',
    'notif.emptyBody':       'आपके सभी पौधे खुश हैं।',
    'notif.due':             '{type} देय',
    'notif.done':            'हो गया ✓',

    // ── CareCalendar ───────────────────────────────────────────────
    'calendar.title':        'देखभाल कैलेंडर',
    'calendar.close':        'बंद करें',
    'calendar.prevMonth':    'पिछला महीना',
    'calendar.nextMonth':    'अगला महीना',
    'calendar.noneThisMonth': 'इस महीने कोई पौधा देखभाल दर्ज नहीं',
    'calendar.careDaysOne':  'इस महीने {n} दिन पौधों की देखभाल',
    'calendar.careDaysMany': 'इस महीने {n} दिन पौधों की देखभाल',
    'calendar.month.1':      'जनवरी',
    'calendar.month.2':      'फ़रवरी',
    'calendar.month.3':      'मार्च',
    'calendar.month.4':      'अप्रैल',
    'calendar.month.5':      'मई',
    'calendar.month.6':      'जून',
    'calendar.month.7':      'जुलाई',
    'calendar.month.8':      'अगस्त',
    'calendar.month.9':      'सितंबर',
    'calendar.month.10':     'अक्टूबर',
    'calendar.month.11':     'नवंबर',
    'calendar.month.12':     'दिसंबर',
    'calendar.dow.0':        'र',
    'calendar.dow.1':        'सो',
    'calendar.dow.2':        'मं',
    'calendar.dow.3':        'बु',
    'calendar.dow.4':        'गु',
    'calendar.dow.5':        'शु',
    'calendar.dow.6':        'श',

    // ── AddLocationSheet ───────────────────────────────────────────
    'addlocation.editTitle':     'जगह बदलें',
    'addlocation.addTitle':      'जगह जोड़ें',
    'addlocation.close':         'बंद करें',
    'addlocation.category':      'श्रेणी',
    'addlocation.name':          'नाम',
    'addlocation.namePlaceholder': 'जैसे राज का बालकनी',
    'addlocation.saveChanges':   'बदलाव सहेजें',
    'addlocation.saveLocation':  'जगह सहेजें',
    'addlocation.deleteLocation': 'इस जगह को हटाएँ',
    'addlocation.deleteConfirm': '"{name}" हटाएँ? इस जगह के पौधे नहीं हटेंगे।',
    'addlocation.cancel':        'रद्द करें',
    'addlocation.yesDelete':     'हाँ, हटाएँ',
    'addlocation.cat_living_room':    'बैठक',
    'addlocation.cat_bedroom':        'शयनकक्ष',
    'addlocation.cat_balcony':        'बालकनी',
    'addlocation.cat_potted_outdoor': 'गमले में बाहर',
    'addlocation.cat_outdoor':        'बाहर / ज़मीन पर',
    'addlocation.cat_office':         'दफ़्तर',

    // ── FertilizerSchedule ─────────────────────────────────────────
    'fertschedule.treatmentTitle': '🚨 उपचार योजना',
    'fertschedule.scheduleTitle':  '🧪 खाद कार्यक्रम',
    'fertschedule.healthBased':    'सेहत आधारित',
    'fertschedule.aiRecommended':  'AI सुझाया',
    'fertschedule.analysing':      '🔍 पौधे की सेहत जाँची जा रही है…',
    'fertschedule.notAvailable':   'खाद कार्यक्रम उपलब्ध नहीं',
    'fertschedule.regenHint':      'कस्टम कार्यक्रम पाने के लिए अपनी देखभाल योजना दोबारा बनाएँ',
    'fertschedule.regenButton':    'देखभाल योजना दोबारा बनाएँ',
    'fertschedule.rolePrimary':    'मुख्य',
    'fertschedule.roleSupplement': 'पूरक',
    'fertschedule.roleTreatment':  'उपचार',
    'fertschedule.roleRecovery':   'सुधार',

    // ── SoilMixChart ───────────────────────────────────────────────
    'soilmix.notAvailable':  'मिट्टी का मिश्रण नुस्खा उपलब्ध नहीं',
    'soilmix.regenHint':     'कस्टम मिश्रण पाने के लिए अपनी देखभाल योजना दोबारा बनाएँ',
    'soilmix.regenButton':   'देखभाल योजना दोबारा बनाएँ',
    'soilmix.title':         '🪣 मिट्टी मिश्रण नुस्खा',
    'soilmix.aiRecommended': 'AI सुझाया',
    'soilmix.centerLine1':   'मिट्टी',
    'soilmix.centerLine2':   'मिश्रण',

    // ── HealthScoreDonut ───────────────────────────────────────────
    'health.title':          '💚 पौधे की सेहत',
    'health.liveScore':      'लाइव स्कोर',
    'health.factorWatering':  '💧 पानी',
    'health.factorDiagnosis': '🔬 जाँच',
    'health.factorTasks':     '✅ काम',
    'health.factorLastCare':  '📅 आख़िरी देखभाल',
  },
}
