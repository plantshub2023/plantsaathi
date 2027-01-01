// PlantSaathi i18n — CareTips (plant-detail) screen dictionary.
//
// One screen module: a flat `caretips.*` key → string map per language.
// `en` and `hi` MUST hold the identical set of keys (English falls back
// per t() in ../index.jsx, but we keep parity here on purpose).
//
// Reminder type names (Watering, Misting, …) are NOT defined here — they
// live globally as reminder.<type> and are reused via t('reminder.<type>').
//
// AI-generated care-tip / diagnosis bodies and util-produced season notes
// stay in their original language; only the surrounding chrome is keyed.
//
// Interpolation: {name}, {n}, {temp}, {when}, {label}, {unit}, {action}.

export const caretips = {
  en: {
    // ── Header / menu ──────────────────────────────────────────────
    'caretips.pageTitle':       'Plant Care',
    'caretips.menuDeletePlant': '🗑  Delete plant',

    // ── Photo ──────────────────────────────────────────────────────
    'caretips.changePhoto': 'Change photo',
    'caretips.addPhoto':    '📷 Add Photo',

    // ── Plant hero ─────────────────────────────────────────────────
    'caretips.added':    'Added {when}',
    'caretips.recently': 'recently',
    'caretips.zoneUpTo': ' · up to {temp}°C',

    // ── Plant Care Guide ───────────────────────────────────────────
    'caretips.careGuideTitle':   '🌿 Plant Care Guide',
    'caretips.info.soil':        'Soil',
    'caretips.info.sunlight':    'Sunlight',
    'caretips.info.temperature': 'Temperature',
    'caretips.info.humidity':    'Humidity',
    'caretips.info.fertilizer':  'Fertilizer',

    // ── Location row ───────────────────────────────────────────────
    'caretips.change':      'Change',
    'caretips.addLocation': '📍 Add Location',

    // ── Fertilizer / treatment banner ──────────────────────────────
    'caretips.treatmentPlan': '🚨 {label} — showing treatment plan',

    // ── Watering section ───────────────────────────────────────────
    'caretips.wateringSection': '💧 Watering',
    'caretips.status.green':    'Recently watered',
    'caretips.status.amber':    'Due today',
    'caretips.status.red':      'Overdue — needs water',
    'caretips.lastWateredLine': 'Last watered: {label} · every {n} {unit}',
    'caretips.wasBase':         ' (was {n})',
    'caretips.day':             'day',
    'caretips.days':            'days',
    'caretips.waterLabel.never':   'Not watered yet',
    'caretips.waterLabel.today':   'Watered today',
    'caretips.waterLabel.dayAgo':  '1 day ago',
    'caretips.waterLabel.daysAgo': '{n} days ago',
    'caretips.markWatered':       '💧 Mark as watered',
    'caretips.wateredTodayCheck': 'Watered today ✓',

    // ── Other reminders ────────────────────────────────────────────
    'caretips.otherReminders':          'Other reminders',
    'caretips.reminderStatus.off':         'Off',
    'caretips.reminderStatus.dueToday':    'Due today',
    'caretips.reminderStatus.overdueDay':  '{n} day overdue',
    'caretips.reminderStatus.overdueDays': '{n} days overdue',
    'caretips.reminderStatus.inDay':       'in {n} day',
    'caretips.reminderStatus.inDays':      'in {n} days',
    'caretips.enable':            'Enable',
    'caretips.disable':           'Disable',
    'caretips.frequency':         'Frequency',
    'caretips.every':             'Every',
    'caretips.decreaseFrequency': 'Decrease frequency',
    'caretips.increaseFrequency': 'Increase frequency',
    'caretips.lastDone':          'Last done: {when}',
    'caretips.lastDoneText.never':   'Never',
    'caretips.lastDoneText.today':   'today',
    'caretips.lastDoneText.dayAgo':  '1 day ago',
    'caretips.lastDoneText.daysAgo': '{n} days ago',
    'caretips.markDoneToday':     'Mark done today',

    // ── Plant Meters ───────────────────────────────────────────────
    'caretips.plantMeters':    'Plant Meters',
    'caretips.meter.water':     'Water Meter',
    'caretips.meter.fertilizer':'Fertilizer Meter',
    'caretips.meter.light':     'Light Meter',
    'caretips.meter.humidity':  'Humidity Meter',
    'caretips.meter.soil':      'Soil Meter',
    'caretips.meterLabel.off':              'Off',
    'caretips.meterLabel.good':             'Good',
    'caretips.meterLabel.waterSoon':        'Water Soon',
    'caretips.meterLabel.needsWater':       'Needs Water',
    'caretips.meterLabel.fertilizeSoon':    'Fertilize Soon',
    'caretips.meterLabel.needsFertilizing': 'Needs Fertilizing',
    'caretips.level.high':     'High',
    'caretips.level.veryHigh': 'Very High',
    'caretips.level.low':      'Low',
    'caretips.level.moderate': 'Moderate',
    'caretips.soil.unknown':        'Unknown',
    'caretips.soil.needsRepotting': 'Needs Repotting',
    'caretips.soil.fresh':          'Fresh',
    'caretips.soil.aging':          'Aging',

    // ── AI care tips (chrome only) ─────────────────────────────────
    'caretips.careTipsTitle': '✨ Care tips for your zone',
    'caretips.fetchingTips':  'Fetching care tips for your zone…',
    'caretips.retry':         'Retry',
    'caretips.tip.watering':       'Watering',
    'caretips.tip.sunlight':       'Sunlight',
    'caretips.tip.soil':           'Soil & Fertiliser',
    'caretips.tip.seasonal':       'This month',
    'caretips.tip.commonProblems': 'Watch out for',

    // ── Diagnosis history (chrome only) ────────────────────────────
    'caretips.pastDiagnoses':  '🔬 Past diagnoses',
    'caretips.noDiagnoses':    'No diagnoses yet',
    'caretips.unknownProblem': 'Unknown problem',
    'caretips.cause':          'Cause',
    'caretips.howToFix':       'How to fix',

    // ── Danger zone / delete ───────────────────────────────────────
    'caretips.dangerZone':         'Danger zone',
    'caretips.deleteThisPlant':    '🗑  Delete this plant',
    'caretips.deleteConfirmTitle': 'Delete {name}?',
    'caretips.deleteConfirmBody':  'This will permanently remove the plant and all its diagnosis history. This cannot be undone.',
    'caretips.confirmDelete':      'Yes, delete plant',
    'caretips.cancel':             'Cancel',

    // ── Location picker sheet ──────────────────────────────────────
    'caretips.chooseLocation':   'Choose Location',
    'caretips.bestFor':          '🌿 Best for {name}:',
    'caretips.locationTip':      "🌿 Tip: Match your plant's light and humidity needs to the right spot",
    'caretips.recommended':      '✨ Recommended',
    'caretips.otherLocations':   'Other Locations',
    'caretips.createNewLocation':'+ Create new location',
    'caretips.removeLocation':   'Remove location',
    'caretips.current':          'Current',
  },

  hi: {
    // ── Header / menu ──────────────────────────────────────────────
    'caretips.pageTitle':       'पौधे की देखभाल',
    'caretips.menuDeletePlant': '🗑  पौधा हटाएँ',

    // ── Photo ──────────────────────────────────────────────────────
    'caretips.changePhoto': 'फ़ोटो बदलें',
    'caretips.addPhoto':    '📷 फ़ोटो जोड़ें',

    // ── Plant hero ─────────────────────────────────────────────────
    'caretips.added':    'जोड़ा गया {when}',
    'caretips.recently': 'हाल ही में',
    'caretips.zoneUpTo': ' · {temp}°C तक',

    // ── Plant Care Guide ───────────────────────────────────────────
    'caretips.careGuideTitle':   '🌿 पौधा देखभाल गाइड',
    'caretips.info.soil':        'मिट्टी',
    'caretips.info.sunlight':    'धूप',
    'caretips.info.temperature': 'तापमान',
    'caretips.info.humidity':    'नमी',
    'caretips.info.fertilizer':  'खाद',

    // ── Location row ───────────────────────────────────────────────
    'caretips.change':      'बदलें',
    'caretips.addLocation': '📍 जगह जोड़ें',

    // ── Fertilizer / treatment banner ──────────────────────────────
    'caretips.treatmentPlan': '🚨 {label} — उपचार योजना दिखा रहे हैं',

    // ── Watering section ───────────────────────────────────────────
    'caretips.wateringSection': '💧 पानी देना',
    'caretips.status.green':    'हाल ही में पानी दिया',
    'caretips.status.amber':    'आज देय',
    'caretips.status.red':      'देरी — पानी चाहिए',
    'caretips.lastWateredLine': 'आखिरी बार पानी: {label} · हर {n} {unit}',
    'caretips.wasBase':         ' (पहले {n} था)',
    'caretips.day':             'दिन',
    'caretips.days':            'दिन',
    'caretips.waterLabel.never':   'अभी पानी नहीं दिया',
    'caretips.waterLabel.today':   'आज पानी दिया',
    'caretips.waterLabel.dayAgo':  '1 दिन पहले',
    'caretips.waterLabel.daysAgo': '{n} दिन पहले',
    'caretips.markWatered':       '💧 पानी दिया',
    'caretips.wateredTodayCheck': 'आज पानी दिया ✓',

    // ── Other reminders ────────────────────────────────────────────
    'caretips.otherReminders':          'अन्य रिमाइंडर',
    'caretips.reminderStatus.off':         'बंद',
    'caretips.reminderStatus.dueToday':    'आज देय',
    'caretips.reminderStatus.overdueDay':  '{n} दिन की देरी',
    'caretips.reminderStatus.overdueDays': '{n} दिन की देरी',
    'caretips.reminderStatus.inDay':       '{n} दिन में',
    'caretips.reminderStatus.inDays':      '{n} दिन में',
    'caretips.enable':            'चालू करें',
    'caretips.disable':           'बंद करें',
    'caretips.frequency':         'अंतराल',
    'caretips.every':             'हर',
    'caretips.decreaseFrequency': 'अंतराल घटाएँ',
    'caretips.increaseFrequency': 'अंतराल बढ़ाएँ',
    'caretips.lastDone':          'आखिरी बार: {when}',
    'caretips.lastDoneText.never':   'कभी नहीं',
    'caretips.lastDoneText.today':   'आज',
    'caretips.lastDoneText.dayAgo':  '1 दिन पहले',
    'caretips.lastDoneText.daysAgo': '{n} दिन पहले',
    'caretips.markDoneToday':     'आज पूरा हुआ चिह्नित करें',

    // ── Plant Meters ───────────────────────────────────────────────
    'caretips.plantMeters':    'पौधा मीटर',
    'caretips.meter.water':     'पानी मीटर',
    'caretips.meter.fertilizer':'खाद मीटर',
    'caretips.meter.light':     'रोशनी मीटर',
    'caretips.meter.humidity':  'नमी मीटर',
    'caretips.meter.soil':      'मिट्टी मीटर',
    'caretips.meterLabel.off':              'बंद',
    'caretips.meterLabel.good':             'अच्छा',
    'caretips.meterLabel.waterSoon':        'जल्द पानी',
    'caretips.meterLabel.needsWater':       'पानी चाहिए',
    'caretips.meterLabel.fertilizeSoon':    'जल्द खाद',
    'caretips.meterLabel.needsFertilizing': 'खाद चाहिए',
    'caretips.level.high':     'अधिक',
    'caretips.level.veryHigh': 'बहुत अधिक',
    'caretips.level.low':      'कम',
    'caretips.level.moderate': 'मध्यम',
    'caretips.soil.unknown':        'अज्ञात',
    'caretips.soil.needsRepotting': 'गमला बदलें',
    'caretips.soil.fresh':          'ताज़ा',
    'caretips.soil.aging':          'पुरानी',

    // ── AI care tips (chrome only) ─────────────────────────────────
    'caretips.careTipsTitle': '✨ आपके क्षेत्र के लिए देखभाल सुझाव',
    'caretips.fetchingTips':  'आपके क्षेत्र के लिए देखभाल सुझाव ला रहे हैं…',
    'caretips.retry':         'फिर कोशिश करें',
    'caretips.tip.watering':       'पानी देना',
    'caretips.tip.sunlight':       'धूप',
    'caretips.tip.soil':           'मिट्टी और खाद',
    'caretips.tip.seasonal':       'इस महीने',
    'caretips.tip.commonProblems': 'इनसे सावधान रहें',

    // ── Diagnosis history (chrome only) ────────────────────────────
    'caretips.pastDiagnoses':  '🔬 पिछली जाँचें',
    'caretips.noDiagnoses':    'अभी कोई जाँच नहीं',
    'caretips.unknownProblem': 'अज्ञात समस्या',
    'caretips.cause':          'कारण',
    'caretips.howToFix':       'कैसे ठीक करें',

    // ── Danger zone / delete ───────────────────────────────────────
    'caretips.dangerZone':         'खतरा क्षेत्र',
    'caretips.deleteThisPlant':    '🗑  यह पौधा हटाएँ',
    'caretips.deleteConfirmTitle': '{name} हटाएँ?',
    'caretips.deleteConfirmBody':  'इससे पौधा और उसकी सारी जाँच का इतिहास हमेशा के लिए हट जाएगा। इसे वापस नहीं किया जा सकता।',
    'caretips.confirmDelete':      'हाँ, पौधा हटाएँ',
    'caretips.cancel':             'रद्द करें',

    // ── Location picker sheet ──────────────────────────────────────
    'caretips.chooseLocation':   'जगह चुनें',
    'caretips.bestFor':          '🌿 {name} के लिए सबसे अच्छा:',
    'caretips.locationTip':      '🌿 सुझाव: अपने पौधे की रोशनी और नमी की ज़रूरत को सही जगह से मिलाएँ',
    'caretips.recommended':      '✨ अनुशंसित',
    'caretips.otherLocations':   'अन्य जगहें',
    'caretips.createNewLocation':'+ नई जगह बनाएँ',
    'caretips.removeLocation':   'जगह हटाएँ',
    'caretips.current':          'मौजूदा',
  },
}
