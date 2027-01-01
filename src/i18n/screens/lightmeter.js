// PlantSaathi i18n — Light Meter page (lightmeter.*).
//
// Static UI chrome only: page title, heading, intro/disclaimer copy,
// start/stop buttons, the four light-level bucket labels + their lux
// hints, the per-bucket plant suggestions, and camera permission /
// no-camera error states. Nothing here is dynamic — the brightness
// reading itself is a number, not translated.
//
// Flat key → string map per language, dot-grouped by screen, matching
// the shape of ./strings.js. `en` and `hi` MUST carry the identical key
// set — missing keys fall back to English via t() in ../index.jsx.
//
// Interpolation: {placeholder} tokens filled via t(key, { placeholder }).
//
// Glossary: light = रोशनी/लाइट, bright = तेज़, low = कम, medium = मध्यम,
// "direct sun" = सीधी धूप, start = शुरू करें, stop = बंद करें,
// "allow camera" = कैमरा एक्सेस दें, "good for" = इसके लिए अच्छा.

export const lightmeter = {
  en: {
    // ── Header / intro ─────────────────────────────────────────────
    'lightmeter.pageTitle':   'Light Meter',
    'lightmeter.heading':     'Light Meter',
    'lightmeter.subtitle':    'Check if a spot has enough light for a plant',

    // ── How-to / honesty disclaimer ────────────────────────────────
    'lightmeter.howToTitle':  'How to use',
    'lightmeter.howStep1':    'Point the back camera at the spot where the plant sits.',
    'lightmeter.howStep2':    'Face the camera toward the light source (window or sky).',
    'lightmeter.howStep3':    'Read the level — keep the camera still for a few seconds.',
    'lightmeter.disclaimer':  'This is a rough guide only. Phone cameras auto-adjust their exposure, so the reading can be off. Use it to compare spots, not as an exact lux meter.',

    // ── Controls ───────────────────────────────────────────────────
    'lightmeter.start':       'Start',
    'lightmeter.stop':        'Stop',
    'lightmeter.starting':    'Starting camera…',

    // ── Live reading ───────────────────────────────────────────────
    'lightmeter.readingLabel':   'Current light',
    'lightmeter.brightness':     'Brightness {value}/255',
    'lightmeter.estLux':         '≈ {lux} lux',
    'lightmeter.idleHint':       'Tap Start to measure the light at this spot.',

    // ── Light-level buckets (low / medium / bright / direct) ───────
    'lightmeter.lowName':     'Low light',
    'lightmeter.lowLux':      'under ~250 lux',
    'lightmeter.mediumName':  'Medium / indirect',
    'lightmeter.mediumLux':   '~250–1,000 lux',
    'lightmeter.brightName':  'Bright indirect',
    'lightmeter.brightLux':   '~1,000–10,000 lux',
    'lightmeter.directName':  'Direct sun',
    'lightmeter.directLux':   '~10,000+ lux',

    // ── Plant suggestions per bucket ───────────────────────────────
    'lightmeter.goodForTitle': 'Good for this light',
    'lightmeter.lowPlants':    'Snake plant, ZZ plant, pothos',
    'lightmeter.mediumPlants': 'Peace lily, philodendron, ferns',
    'lightmeter.brightPlants': 'Most foliage & flowering plants',
    'lightmeter.directPlants': 'Succulents, cacti, crotons, adenium',

    // ── Errors / empty states ──────────────────────────────────────
    'lightmeter.errDenied':    'Camera access was denied. Allow camera access for plantsaathi.com in your browser settings, then tap Start again.',
    'lightmeter.errNoCamera':  'No camera was found on this device.',
    'lightmeter.errGeneric':   'Could not start the camera. Please try again.',
    'lightmeter.allowCamera':  'Allow camera access',
  },

  hi: {
    // ── Header / intro ─────────────────────────────────────────────
    'lightmeter.pageTitle':   'लाइट मीटर',
    'lightmeter.heading':     'लाइट मीटर',
    'lightmeter.subtitle':    'देखें कि किसी जगह पर पौधे के लिए पर्याप्त रोशनी है या नहीं',

    // ── How-to / honesty disclaimer ────────────────────────────────
    'lightmeter.howToTitle':  'कैसे इस्तेमाल करें',
    'lightmeter.howStep1':    'पीछे वाले कैमरे को उस जगह की ओर रखें जहाँ पौधा रखा है।',
    'lightmeter.howStep2':    'कैमरे को रोशनी के स्रोत (खिड़की या आसमान) की ओर करें।',
    'lightmeter.howStep3':    'लेवल पढ़ें — कुछ सेकंड कैमरा स्थिर रखें।',
    'lightmeter.disclaimer':  'यह सिर्फ़ एक मोटा अंदाज़ा है। फ़ोन के कैमरे अपनी एक्सपोज़र खुद बदलते हैं, इसलिए रीडिंग गलत भी हो सकती है। इसे जगहों की तुलना के लिए इस्तेमाल करें, सटीक लक्स मीटर की तरह नहीं।',

    // ── Controls ───────────────────────────────────────────────────
    'lightmeter.start':       'शुरू करें',
    'lightmeter.stop':        'बंद करें',
    'lightmeter.starting':    'कैमरा शुरू हो रहा है…',

    // ── Live reading ───────────────────────────────────────────────
    'lightmeter.readingLabel':   'अभी की रोशनी',
    'lightmeter.brightness':     'चमक {value}/255',
    'lightmeter.estLux':         '≈ {lux} लक्स',
    'lightmeter.idleHint':       'इस जगह की रोशनी मापने के लिए शुरू करें दबाएँ।',

    // ── Light-level buckets (low / medium / bright / direct) ───────
    'lightmeter.lowName':     'कम रोशनी',
    'lightmeter.lowLux':      '~250 लक्स से कम',
    'lightmeter.mediumName':  'मध्यम / अप्रत्यक्ष',
    'lightmeter.mediumLux':   '~250–1,000 लक्स',
    'lightmeter.brightName':  'तेज़ अप्रत्यक्ष',
    'lightmeter.brightLux':   '~1,000–10,000 लक्स',
    'lightmeter.directName':  'सीधी धूप',
    'lightmeter.directLux':   '~10,000+ लक्स',

    // ── Plant suggestions per bucket ───────────────────────────────
    'lightmeter.goodForTitle': 'इस रोशनी के लिए अच्छा',
    'lightmeter.lowPlants':    'स्नेक प्लांट, ZZ प्लांट, पोथोस',
    'lightmeter.mediumPlants': 'पीस लिली, फिलोडेंड्रोन, फ़र्न',
    'lightmeter.brightPlants': 'ज़्यादातर पत्तेदार और फूल वाले पौधे',
    'lightmeter.directPlants': 'सकुलेंट, कैक्टस, क्रोटन, एडेनियम',

    // ── Errors / empty states ──────────────────────────────────────
    'lightmeter.errDenied':    'कैमरा एक्सेस नहीं मिला। अपने ब्राउज़र सेटिंग में plantsaathi.com के लिए कैमरा एक्सेस दें, फिर दोबारा शुरू करें दबाएँ।',
    'lightmeter.errNoCamera':  'इस डिवाइस पर कोई कैमरा नहीं मिला।',
    'lightmeter.errGeneric':   'कैमरा शुरू नहीं हो सका। कृपया फिर से कोशिश करें।',
    'lightmeter.allowCamera':  'कैमरा एक्सेस दें',
  },
}
