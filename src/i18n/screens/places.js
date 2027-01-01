// PlantSaathi i18n — "places" screen dictionary.
//
// Static UI strings for the location / care-plan / plant-families screens:
//   - LocationDetail.jsx  → locationdetail.*
//   - RecommendedPlan.jsx → recommendedplan.*
//   - PlantFamilies.jsx   → plantfamilies.*
//
// Same flat key → string shape as ../strings.js. `en` and `hi` MUST carry
// the identical set of keys. Dynamically generated / AI care-plan text and
// data values (plant names, family names, location names) stay out of here.
//
// Interpolation: {name}, {n}, {q}, {label} placeholders, filled via
// t(key, { name }).

export const places = {
  en: {
    // ── LocationDetail ─────────────────────────────────────────────
    'locationdetail.pageTitle':         'Location',
    'locationdetail.back':              'Back',
    'locationdetail.all':               'All',
    'locationdetail.plantsNoLocation':  'Plants with no location',
    'locationdetail.plantsHere':        'Plants in this location',
    'locationdetail.allAssigned':       'All your plants have been assigned to a location',
    'locationdetail.noPlantsHere':      'No plants here yet — add some below',
    'locationdetail.removePlant':       'Remove {name}',
    'locationdetail.addPlants':         '+ Add plants',
    'locationdetail.cancel':            'Cancel',
    'locationdetail.allAlreadyHere':    'All plants are already in this location',
    'locationdetail.currentlyIn':       'Currently in {name}',
    'locationdetail.deleteLocation':    'Delete this location',
    'locationdetail.deleteConfirm':     'Delete "{name}"? Plants in this location won\'t be deleted.',
    'locationdetail.yesDelete':         'Yes, delete',
    'locationdetail.addToLocation':     'Add to this location',

    // ── RecommendedPlan ────────────────────────────────────────────
    'recommendedplan.pageTitle':        'Care Plan',
    'recommendedplan.pageTitleNamed':   'Care Plan for {name}',
    'recommendedplan.back':             'Back',
    'recommendedplan.generating':       'Generating your plan…',
    'recommendedplan.generatingSub':    'Looking at your zone and current season',
    'recommendedplan.errorTitle':       '⚠️ Couldn’t generate plan',
    'recommendedplan.errorFallback':    'Could not generate care plan. Please try again.',
    'recommendedplan.tryAgain':         'Try again',
    'recommendedplan.skipForNow':       'Skip for now',
    'recommendedplan.heading':          'Care Plan for {name}',
    'recommendedplan.subtitle':         'Review and adjust based on your space',
    'recommendedplan.reminderAria':     '{label} reminder',
    'recommendedplan.every':            'Every',
    'recommendedplan.days':             'days',
    'recommendedplan.setByPlantType':   '🔒 Set by plant type',
    'recommendedplan.bestLocation':     'Best Location',
    'recommendedplan.adaptable':        '🌿 Adaptable to most locations',
    'recommendedplan.saving':           'Saving…',
    'recommendedplan.save':             'Save Care Plan',

    // ── PlantFamilies ──────────────────────────────────────────────
    'plantfamilies.pageTitle':          'Plant Families',
    'plantfamilies.back':               'Back',
    'plantfamilies.header':             '🌱 All Plant Families',
    'plantfamilies.searchPlaceholder':  'Search families…',
    'plantfamilies.familyCount':        '{n} family',
    'plantfamilies.familiesCount':      '{n} families',
    'plantfamilies.noMatch':            'No families match "{q}".',
    'plantfamilies.plantsCount':        '{n} plants',
  },

  hi: {
    // ── LocationDetail ─────────────────────────────────────────────
    'locationdetail.pageTitle':         'जगह',
    'locationdetail.back':              'वापस',
    'locationdetail.all':               'सभी',
    'locationdetail.plantsNoLocation':  'बिना जगह वाले पौधे',
    'locationdetail.plantsHere':        'इस जगह के पौधे',
    'locationdetail.allAssigned':       'आपके सभी पौधे किसी न किसी जगह पर लगा दिए गए हैं',
    'locationdetail.noPlantsHere':      'यहाँ कोई पौधा नहीं — नीचे से कुछ जोड़ें',
    'locationdetail.removePlant':       '{name} हटाएँ',
    'locationdetail.addPlants':         '+ पौधे जोड़ें',
    'locationdetail.cancel':            'रद्द करें',
    'locationdetail.allAlreadyHere':    'सभी पौधे पहले से ही इस जगह पर हैं',
    'locationdetail.currentlyIn':       'अभी {name} में',
    'locationdetail.deleteLocation':    'इस जगह को हटाएँ',
    'locationdetail.deleteConfirm':     '"{name}" हटाएँ? इस जगह के पौधे नहीं हटेंगे।',
    'locationdetail.yesDelete':         'हाँ, हटाएँ',
    'locationdetail.addToLocation':     'इस जगह में जोड़ें',

    // ── RecommendedPlan ────────────────────────────────────────────
    'recommendedplan.pageTitle':        'देखभाल योजना',
    'recommendedplan.pageTitleNamed':   '{name} के लिए देखभाल योजना',
    'recommendedplan.back':             'वापस',
    'recommendedplan.generating':       'आपकी योजना बनाई जा रही है…',
    'recommendedplan.generatingSub':    'आपके क्षेत्र और मौजूदा मौसम को देखते हुए',
    'recommendedplan.errorTitle':       '⚠️ योजना नहीं बन सकी',
    'recommendedplan.errorFallback':    'देखभाल योजना नहीं बन सकी। कृपया दोबारा कोशिश करें।',
    'recommendedplan.tryAgain':         'दोबारा कोशिश करें',
    'recommendedplan.skipForNow':       'अभी छोड़ें',
    'recommendedplan.heading':          '{name} के लिए देखभाल योजना',
    'recommendedplan.subtitle':         'अपनी जगह के अनुसार देखें और बदलें',
    'recommendedplan.reminderAria':     '{label} रिमाइंडर',
    'recommendedplan.every':            'हर',
    'recommendedplan.days':             'दिन',
    'recommendedplan.setByPlantType':   '🔒 पौधे के प्रकार के अनुसार',
    'recommendedplan.bestLocation':     'सबसे अच्छी जगह',
    'recommendedplan.adaptable':        '🌿 ज़्यादातर जगहों के अनुकूल',
    'recommendedplan.saving':           'सहेजा जा रहा है…',
    'recommendedplan.save':             'देखभाल योजना सहेजें',

    // ── PlantFamilies ──────────────────────────────────────────────
    'plantfamilies.pageTitle':          'पौधा परिवार',
    'plantfamilies.back':               'वापस',
    'plantfamilies.header':             '🌱 सभी पौधा परिवार',
    'plantfamilies.searchPlaceholder':  'परिवार खोजें…',
    'plantfamilies.familyCount':        '{n} परिवार',
    'plantfamilies.familiesCount':      '{n} परिवार',
    'plantfamilies.noMatch':            '"{q}" से मेल खाता कोई परिवार नहीं।',
    'plantfamilies.plantsCount':        '{n} पौधे',
  },
}
