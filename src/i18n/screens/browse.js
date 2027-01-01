// PlantSaathi i18n — browse / discovery screens.
//
// Flat key → string map per language, grouped by screen namespace:
//   catalogue.*  → category + search grid (src/pages/Catalogue.jsx)
//   wishlist.*   → saved-plants grid (src/pages/Wishlist.jsx)
//   findplants.* → AI "find plants for my space" wizard (src/pages/FindPlants.jsx)
//
// `en` and `hi` carry the IDENTICAL set of keys. Missing keys fall back to
// English via t() in ../index.jsx, so a partial translation never blanks.
// Interpolation uses {n}/{name}/{label}/{count}/{temp} placeholders, filled
// via t(key, { ... }).
//
// FindPlants wizard option labels are keyed off their slug (the option's
// `value`) so the option data arrays keep their slugs + emojis untouched and
// only the rendered label/description is translated.

export const browse = {
  en: {
    // ── Catalogue ──────────────────────────────────────────────────
    'catalogue.back':              'Back',
    'catalogue.searchTitle':       'Search Results',
    'catalogue.titleFallback':     'Plants',
    'catalogue.titleClimate':      '{emoji} {name} Plants',
    'catalogue.titleFamily':       '{emoji} {name} Collection',

    // Category titles (location / type / trending), keyed by slug
    'catalogue.title.location.indoor':      '🏠 Indoor Plants',
    'catalogue.title.location.outdoor':     '🌿 Outdoor Plants',
    'catalogue.title.location.balcony':     '🪴 Balcony Plants',
    'catalogue.title.location.bedroom':     '🛏️ Bedroom Plants',
    'catalogue.title.location.kitchen':     '🍳 Kitchen Plants',
    'catalogue.title.location.living-room': '🛋️ Living Room Plants',
    'catalogue.title.location.office':      '💼 Office Plants',
    'catalogue.title.location.office-desk': '🖥️ Desk Plants',
    'catalogue.title.type.succulent':         '🌵 Succulents',
    'catalogue.title.type.flowering':         '🌸 Flowering Plants',
    'catalogue.title.type.air-purifying':     '🌬️ Air Purifier Plants',
    'catalogue.title.type.low-maintenance':   '💧 Low Care Plants',
    'catalogue.title.type.bonsai':            '🌳 Bonsai',
    'catalogue.title.type.herbs':             '🌿 Herbs',
    'catalogue.title.type.fruit':             '🥭 Fruit Plants',
    'catalogue.title.type.climber':           '🌴 Climbers',
    'catalogue.title.type.hanging':           '💐 Hanging Plants',
    'catalogue.title.trending.gift':                '🎁 Gift Plants',
    'catalogue.title.trending.office-desk-trend':   '💼 Office Desk Plants',
    'catalogue.title.trending.new-arrival':         '🌟 New Arrivals',
    'catalogue.title.trending.premium':             '⭐ Premium Plants',
    'catalogue.title.trending.good-luck':           '🍀 Good Luck Plants',
    'catalogue.title.trending.aromatic':            '🌶️ Aromatic Plants',
    'catalogue.plant':             'plant',
    'catalogue.plants':            'plants',
    'catalogue.found':             'found',
    'catalogue.searchPlaceholder': 'Search plants... (Rose, Monstera, Cactus)',
    'catalogue.filterPlaceholder': 'Filter within this category...',
    'catalogue.inStockBadge':      '✓ In Stock',
    'catalogue.outOfStockBadge':   'Out of Stock',
    'catalogue.buy':               '🛒 Buy',
    'catalogue.addToWishlist':     'Add to wishlist',
    'catalogue.removeFromWishlist': 'Remove from wishlist',
    'catalogue.chipAll':           'All',
    'catalogue.chipInStock':       '✅ In Stock Only',
    'catalogue.chipOutOfStock':    'Out of Stock',
    'catalogue.empty':             '🔍 No plants found',
    'catalogue.toastRemoved':      '💔 Removed from wishlist',
    'catalogue.toastAdded':        '❤️ Added to wishlist',

    // ── Wishlist ───────────────────────────────────────────────────
    'wishlist.pageTitle':       'Wishlist',
    'wishlist.back':            'Back',
    'wishlist.header':          '❤️ My Wishlist',
    'wishlist.removeFromWishlist': 'Remove from wishlist',
    'wishlist.emptyTitle':      'No plants in wishlist yet',
    'wishlist.emptySubtitle':   'Browse plants and tap ❤️ to save them here',
    'wishlist.browsePlants':    'Browse Plants',
    'wishlist.buy':             '🛒 Buy',
    'wishlist.garden':          '➕ Garden',
    'wishlist.toastRemoved':    '💔 {name} removed from wishlist',
    'wishlist.toastAlready':    '🌱 {name} already in your garden!',
    'wishlist.toastMoved':      '✅ {name} moved to your garden!',

    // ── FindPlants — page + chrome ─────────────────────────────────
    'findplants.pageTitle':     'Find Plants for My Space',
    'findplants.header':        '🔮 Find Plants for My Space',
    'findplants.back':          'Back',
    'findplants.continue':      'Continue →',
    'findplants.backBtn':       '← Back',
    'findplants.findMyPlants':  '✨ Find my plants',

    // Step 1 — Photo
    'findplants.photo.title':       '📸 Show me your space',
    'findplants.photo.subtitle':    'Upload a photo to auto-detect your space type (optional)',
    'findplants.photo.alt':         'Your space',
    'findplants.photo.retake':      'Retake',
    'findplants.photo.takePhoto':   'Take Photo',
    'findplants.photo.replace':     'Replace',
    'findplants.photo.chooseGallery': 'Choose from Gallery',
    'findplants.photo.formats':     'JPG, PNG, max 5 MB',
    'findplants.photo.skip':        'Skip',

    // Question headings
    'findplants.q.space':       '🏠 Where will you keep the plant?',
    'findplants.q.light':       '☀️ How much light does the space get?',
    'findplants.q.maintenance': '💧 How much time can you give?',
    'findplants.q.experience':  '🌱 How experienced are you?',

    // Space options (keyed by value)
    'findplants.opt.spaceType.indoor':  'Indoor (living/bedroom)',
    'findplants.opt.spaceType.balcony': 'Balcony',
    'findplants.opt.spaceType.window':  'Window sill',
    'findplants.opt.spaceType.outdoor': 'Outdoor garden',

    // Light options (keyed by value)
    'findplants.opt.lightCondition.direct-sun':      'Direct sunlight (4–6+ hrs)',
    'findplants.opt.lightCondition.bright-indirect': 'Bright indirect light',
    'findplants.opt.lightCondition.medium':          'Medium (near window)',
    'findplants.opt.lightCondition.low':             'Low (away from window)',
    'findplants.opt.lightCondition.morning-sun':     'Morning sun only',
    'findplants.opt.lightCondition.afternoon-sun':   'Afternoon sun only',
    'findplants.opt.lightCondition.filtered':        'Filtered light (through curtain)',
    'findplants.opt.lightCondition.partial-shade':   'Partial shade',
    'findplants.opt.lightCondition.mostly-shaded':   'Mostly shaded',

    // Maintenance options (keyed by value)
    'findplants.opt.maintenance.low':         'Low — once a week',
    'findplants.optdesc.maintenance.low':     'Forgiving plants that survive neglect',
    'findplants.opt.maintenance.medium':      'Medium — few times/week',
    'findplants.optdesc.maintenance.medium':  'Need regular but not daily attention',
    'findplants.opt.maintenance.high':        'High — daily care',
    'findplants.optdesc.maintenance.high':    'Plants that thrive with consistent care',

    // Experience options (keyed by value)
    'findplants.opt.experience.beginner': 'Beginner — first plant',
    'findplants.opt.experience.some':     'Some experience — killed a few',
    'findplants.opt.experience.pro':      'Pro gardener — many years',

    // Detection + light chips / banners
    'findplants.detectedChip':     '📍 Detected: {label} ✏️',
    'findplants.lightChip':        '☀️ Light: {label} ✏️',
    'findplants.lightPreselected': '✨ Pre-selected from your photo — tap to change',
    'findplants.lightNoDetect':    'Couldn’t auto-detect light from photo — please select',

    // Toasts / errors
    'findplants.toast.lightUpdated': 'Light options updated for {label}',
    'findplants.toast.pickLight':    'Pick a light option below',
    'findplants.toast.noSpace':      'Couldn’t detect space — please select manually.',
    'findplants.error.photoTooLarge': 'Photo too large — max 5 MB.',
    'findplants.error.generic':      'Something went wrong. Please try again.',

    // Loaders
    'findplants.loader.matchTitle':  'Finding perfect plants for you…',
    'findplants.loader.matchSub':    'Analyzing your space, light, climate, and care needs',
    'findplants.loader.detectTitle': 'Identifying your space…',
    'findplants.loader.detectSub':   'AI is analyzing your photo',

    // Results page
    'findplants.results.back':       'Back',
    'findplants.results.title':      '🌿 Your Perfect Plants',
    'findplants.results.titleCount': '🌿 Your Perfect Plants ({n})',
    'findplants.results.subtitle':   'Based on your space and preferences',
    'findplants.results.chipAll':         'All ({n})',
    'findplants.results.chipAvailable':   '✅ Available ({n})',
    'findplants.results.chipOutOfStock':  '❌ Out of stock ({n})',
    'findplants.results.showMore':   'Show more ({n} more)',
    'findplants.results.savedNote':  'Saved from your last session — want fresh recommendations?',
    'findplants.results.startOver':  'Start over',
    'findplants.results.emptyTitle': 'Couldn\'t find perfect matches',
    'findplants.results.emptySub':   'Try adjusting your preferences',
    'findplants.results.emptyStartOver': '← Start over',
    'findplants.results.inStockBadge':    '✓ In Stock',
    'findplants.results.outOfStockBadge': 'Out of Stock',
    'findplants.results.matchBadge': '{n}% match',
    'findplants.results.buy':        '🛒 Buy on Plantshub',
  },

  hi: {
    // ── Catalogue ──────────────────────────────────────────────────
    'catalogue.back':              'वापस',
    'catalogue.searchTitle':       'खोज परिणाम',
    'catalogue.titleFallback':     'पौधे',
    'catalogue.titleClimate':      '{emoji} {name} पौधे',
    'catalogue.titleFamily':       '{emoji} {name} संग्रह',

    // Category titles (location / type / trending), keyed by slug
    'catalogue.title.location.indoor':      '🏠 इनडोर पौधे',
    'catalogue.title.location.outdoor':     '🌿 आउटडोर पौधे',
    'catalogue.title.location.balcony':     '🪴 बालकनी पौधे',
    'catalogue.title.location.bedroom':     '🛏️ बेडरूम पौधे',
    'catalogue.title.location.kitchen':     '🍳 रसोई पौधे',
    'catalogue.title.location.living-room': '🛋️ लिविंग रूम पौधे',
    'catalogue.title.location.office':      '💼 ऑफ़िस पौधे',
    'catalogue.title.location.office-desk': '🖥️ डेस्क पौधे',
    'catalogue.title.type.succulent':         '🌵 सकुलेंट',
    'catalogue.title.type.flowering':         '🌸 फूलदार पौधे',
    'catalogue.title.type.air-purifying':     '🌬️ हवा शुद्ध करने वाले पौधे',
    'catalogue.title.type.low-maintenance':   '💧 कम देखभाल पौधे',
    'catalogue.title.type.bonsai':            '🌳 बोनसाई',
    'catalogue.title.type.herbs':             '🌿 जड़ी-बूटियाँ',
    'catalogue.title.type.fruit':             '🥭 फल पौधे',
    'catalogue.title.type.climber':           '🌴 बेल',
    'catalogue.title.type.hanging':           '💐 लटकने वाले पौधे',
    'catalogue.title.trending.gift':                '🎁 गिफ़्ट पौधे',
    'catalogue.title.trending.office-desk-trend':   '💼 ऑफ़िस डेस्क पौधे',
    'catalogue.title.trending.new-arrival':         '🌟 नए आगमन',
    'catalogue.title.trending.premium':             '⭐ प्रीमियम पौधे',
    'catalogue.title.trending.good-luck':           '🍀 शुभ पौधे',
    'catalogue.title.trending.aromatic':            '🌶️ सुगंधित पौधे',
    'catalogue.plant':             'पौधा',
    'catalogue.plants':            'पौधे',
    'catalogue.found':             'मिले',
    'catalogue.searchPlaceholder': 'पौधे खोजें... (Rose, Monstera, Cactus)',
    'catalogue.filterPlaceholder': 'इस श्रेणी में फ़िल्टर करें...',
    'catalogue.inStockBadge':      '✓ स्टॉक में',
    'catalogue.outOfStockBadge':   'स्टॉक में नहीं',
    'catalogue.buy':               '🛒 खरीदें',
    'catalogue.addToWishlist':     'इच्छा-सूची में जोड़ें',
    'catalogue.removeFromWishlist': 'इच्छा-सूची से हटाएँ',
    'catalogue.chipAll':           'सभी',
    'catalogue.chipInStock':       '✅ केवल स्टॉक में',
    'catalogue.chipOutOfStock':    'स्टॉक में नहीं',
    'catalogue.empty':             '🔍 कोई पौधा नहीं मिला',
    'catalogue.toastRemoved':      '💔 इच्छा-सूची से हटाया',
    'catalogue.toastAdded':        '❤️ इच्छा-सूची में जोड़ा',

    // ── Wishlist ───────────────────────────────────────────────────
    'wishlist.pageTitle':       'इच्छा-सूची',
    'wishlist.back':            'वापस',
    'wishlist.header':          '❤️ मेरी इच्छा-सूची',
    'wishlist.removeFromWishlist': 'इच्छा-सूची से हटाएँ',
    'wishlist.emptyTitle':      'अभी इच्छा-सूची में कोई पौधा नहीं',
    'wishlist.emptySubtitle':   'पौधे देखें और यहाँ सहेजने के लिए ❤️ दबाएँ',
    'wishlist.browsePlants':    'पौधे देखें',
    'wishlist.buy':             '🛒 खरीदें',
    'wishlist.garden':          '➕ बगीचा',
    'wishlist.toastRemoved':    '💔 {name} इच्छा-सूची से हटाया',
    'wishlist.toastAlready':    '🌱 {name} पहले से आपके बगीचे में है!',
    'wishlist.toastMoved':      '✅ {name} आपके बगीचे में ले जाया गया!',

    // ── FindPlants — page + chrome ─────────────────────────────────
    'findplants.pageTitle':     'मेरी जगह के लिए पौधे खोजें',
    'findplants.header':        '🔮 मेरी जगह के लिए पौधे खोजें',
    'findplants.back':          'वापस',
    'findplants.continue':      'आगे →',
    'findplants.backBtn':       '← वापस',
    'findplants.findMyPlants':  '✨ मेरे पौधे खोजें',

    // Step 1 — Photo
    'findplants.photo.title':       '📸 अपनी जगह दिखाएँ',
    'findplants.photo.subtitle':    'अपनी जगह का प्रकार अपने-आप पहचानने के लिए फ़ोटो अपलोड करें (वैकल्पिक)',
    'findplants.photo.alt':         'आपकी जगह',
    'findplants.photo.retake':      'दोबारा लें',
    'findplants.photo.takePhoto':   'फ़ोटो लें',
    'findplants.photo.replace':     'बदलें',
    'findplants.photo.chooseGallery': 'गैलरी से चुनें',
    'findplants.photo.formats':     'JPG, PNG, अधिकतम 5 MB',
    'findplants.photo.skip':        'छोड़ें',

    // Question headings
    'findplants.q.space':       '🏠 आप पौधा कहाँ रखेंगे?',
    'findplants.q.light':       '☀️ इस जगह को कितनी रोशनी मिलती है?',
    'findplants.q.maintenance': '💧 आप कितना समय दे सकते हैं?',
    'findplants.q.experience':  '🌱 आपको कितना अनुभव है?',

    // Space options (keyed by value)
    'findplants.opt.spaceType.indoor':  'इनडोर (लिविंग/बेडरूम)',
    'findplants.opt.spaceType.balcony': 'बालकनी',
    'findplants.opt.spaceType.window':  'खिड़की की सिल',
    'findplants.opt.spaceType.outdoor': 'बाहरी बगीचा',

    // Light options (keyed by value)
    'findplants.opt.lightCondition.direct-sun':      'सीधी धूप (4–6+ घंटे)',
    'findplants.opt.lightCondition.bright-indirect': 'तेज़ अप्रत्यक्ष रोशनी',
    'findplants.opt.lightCondition.medium':          'मध्यम (खिड़की के पास)',
    'findplants.opt.lightCondition.low':             'कम (खिड़की से दूर)',
    'findplants.opt.lightCondition.morning-sun':     'केवल सुबह की धूप',
    'findplants.opt.lightCondition.afternoon-sun':   'केवल दोपहर की धूप',
    'findplants.opt.lightCondition.filtered':        'छनी हुई रोशनी (परदे से)',
    'findplants.opt.lightCondition.partial-shade':   'आंशिक छाया',
    'findplants.opt.lightCondition.mostly-shaded':   'ज़्यादातर छाया',

    // Maintenance options (keyed by value)
    'findplants.opt.maintenance.low':         'कम — हफ़्ते में एक बार',
    'findplants.optdesc.maintenance.low':     'सहनशील पौधे जो उपेक्षा में भी टिके रहते हैं',
    'findplants.opt.maintenance.medium':      'मध्यम — हफ़्ते में कुछ बार',
    'findplants.optdesc.maintenance.medium':  'नियमित ध्यान चाहिए, पर रोज़ नहीं',
    'findplants.opt.maintenance.high':        'ज़्यादा — रोज़ देखभाल',
    'findplants.optdesc.maintenance.high':    'पौधे जो लगातार देखभाल से पनपते हैं',

    // Experience options (keyed by value)
    'findplants.opt.experience.beginner': 'शुरुआती — पहला पौधा',
    'findplants.opt.experience.some':     'थोड़ा अनुभव — कुछ पौधे मर गए',
    'findplants.opt.experience.pro':      'माहिर माली — कई साल',

    // Detection + light chips / banners
    'findplants.detectedChip':     '📍 पता चला: {label} ✏️',
    'findplants.lightChip':        '☀️ रोशनी: {label} ✏️',
    'findplants.lightPreselected': '✨ आपकी फ़ोटो से पहले से चुना गया — बदलने के लिए टैप करें',
    'findplants.lightNoDetect':    'फ़ोटो से रोशनी अपने-आप पहचानी नहीं जा सकी — कृपया चुनें',

    // Toasts / errors
    'findplants.toast.lightUpdated': '{label} के लिए रोशनी विकल्प अपडेट हुए',
    'findplants.toast.pickLight':    'नीचे से रोशनी विकल्प चुनें',
    'findplants.toast.noSpace':      'जगह पहचानी नहीं जा सकी — कृपया खुद चुनें।',
    'findplants.error.photoTooLarge': 'फ़ोटो बहुत बड़ी है — अधिकतम 5 MB।',
    'findplants.error.generic':      'कुछ गलत हो गया। कृपया फिर से कोशिश करें।',

    // Loaders
    'findplants.loader.matchTitle':  'आपके लिए सही पौधे खोजे जा रहे हैं…',
    'findplants.loader.matchSub':    'आपकी जगह, रोशनी, जलवायु और देखभाल ज़रूरतों का विश्लेषण',
    'findplants.loader.detectTitle': 'आपकी जगह पहचानी जा रही है…',
    'findplants.loader.detectSub':   'AI आपकी फ़ोटो का विश्लेषण कर रहा है',

    // Results page
    'findplants.results.back':       'वापस',
    'findplants.results.title':      '🌿 आपके लिए सही पौधे',
    'findplants.results.titleCount': '🌿 आपके लिए सही पौधे ({n})',
    'findplants.results.subtitle':   'आपकी जगह और पसंद के आधार पर',
    'findplants.results.chipAll':         'सभी ({n})',
    'findplants.results.chipAvailable':   '✅ उपलब्ध ({n})',
    'findplants.results.chipOutOfStock':  '❌ स्टॉक में नहीं ({n})',
    'findplants.results.showMore':   'और दिखाएँ ({n} और)',
    'findplants.results.savedNote':  'आपके पिछले सत्र से सहेजा गया — नई सिफ़ारिशें चाहिए?',
    'findplants.results.startOver':  'फिर से शुरू करें',
    'findplants.results.emptyTitle': 'सही मेल नहीं मिल सके',
    'findplants.results.emptySub':   'अपनी पसंद बदलकर देखें',
    'findplants.results.emptyStartOver': '← फिर से शुरू करें',
    'findplants.results.inStockBadge':    '✓ स्टॉक में',
    'findplants.results.outOfStockBadge': 'स्टॉक में नहीं',
    'findplants.results.matchBadge': '{n}% मेल',
    'findplants.results.buy':        '🛒 PlantsHub पर खरीदें',
  },
}
