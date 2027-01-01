// Diagnosis → PlantsHub treatment funnel.
//
// A curated set of plant-care products sold (or searchable) on
// plantshub.in. Each product carries keyword `tags`; matchTreatments()
// scores them against the AI diagnosis text (problem + cause + fixes +
// symptoms) and returns the most relevant few to surface as buy links.
//
// We deliberately link to a PlantsHub *search* for each product rather
// than hardcoding product-page slugs — slugs change, but the search URL
// always lands on live listings. Swap SEARCH() if the store uses a
// different search route.
//
// Display names/blurbs are NOT stored here — they live in the i18n
// module (src/i18n/screens/funnel.js) keyed by id, so the funnel is
// fully translatable. This file holds only language-neutral data:
// id, emoji, match tags, and the store URL.

const SEARCH = (q) => `https://plantshub.in/?s=${encodeURIComponent(q)}&post_type=product`

export const TREATMENTS = [
  {
    id:    'neem_oil',
    emoji: '🌿',
    url:   SEARCH('neem oil'),
    tags:  ['pest', 'aphid', 'mealybug', 'mealy bug', 'mite', 'spider mite',
            'whitefly', 'white fly', 'fungus', 'fungal', 'powdery', 'mildew',
            'sticky', 'honeydew', 'insect', 'scale', 'webbing', 'thrip'],
  },
  {
    id:    'fungicide',
    emoji: '🧪',
    url:   SEARCH('fungicide'),
    tags:  ['fungus', 'fungal', 'spot', 'spots', 'blight', 'mildew', 'powdery',
            'rust', 'mold', 'mould', 'black spot', 'blackspot', 'anthracnose',
            'leaf spot', 'rot', 'damping'],
  },
  {
    id:    'insecticide',
    emoji: '🐛',
    url:   SEARCH('plant insecticide'),
    tags:  ['pest', 'aphid', 'mealybug', 'mealy bug', 'thrip', 'insect', 'bug',
            'infestation', 'scale', 'caterpillar', 'borer', 'beetle', 'damage'],
  },
  {
    id:    'fertilizer',
    emoji: '🌱',
    url:   SEARCH('plant fertilizer'),
    tags:  ['nutrient', 'deficiency', 'pale', 'weak', 'stunt', 'stunted',
            'slow growth', 'no growth', 'nitrogen', 'npk', 'feed', 'fertiliz',
            'leggy', 'undernourish'],
  },
  {
    id:    'micronutrient',
    emoji: '💧',
    url:   SEARCH('plant micronutrient tonic'),
    tags:  ['yellow', 'yellowing', 'chlorosis', 'iron', 'magnesium',
            'deficiency', 'pale', 'micronutrient', 'interveinal'],
  },
  {
    id:    'potting_mix',
    emoji: '🪴',
    url:   SEARCH('potting mix'),
    tags:  ['root rot', 'rot', 'drainage', 'drain', 'repot', 'repotting',
            'compact', 'compacted', 'waterlogged', 'overwater', 'soggy',
            'heavy soil'],
  },
  {
    id:    'cocopeat',
    emoji: '🟤',
    url:   SEARCH('cocopeat compost'),
    tags:  ['soil', 'dry soil', 'compost', 'organic matter', 'amend',
            'water retention', 'cocopeat'],
  },
  {
    id:    'rooting_hormone',
    emoji: '🌾',
    url:   SEARCH('rooting hormone'),
    tags:  ['root', 'roots', 'propagat', 'cutting', 'weak root', 'transplant',
            'recovery'],
  },
]

// Score products by how many of their tags appear in the diagnosis text,
// returning the top `max`. Falls back to staple care products when the AI
// text matches nothing specific, so the funnel is never empty.
export function matchTreatments(diagnosis, max = 3) {
  if (!diagnosis) return []

  const hay = [
    diagnosis.problem,
    diagnosis.cause,
    diagnosis.zone_note,
    diagnosis.product,
    ...(diagnosis.fixes || []),
    ...(diagnosis.symptoms || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  const scored = TREATMENTS
    .map(p => ({ p, score: p.tags.reduce((n, tag) => n + (hay.includes(tag) ? 1 : 0), 0) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)

  if (scored.length === 0) {
    // Nothing specific matched — suggest the two safe staples.
    return TREATMENTS.filter(t => t.id === 'neem_oil' || t.id === 'fertilizer')
  }

  return scored.slice(0, max).map(x => x.p)
}
