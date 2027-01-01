// PlantSaathi i18n — AddPlant + Home screens.
//
// Flat key → string map per language, grouped by screen namespace:
//   addplant.*  → the 3-step "add a plant" flow (src/pages/AddPlant.jsx)
//   home.*      → the catalogue landing page (src/pages/Home.jsx)
//
// `en` and `hi` carry the IDENTICAL set of keys. Missing keys fall back to
// English via t() in ../index.jsx, so a partial translation never blanks.
// Interpolation uses {name}/{n} placeholders, filled via t(key, { ... }).
//
// Category labels (location / type / trending) are keyed off their slug so
// the data arrays keep their slugs+emojis untouched and only the rendered
// label is translated.

export const addhome = {
  en: {
    // ── AddPlant — page + shared ───────────────────────────────────
    'addplant.pageTitle':       'Add Plant',
    'addplant.next':            'Next →',

    // Step 1 — Photo
    'addplant.step1.title':     'Add a plant',
    'addplant.step1.subtitle':  'Start with a photo — or skip straight to naming it',
    'addplant.photoAlt':        'Plant preview',
    'addplant.retake':          'Retake',
    'addplant.addPhotoTitle':   'Add a plant photo',
    'addplant.optional':        'Optional',
    'addplant.clickPhoto':      '📷 Click Photo',
    'addplant.addPhoto':        '🖼️ Add Photo',

    // Step 2 — Details
    'addplant.step2.title':     'Name your plant',
    'addplant.step2.subtitle':  'Give it a name — we’ll build its watering schedule',
    'addplant.nameLabel':       'Plant name',
    'addplant.namePlaceholder': 'e.g. My Monstera',
    'addplant.chooseLabel':     'Or choose a common plant',
    'addplant.choosePlaceholder': 'Choose a plant…',
    'addplant.notesLabel':      'Notes',
    'addplant.notesOptional':   '(optional)',
    'addplant.notesPlaceholder': 'Any notes about this plant?',

    // Step 3 — Confirm
    'addplant.step3.title':     'Looks good!',
    'addplant.addedToday':      'Added today · {date}',
    'addplant.addToGarden':     'Add to my garden 🌱',

    // ── Home — page + chrome ───────────────────────────────────────
    'home.pageTitle':           'Home',
    'home.searchPlaceholder':   'Search plants... (Rose, Monstera, Cactus)',

    // Wishlist preview
    'home.myWishlist':          '❤️ My Wishlist ({n})',
    'home.viewAll':             'View all →',

    // Section 1 — Climate Zone
    'home.climateTitle':        '🌍 Plants by Climate Zone',
    'home.climateSubtitle':     'Find plants perfect for your weather',
    'home.yourZone':            'Your zone',
    'home.showLess':            'Show less ←',
    'home.viewAllZones':        'View all zones →',

    // Section 2 — by Name
    'home.byNameTitle':         '🌱 Plants by Name',
    'home.viewAllFamilies':     'View all plant families →',

    // Section 3 — by Location
    'home.byLocationTitle':     '📍 Plants by Location',
    'home.loc.indoor':          'Indoor',
    'home.loc.outdoor':         'Outdoor',
    'home.loc.balcony':         'Balcony',
    'home.loc.bedroom':         'Bedroom',
    'home.loc.kitchen':         'Kitchen',
    'home.loc.living-room':     'Living Room',
    'home.loc.office':          'Office',
    'home.loc.office-desk':     'Desk',

    // Section 4 — by Type
    'home.byTypeTitle':         '🌿 Plants by Type',
    'home.type.succulent':       'Succulents',
    'home.type.flowering':       'Flowering',
    'home.type.air-purifying':   'Air Purifier',
    'home.type.low-maintenance': 'Low Care',
    'home.type.bonsai':          'Bonsai',
    'home.type.herbs':           'Herbs',
    'home.type.fruit':           'Fruit',
    'home.type.climber':         'Climbers',
    'home.type.hanging':         'Hanging',

    // Section 5 — Trending
    'home.trendingTitle':       '🛍️ Trending',
    'home.trend.gift':              'Gift Plants',
    'home.trend.office-desk-trend': 'Office Desk',
    'home.trend.new-arrival':       'New Arrivals',
    'home.trend.premium':           'Premium',
    'home.trend.good-luck':         'Good Luck',
    'home.trend.aromatic':          'Aromatic',

    // Section 6 — Smart finder
    'home.finderTitle':         'Find Plants for My Space',
    'home.finderSubtitle':      'AI suggests plants based on your space and care preferences',
    'home.lastResults':         '📋 View your last results →',
    'home.today':               'today',
    'home.daysAgoShort':        '{n}d ago',
    'home.plantsCount':         '{n} plants',

    // Section 7 — Community + tools
    'home.communityTitle':      'Community',
    'home.communitySubtitle':   'See what other plant lovers are growing',
    'home.lightMeterTitle':     'Light Meter',
    'home.lightMeterSubtitle':  'Measure a spot’s light to pick the right plant',
  },

  hi: {
    // ── AddPlant — page + shared ───────────────────────────────────
    'addplant.pageTitle':       'पौधा जोड़ें',
    'addplant.next':            'आगे →',

    // Step 1 — Photo
    'addplant.step1.title':     'पौधा जोड़ें',
    'addplant.step1.subtitle':  'फ़ोटो से शुरू करें — या सीधे नाम देने पर जाएँ',
    'addplant.photoAlt':        'पौधे की झलक',
    'addplant.retake':          'दोबारा लें',
    'addplant.addPhotoTitle':   'पौधे की फ़ोटो जोड़ें',
    'addplant.optional':        'वैकल्पिक',
    'addplant.clickPhoto':      '📷 फ़ोटो लें',
    'addplant.addPhoto':        '🖼️ फ़ोटो जोड़ें',

    // Step 2 — Details
    'addplant.step2.title':     'अपने पौधे को नाम दें',
    'addplant.step2.subtitle':  'इसे एक नाम दें — हम इसका पानी देने का शेड्यूल बनाएँगे',
    'addplant.nameLabel':       'पौधे का नाम',
    'addplant.namePlaceholder': 'जैसे मेरा मॉन्स्टेरा',
    'addplant.chooseLabel':     'या कोई आम पौधा चुनें',
    'addplant.choosePlaceholder': 'पौधा चुनें…',
    'addplant.notesLabel':      'नोट्स',
    'addplant.notesOptional':   '(वैकल्पिक)',
    'addplant.notesPlaceholder': 'इस पौधे के बारे में कोई नोट्स?',

    // Step 3 — Confirm
    'addplant.step3.title':     'बढ़िया लग रहा है!',
    'addplant.addedToday':      'आज जोड़ा · {date}',
    'addplant.addToGarden':     'मेरे बगीचे में जोड़ें 🌱',

    // ── Home — page + chrome ───────────────────────────────────────
    'home.pageTitle':           'होम',
    'home.searchPlaceholder':   'पौधे खोजें... (Rose, Monstera, Cactus)',

    // Wishlist preview
    'home.myWishlist':          '❤️ मेरी इच्छा-सूची ({n})',
    'home.viewAll':             'सभी देखें →',

    // Section 1 — Climate Zone
    'home.climateTitle':        '🌍 जलवायु क्षेत्र अनुसार पौधे',
    'home.climateSubtitle':     'अपने मौसम के लिए सही पौधे खोजें',
    'home.yourZone':            'आपका क्षेत्र',
    'home.showLess':            'कम दिखाएँ ←',
    'home.viewAllZones':        'सभी क्षेत्र देखें →',

    // Section 2 — by Name
    'home.byNameTitle':         '🌱 नाम अनुसार पौधे',
    'home.viewAllFamilies':     'सभी पौधा परिवार देखें →',

    // Section 3 — by Location
    'home.byLocationTitle':     '📍 जगह अनुसार पौधे',
    'home.loc.indoor':          'इनडोर',
    'home.loc.outdoor':         'आउटडोर',
    'home.loc.balcony':         'बालकनी',
    'home.loc.bedroom':         'बेडरूम',
    'home.loc.kitchen':         'रसोई',
    'home.loc.living-room':     'लिविंग रूम',
    'home.loc.office':          'ऑफ़िस',
    'home.loc.office-desk':     'डेस्क',

    // Section 4 — by Type
    'home.byTypeTitle':         '🌿 प्रकार अनुसार पौधे',
    'home.type.succulent':       'सकुलेंट',
    'home.type.flowering':       'फूलदार',
    'home.type.air-purifying':   'हवा शुद्ध करने वाले',
    'home.type.low-maintenance': 'कम देखभाल',
    'home.type.bonsai':          'बोनसाई',
    'home.type.herbs':           'जड़ी-बूटियाँ',
    'home.type.fruit':           'फल',
    'home.type.climber':         'बेल',
    'home.type.hanging':         'लटकने वाले',

    // Section 5 — Trending
    'home.trendingTitle':       '🛍️ ट्रेंडिंग',
    'home.trend.gift':              'गिफ़्ट पौधे',
    'home.trend.office-desk-trend': 'ऑफ़िस डेस्क',
    'home.trend.new-arrival':       'नए आगमन',
    'home.trend.premium':           'प्रीमियम',
    'home.trend.good-luck':         'शुभ',
    'home.trend.aromatic':          'सुगंधित',

    // Section 6 — Smart finder
    'home.finderTitle':         'मेरी जगह के लिए पौधे खोजें',
    'home.finderSubtitle':      'AI आपकी जगह और देखभाल पसंद के आधार पर पौधे सुझाता है',
    'home.lastResults':         '📋 अपने पिछले नतीजे देखें →',
    'home.today':               'आज',
    'home.daysAgoShort':        '{n} दिन पहले',
    'home.plantsCount':         '{n} पौधे',

    // Section 7 — Community + tools
    'home.communityTitle':      'समुदाय',
    'home.communitySubtitle':   'देखें दूसरे पौधा-प्रेमी क्या उगा रहे हैं',
    'home.lightMeterTitle':     'लाइट मीटर',
    'home.lightMeterSubtitle':  'सही पौधा चुनने के लिए जगह की रोशनी मापें',
  },
}
