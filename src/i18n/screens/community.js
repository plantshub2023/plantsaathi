// PlantSaathi i18n — Community feed screen.
//
// Flat key → string map per language, namespace `community.*`, for the social
// feed at src/pages/Community.jsx (share plant updates, like, comment).
//
// `en` and `hi` carry the IDENTICAL set of keys. Missing keys fall back to
// English via t() in ../index.jsx, so a partial translation never blanks.
// Interpolation uses {n}/{name} placeholders, filled via t(key, { ... }).
//
// User & plant data values (names, captions, plant tags) and timestamps are
// NOT translated — only the static UI chrome is. Hindi keeps common loanwords
// where natural (पोस्ट, कमेंट, लाइक, फ़ोटो).

export const community = {
  en: {
    // ── Page chrome ────────────────────────────────────────────────
    'community.pageTitle':       'Community',
    'community.header':          'Community',
    'community.back':            'Back',
    'community.refresh':         'Refresh',

    // ── Composer ───────────────────────────────────────────────────
    'community.shareUpdate':     'Share an update',
    'community.captionPlaceholder': 'What’s growing?',
    'community.plantTagLabel':   'Plant (optional)',
    'community.plantTagPlaceholder': 'e.g. Money Plant',
    'community.addPhoto':        'Add photo',
    'community.changePhoto':     'Change photo',
    'community.removePhoto':     'Remove photo',
    'community.post':            'Post',
    'community.posting':         'Posting…',

    // ── Feed states ────────────────────────────────────────────────
    'community.loading':         'Loading feed…',
    'community.emptyTitle':      'No posts yet',
    'community.emptySubtitle':   'Be the first to share an update 🌱',
    'community.loadError':       'Couldn’t load the feed. Tap refresh to retry.',
    'community.loadMore':        'Load more',
    'community.loadingMore':     'Loading…',

    // ── Post card ──────────────────────────────────────────────────
    'community.like':            'Like',
    'community.likeCount':       '{n}',
    'community.commentCount':    '{n}',
    'community.viewComments':    'View comments',
    'community.hideComments':    'Hide comments',
    'community.noComments':      'No comments yet',
    'community.loadingComments': 'Loading comments…',

    // ── Comment input ──────────────────────────────────────────────
    'community.commentPlaceholder': 'Write a comment…',
    'community.send':            'Send',
    'community.sending':         'Sending…',
  },

  hi: {
    // ── Page chrome ────────────────────────────────────────────────
    'community.pageTitle':       'समुदाय',
    'community.header':          'समुदाय',
    'community.back':            'वापस',
    'community.refresh':         'रिफ़्रेश',

    // ── Composer ───────────────────────────────────────────────────
    'community.shareUpdate':     'अपडेट साझा करें',
    'community.captionPlaceholder': 'क्या उग रहा है?',
    'community.plantTagLabel':   'पौधा (वैकल्पिक)',
    'community.plantTagPlaceholder': 'जैसे मनी प्लांट',
    'community.addPhoto':        'फ़ोटो जोड़ें',
    'community.changePhoto':     'फ़ोटो बदलें',
    'community.removePhoto':     'फ़ोटो हटाएँ',
    'community.post':            'पोस्ट करें',
    'community.posting':         'पोस्ट हो रहा है…',

    // ── Feed states ────────────────────────────────────────────────
    'community.loading':         'फ़ीड लोड हो रही है…',
    'community.emptyTitle':      'अभी कोई पोस्ट नहीं',
    'community.emptySubtitle':   'अपडेट साझा करने वाले पहले व्यक्ति बनें 🌱',
    'community.loadError':       'फ़ीड लोड नहीं हो सकी। दोबारा कोशिश के लिए रिफ़्रेश दबाएँ।',
    'community.loadMore':        'और देखें',
    'community.loadingMore':     'लोड हो रहा है…',

    // ── Post card ──────────────────────────────────────────────────
    'community.like':            'लाइक',
    'community.likeCount':       '{n}',
    'community.commentCount':    '{n}',
    'community.viewComments':    'कमेंट देखें',
    'community.hideComments':    'कमेंट छिपाएँ',
    'community.noComments':      'अभी कोई कमेंट नहीं',
    'community.loadingComments': 'कमेंट लोड हो रहे हैं…',

    // ── Comment input ──────────────────────────────────────────────
    'community.commentPlaceholder': 'कमेंट लिखें…',
    'community.send':            'भेजें',
    'community.sending':         'भेजा जा रहा है…',
  },
}
