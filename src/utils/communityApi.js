// ─── Community feed data layer + API contract ──────────────────────────────────
//
// MOCK-FIRST. Every function here is async and returns a Promise, so swapping
// the localStorage mock for real `fetch()` calls is a one-line change per
// function — flip USE_MOCK to false and fill in the marked `if (!USE_MOCK)`
// stubs. The UI (src/pages/Community.jsx) never touches localStorage directly;
// it only awaits the exported functions, so it is already wired for the real
// backend.
//
// ════════════════════════════════════════════════════════════════════════════
//  REST CONTRACT — for the PHP/MySQL backend (mirrors the auth /api/*.php style)
// ════════════════════════════════════════════════════════════════════════════
//
//  GET  /api/community.php?action=feed&cursor=<cursor|empty>
//    → 200 {
//        posts: [
//          {
//            id:           "post_1700000000000",   // string, server-generated
//            author:       "Priya",                // display name (not translated)
//            avatarColor:  "#1D9E75",              // hex; UI tints the initial bubble
//            plantName:    "Money Plant" | null,    // optional plant tag chip
//            caption:      "My money plant rooted!",// post body text
//            photo:        "<dataURL|https url>" | null,
//            likes:        12,                      // total like count
//            likedByMe:    false,                   // whether the current user liked it
//            commentCount: 2,                       // total comments (for the count pill)
//            createdAt:    "2026-05-21T08:30:00.000Z" // ISO 8601 UTC
//          },
//          …
//        ],
//        nextCursor: "<opaque cursor>" | null       // null when no more pages
//      }
//
//  POST /api/community.php?action=post
//    body { caption: string, photo: string|null, plantName: string|null }
//    → 200 { post: { …same shape as a feed post… } }   // the freshly created post
//
//  POST /api/community.php?action=like
//    body { postId: string }
//    → 200 { likes: number, likedByMe: boolean }       // server toggles + returns new state
//
//  POST /api/community.php?action=comment
//    body { postId: string, text: string }
//    → 200 { comment: { id: string, author: string, text: string, createdAt: string(ISO) } }
//
//  GET  /api/community.php?action=comments&postId=<id>
//    → 200 { comments: [ { id, author, text, createdAt }, … ] }   // oldest → newest
//
//  Notes for the backend:
//   • Identify the current user from the session/JWT (same mechanism as auth).
//     `author`/`avatarColor` for new posts & comments come from that user.
//   • `cursor` is opaque to the client — keyset pagination on createdAt+id is fine.
//   • Timestamps are ISO 8601 UTC; the client renders relative time via timeAgo().
// ════════════════════════════════════════════════════════════════════════════

// ─── Mock toggle ───────────────────────────────────────────────────────────────
// Flip to false once /api/community.php is live, then fill the `if (!USE_MOCK)`
// branches below with real fetch() calls.
const USE_MOCK = true

// Versioned localStorage bucket for the mock feed.
const MOCK_KEY = 'communityFeed_mock'

// How many posts a single "page" of the mock feed returns.
const PAGE_SIZE = 4

// Endpoint the real implementation will hit (kept here so the stubs are ready).
const API_BASE = '/api/community.php'

// ─── Relative-time helper ───────────────────────────────────────────────────────
// Compact "just now" / "5m" / "2h" / "3d" / "2w" label from an ISO timestamp.
// Used by the feed UI; safe against bad/empty input.
export function timeAgo(iso) {
  const then = new Date(iso).getTime()
  if (!iso || Number.isNaN(then)) return ''
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (secs < 45)            return 'now'
  const mins = Math.floor(secs / 60)
  if (mins < 60)            return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)             return `${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7)             return `${days}d`
  const weeks = Math.floor(days / 7)
  if (weeks < 5)            return `${weeks}w`
  const months = Math.floor(days / 30)
  if (months < 12)          return `${months}mo`
  return `${Math.floor(days / 365)}y`
}

// ─── Mock storage helpers ────────────────────────────────────────────────────────

// Build an ISO timestamp `n` hours in the past (for spreading seed posts out).
function hoursAgo(n) {
  return new Date(Date.now() - n * 3600 * 1000).toISOString()
}

// Six realistic seed posts (Indian first names, varied likes, mixed photos,
// timestamps spread across the last several days, a couple with comments).
function seedPosts() {
  return [
    {
      id:           'post_seed_1',
      author:       'Priya',
      avatarColor:  '#1D9E75',
      plantName:    'Money Plant',
      caption:      'My money plant finally rooted! 🌱 Took almost three weeks in water.',
      photo:        null,
      likes:        14,
      likedByMe:    false,
      createdAt:    hoursAgo(2),
      comments: [
        { id: 'cmt_seed_1a', author: 'Arjun', text: 'Congrats! Mine took forever too 😄', createdAt: hoursAgo(1) },
        { id: 'cmt_seed_1b', author: 'Meera', text: 'So pretty 💚', createdAt: hoursAgo(1) },
      ],
    },
    {
      id:           'post_seed_2',
      author:       'Arjun',
      avatarColor:  '#E07A5F',
      plantName:    'Tulsi',
      caption:      'New tulsi for the balcony. Smells amazing in the morning ☀️',
      photo:        null,
      likes:        8,
      likedByMe:    false,
      createdAt:    hoursAgo(7),
      comments: [],
    },
    {
      id:           'post_seed_3',
      author:       'Meera',
      avatarColor:  '#3D5A80',
      plantName:    'Snake Plant',
      caption:      'Repotted my snake plant today. It had outgrown the old pot completely!',
      photo:        null,
      likes:        21,
      likedByMe:    true,
      createdAt:    hoursAgo(26),
      comments: [
        { id: 'cmt_seed_3a', author: 'Priya', text: 'Which soil mix did you use?', createdAt: hoursAgo(20) },
      ],
    },
    {
      id:           'post_seed_4',
      author:       'Rohan',
      avatarColor:  '#9B5DE5',
      plantName:    null,
      caption:      'First flower on my hibiscus this season 🌺 monsoon is treating it well.',
      photo:        null,
      likes:        33,
      likedByMe:    false,
      createdAt:    hoursAgo(50),
      comments: [],
    },
    {
      id:           'post_seed_5',
      author:       'Ananya',
      avatarColor:  '#F2A65A',
      plantName:    'Aloe Vera',
      caption:      'Aloe pups everywhere! Anyone in Pune want one? 🪴',
      photo:        null,
      likes:        17,
      likedByMe:    false,
      createdAt:    hoursAgo(74),
      comments: [
        { id: 'cmt_seed_5a', author: 'Rohan', text: 'Me! DM me 🙌', createdAt: hoursAgo(70) },
      ],
    },
    {
      id:           'post_seed_6',
      author:       'Vikram',
      avatarColor:  '#2EC4B6',
      plantName:    'Curry Leaf',
      caption:      'Curry leaf plant bouncing back after I moved it into more sun. Lesson learned 🌿',
      photo:        null,
      likes:        11,
      likedByMe:    false,
      createdAt:    hoursAgo(98),
      comments: [],
    },
  ]
}

// Read the mock feed, seeding on first run. Stored newest-first.
function readMock() {
  try {
    const raw = localStorage.getItem(MOCK_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch { /* fall through to seed */ }
  const seeded = seedPosts()
  writeMock(seeded)
  return seeded
}

function writeMock(posts) {
  try {
    localStorage.setItem(MOCK_KEY, JSON.stringify(posts))
  } catch { /* localStorage full / unavailable — ignore in mock */ }
}

// Strip the internal `comments` array so the feed payload matches the contract
// (server sends `commentCount`, comments are fetched separately).
function toFeedPost(p) {
  const { comments, ...rest } = p
  return { ...rest, commentCount: Array.isArray(comments) ? comments.length : 0 }
}

// Resolve the signed-in user's display name from the app's `user` blob, with a
// stable fallback. Kept here so the mock attributes new posts/comments to "you".
function currentUserName() {
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    if (u && typeof u.name === 'string' && u.name.trim()) return u.name.trim()
  } catch { /* ignore */ }
  return 'You'
}

// Deterministic-ish brand-friendly color for the current user's avatar bubble.
function colorFor(name) {
  const palette = ['#1D9E75', '#E07A5F', '#3D5A80', '#9B5DE5', '#F2A65A', '#2EC4B6']
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % palette.length
  return palette[h]
}

// ─── API ────────────────────────────────────────────────────────────────────────

// GET feed (paginated). Pass the previous response's `nextCursor` to page on.
export async function getFeed({ cursor } = {}) {
  if (!USE_MOCK) {
    // TODO(real backend): replace with a fetch to /api/community.php
    // const res = await fetch(`${API_BASE}?action=feed&cursor=${encodeURIComponent(cursor || '')}`, {
    //   credentials: 'include',
    // })
    // if (!res.ok) throw new Error(`feed failed: ${res.status}`)
    // return res.json()   // → { posts, nextCursor }
    throw new Error('communityApi.getFeed: real backend not implemented (set USE_MOCK or add fetch)')
  }

  const all = readMock()                                  // newest-first
  const start = cursor ? Math.max(0, parseInt(cursor, 10) || 0) : 0
  const slice = all.slice(start, start + PAGE_SIZE)
  const nextIndex = start + PAGE_SIZE
  const nextCursor = nextIndex < all.length ? String(nextIndex) : null
  return { posts: slice.map(toFeedPost), nextCursor }
}

// POST a new update. Returns the created post (already in feed shape).
export async function createPost({ caption, photo, plantName }) {
  if (!USE_MOCK) {
    // TODO(real backend):
    // const res = await fetch(`${API_BASE}?action=post`, {
    //   method: 'POST',
    //   credentials: 'include',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ caption, photo: photo || null, plantName: plantName || null }),
    // })
    // if (!res.ok) throw new Error(`post failed: ${res.status}`)
    // return (await res.json()).post
    throw new Error('communityApi.createPost: real backend not implemented (set USE_MOCK or add fetch)')
  }

  const name = currentUserName()
  const post = {
    id:           `post_${Date.now()}`,
    author:       name,
    avatarColor:  colorFor(name),
    plantName:    (plantName && plantName.trim()) || null,
    caption:      (caption || '').trim(),
    photo:        photo || null,
    likes:        0,
    likedByMe:    false,
    createdAt:    new Date().toISOString(),
    comments:     [],
  }
  const all = readMock()
  all.unshift(post)                                       // newest-first
  writeMock(all)
  return toFeedPost(post)
}

// Toggle like on a post. Returns the post's new { likes, likedByMe }.
export async function toggleLike(postId) {
  if (!USE_MOCK) {
    // TODO(real backend):
    // const res = await fetch(`${API_BASE}?action=like`, {
    //   method: 'POST',
    //   credentials: 'include',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ postId }),
    // })
    // if (!res.ok) throw new Error(`like failed: ${res.status}`)
    // return res.json()   // → { likes, likedByMe }
    throw new Error('communityApi.toggleLike: real backend not implemented (set USE_MOCK or add fetch)')
  }

  const all = readMock()
  const post = all.find(p => p.id === postId)
  if (!post) throw new Error(`communityApi.toggleLike: unknown post ${postId}`)
  post.likedByMe = !post.likedByMe
  post.likes = Math.max(0, (post.likes || 0) + (post.likedByMe ? 1 : -1))
  writeMock(all)
  return { likes: post.likes, likedByMe: post.likedByMe }
}

// GET comments for a post (oldest → newest).
export async function getComments(postId) {
  if (!USE_MOCK) {
    // TODO(real backend):
    // const res = await fetch(`${API_BASE}?action=comments&postId=${encodeURIComponent(postId)}`, {
    //   credentials: 'include',
    // })
    // if (!res.ok) throw new Error(`comments failed: ${res.status}`)
    // return (await res.json()).comments
    throw new Error('communityApi.getComments: real backend not implemented (set USE_MOCK or add fetch)')
  }

  const all = readMock()
  const post = all.find(p => p.id === postId)
  return post && Array.isArray(post.comments) ? post.comments.slice() : []
}

// POST a comment on a post. Returns the created comment.
export async function addComment(postId, text) {
  if (!USE_MOCK) {
    // TODO(real backend):
    // const res = await fetch(`${API_BASE}?action=comment`, {
    //   method: 'POST',
    //   credentials: 'include',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ postId, text }),
    // })
    // if (!res.ok) throw new Error(`comment failed: ${res.status}`)
    // return (await res.json()).comment
    throw new Error('communityApi.addComment: real backend not implemented (set USE_MOCK or add fetch)')
  }

  const all = readMock()
  const post = all.find(p => p.id === postId)
  if (!post) throw new Error(`communityApi.addComment: unknown post ${postId}`)
  if (!Array.isArray(post.comments)) post.comments = []
  const comment = {
    id:        `cmt_${Date.now()}`,
    author:    currentUserName(),
    text:      (text || '').trim(),
    createdAt: new Date().toISOString(),
  }
  post.comments.push(comment)
  writeMock(all)
  return comment
}
