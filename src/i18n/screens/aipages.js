// PlantSaathi i18n — AI feature pages (Diagnosis + Plant Identifier).
//
// Static UI chrome only: page titles, headings, instructions, upload /
// camera / gallery buttons, loading + error states, retry text, and the
// static section labels around AI results. The AI prompts sent to the API
// and the AI's returned content (problem / cause / fixes / identified
// names) stay dynamic and are NEVER translated here.
//
// Flat key → string map per language, dot-grouped by screen, matching the
// shape of ./strings.js. `en` and `hi` MUST carry the identical key set —
// missing keys fall back to English via t() in ../index.jsx.
//
// Interpolation: {placeholder} tokens filled via t(key, { placeholder }).

export const aipages = {
  en: {
    // ── Diagnosis page (diagnosis.*) ───────────────────────────────
    'diagnosis.pageTitle':          'AI Diagnosis',
    'diagnosis.heading':            'Diagnose a problem',
    'diagnosis.selectPlant':        'SELECT PLANT',
    'diagnosis.plantPhoto':         'Plant photo',
    'diagnosis.uploadPrompt':       'Upload a photo of the sick plant',
    'diagnosis.uploadHint':         'Take a clear photo in good light',
    'diagnosis.takePhoto':          'Take Photo',
    'diagnosis.gallery':            'Gallery',
    'diagnosis.retake':             'Retake',
    'diagnosis.symptomsLabel':      'What are you seeing?',
    'diagnosis.analysing':          'Analysing your plant…',
    'diagnosis.diagnoseBtn':        'Diagnose with AI',
    'diagnosis.whatHappening':      'What is happening',
    'diagnosis.howToFix':           'How to fix',
    'diagnosis.zoneTip':            'Zone tip · {zone}',
    'diagnosis.recommendedProduct': 'Recommended product',
    'diagnosis.availableOn':        'Available on PlantsHub',
    'diagnosis.shop':               'Shop →',
    'diagnosis.addToGarden':        'Add to garden?',
    'diagnosis.addThisPlant':       'Add this plant',
    'diagnosis.errParse':           'Could not parse AI response — please try again',
    'diagnosis.errGeneric':         'Diagnosis failed. Please try again.',

    // ── Plant Identifier page (identify.*) ─────────────────────────
    'identify.pageTitle':    'Plant Identifier',
    'identify.heading':      'Identify a plant',
    'identify.subtitle':     'Take a photo and AI will tell you what it is',
    'identify.retake':       'Retake',
    'identify.uploadPrompt': 'Upload a plant photo',
    'identify.uploadHint':   'Clear photo of leaves, flowers or full plant',
    'identify.takePhoto':    'Take Photo',
    'identify.gallery':      'Gallery',
    'identify.identifying':  'Identifying your plant…',
    'identify.identifyBtn':  'Identify with AI',
    'identify.confidence':   '{level} confidence',
    'identify.careLevel':    '{level} care',
    'identify.zoneGood':     '✅ Grows well in your zone',
    'identify.zoneBad':      '⚠️ Challenging in your zone',
    'identify.about':        'About',
    'identify.watering':     'Watering',
    'identify.sunlight':     'Sunlight',
    'identify.commonUses':   'Common uses',
    'identify.added':        'Added! Taking you to the garden… 🌱',
    'identify.addBtn':       'Add this plant to my garden',
    'identify.errParse':     'Could not parse AI response — please try again',
    'identify.errGeneric':   'Something went wrong. Please try again.',
  },

  hi: {
    // ── Diagnosis page (diagnosis.*) ───────────────────────────────
    'diagnosis.pageTitle':          'AI जाँच',
    'diagnosis.heading':            'समस्या की जाँच करें',
    'diagnosis.selectPlant':        'पौधा चुनें',
    'diagnosis.plantPhoto':         'पौधे की फ़ोटो',
    'diagnosis.uploadPrompt':       'बीमार पौधे की फ़ोटो अपलोड करें',
    'diagnosis.uploadHint':         'अच्छी रोशनी में साफ़ फ़ोटो लें',
    'diagnosis.takePhoto':          'फ़ोटो लें',
    'diagnosis.gallery':            'गैलरी',
    'diagnosis.retake':             'दोबारा लें',
    'diagnosis.symptomsLabel':      'आपको क्या दिख रहा है?',
    'diagnosis.analysing':          'आपके पौधे का विश्लेषण हो रहा है…',
    'diagnosis.diagnoseBtn':        'AI से जाँच करें',
    'diagnosis.whatHappening':      'क्या हो रहा है',
    'diagnosis.howToFix':           'कैसे ठीक करें',
    'diagnosis.zoneTip':            'क्षेत्र सुझाव · {zone}',
    'diagnosis.recommendedProduct': 'सुझाया गया उत्पाद',
    'diagnosis.availableOn':        'PlantsHub पर उपलब्ध',
    'diagnosis.shop':               'खरीदें →',
    'diagnosis.addToGarden':        'बगीचे में जोड़ें?',
    'diagnosis.addThisPlant':       'यह पौधा जोड़ें',
    'diagnosis.errParse':           'AI का उत्तर समझ नहीं आया — कृपया फिर से कोशिश करें',
    'diagnosis.errGeneric':         'जाँच विफल रही। कृपया फिर से कोशिश करें।',

    // ── Plant Identifier page (identify.*) ─────────────────────────
    'identify.pageTitle':    'पौधा पहचान',
    'identify.heading':      'पौधा पहचानें',
    'identify.subtitle':     'फ़ोटो लें और AI बताएगा कि यह कौन सा पौधा है',
    'identify.retake':       'दोबारा लें',
    'identify.uploadPrompt': 'पौधे की फ़ोटो अपलोड करें',
    'identify.uploadHint':   'पत्तों, फूलों या पूरे पौधे की साफ़ फ़ोटो',
    'identify.takePhoto':    'फ़ोटो लें',
    'identify.gallery':      'गैलरी',
    'identify.identifying':  'आपके पौधे की पहचान हो रही है…',
    'identify.identifyBtn':  'AI से पहचानें',
    'identify.confidence':   '{level} भरोसा',
    'identify.careLevel':    '{level} देखभाल',
    'identify.zoneGood':     '✅ आपके क्षेत्र में अच्छा बढ़ता है',
    'identify.zoneBad':      '⚠️ आपके क्षेत्र में मुश्किल',
    'identify.about':        'परिचय',
    'identify.watering':     'पानी देना',
    'identify.sunlight':     'धूप',
    'identify.commonUses':   'सामान्य उपयोग',
    'identify.added':        'जुड़ गया! आपको बगीचे में ले जा रहे हैं… 🌱',
    'identify.addBtn':       'यह पौधा मेरे बगीचे में जोड़ें',
    'identify.errParse':     'AI का उत्तर समझ नहीं आया — कृपया फिर से कोशिश करें',
    'identify.errGeneric':   'कुछ गलत हो गया। कृपया फिर से कोशिश करें।',
  },
}
