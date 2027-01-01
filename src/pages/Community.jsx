import { useState, useEffect, useRef } from 'react'
import { useStorage } from '../hooks/useStorage.js'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'
import {
  getFeed, createPost, toggleLike, getComments, addComment, timeAgo,
} from '../utils/communityApi.js'

// ─── Photo → base64 helper (same approach as AddPlant.jsx) ──────────────────────
// FileReader → data URL, then a canvas downscale to ≤800px JPEG 80% so the
// photo fits in localStorage. Falls back to the raw base64 if canvas fails.

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('FileReader failed'))
    reader.readAsDataURL(file)
  })
}

async function toBase64(file, maxPx = 800) {
  const raw = await readFileAsBase64(file)
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image()
      i.onload  = () => res(i)
      i.onerror = rej
      i.src = raw
    })
    const ratio  = Math.min(maxPx / img.width, maxPx / img.height, 1)
    const w      = Math.round(img.width  * ratio)
    const h      = Math.round(img.height * ratio)
    const canvas = document.createElement('canvas')
    canvas.width  = w
    canvas.height = h
    canvas.getContext('2d').drawImage(img, 0, 0, w, h)
    return canvas.toDataURL('image/jpeg', 0.8)
  } catch {
    return raw
  }
}

// First initial for the avatar bubble.
function initialOf(name) {
  const s = (name || '').trim()
  return s ? s[0].toUpperCase() : '?'
}

// ─── Avatar bubble ──────────────────────────────────────────────────────────────

function Avatar({ name, color, size = 40 }) {
  return (
    <div style={{
      width:          size,
      height:         size,
      borderRadius:   '50%',
      background:     color || 'var(--green)',
      color:          '#fff',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      fontWeight:     700,
      fontSize:       size * 0.42,
      flexShrink:     0,
      fontFamily:     'var(--font-body)',
      lineHeight:     1,
    }}>
      {initialOf(name)}
    </div>
  )
}

// ─── Single post card ───────────────────────────────────────────────────────────

function PostCard({ post, t }) {
  const [likes,     setLikes]     = useState(post.likes)
  const [likedByMe, setLikedByMe] = useState(post.likedByMe)
  const [likeBusy,  setLikeBusy]  = useState(false)

  const [open,         setOpen]         = useState(false)
  const [comments,     setComments]     = useState(null)   // null = not loaded
  const [loadingC,     setLoadingC]     = useState(false)
  const [commentCount, setCommentCount] = useState(post.commentCount || 0)

  const [draft,    setDraft]    = useState('')
  const [sending,  setSending]  = useState(false)

  async function handleLike() {
    if (likeBusy) return
    // Optimistic toggle, reconciled with the API result.
    setLikeBusy(true)
    const nextLiked = !likedByMe
    setLikedByMe(nextLiked)
    setLikes(n => Math.max(0, n + (nextLiked ? 1 : -1)))
    try {
      const res = await toggleLike(post.id)
      setLikes(res.likes)
      setLikedByMe(res.likedByMe)
    } catch {
      // Roll back on failure.
      setLikedByMe(likedByMe)
      setLikes(post.likes)
    } finally {
      setLikeBusy(false)
    }
  }

  async function loadComments() {
    setLoadingC(true)
    try {
      const list = await getComments(post.id)
      setComments(list)
      setCommentCount(list.length)
    } catch {
      setComments([])
    } finally {
      setLoadingC(false)
    }
  }

  function toggleComments() {
    const next = !open
    setOpen(next)
    if (next && comments === null) loadComments()
  }

  async function handleSend() {
    const text = draft.trim()
    if (!text || sending) return
    setSending(true)
    try {
      const c = await addComment(post.id, text)
      setComments(prev => [...(prev || []), c])
      setCommentCount(n => n + 1)
      setDraft('')
    } catch {
      /* keep the draft so the user can retry */
    } finally {
      setSending(false)
    }
  }

  return (
    <div style={{
      background:   '#fff',
      borderRadius: '16px',
      boxShadow:    '0 2px 8px rgba(0,0,0,0.06)',
      overflow:     'hidden',
      marginBottom: '14px',
    }}>
      {/* Header: avatar, name, time */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px 10px' }}>
        <Avatar name={post.author} color={post.avatarColor} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.2 }}>
            {post.author}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
            {timeAgo(post.createdAt)}
          </div>
        </div>
        {post.plantName && (
          <span style={{
            fontSize:     '11px',
            fontWeight:   600,
            color:        'var(--green)',
            background:   '#E8F5F0',
            borderRadius: '99px',
            padding:      '4px 10px',
            whiteSpace:   'nowrap',
            maxWidth:     '40%',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
          }}>
            🌿 {post.plantName}
          </span>
        )}
      </div>

      {/* Caption */}
      {post.caption && (
        <div style={{
          padding:    '0 14px 12px',
          fontSize:   '14px',
          lineHeight: 1.55,
          color:      'var(--text)',
          whiteSpace: 'pre-wrap',
          wordBreak:  'break-word',
        }}>
          {post.caption}
        </div>
      )}

      {/* Photo */}
      {post.photo && (
        <div style={{ padding: '0 14px 12px' }}>
          <img
            src={post.photo}
            alt=""
            loading="lazy"
            style={{
              width:        '100%',
              borderRadius: '12px',
              display:      'block',
              maxHeight:    '420px',
              objectFit:    'cover',
            }}
          />
        </div>
      )}

      {/* Actions: like + comment toggle */}
      <div style={{
        display:    'flex',
        alignItems: 'center',
        gap:        '18px',
        padding:    '0 14px 12px',
      }}>
        <button
          onClick={handleLike}
          aria-label={t('community.like')}
          style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '6px',
            background: 'none',
            border:     'none',
            cursor:     'pointer',
            padding:    '4px 0',
            fontFamily: 'var(--font-body)',
            color:      likedByMe ? '#E0245E' : 'var(--muted)',
            fontSize:   '14px',
            fontWeight: 500,
          }}
        >
          <span style={{ fontSize: '18px', lineHeight: 1 }}>{likedByMe ? '♥' : '♡'}</span>
          <span>{t('community.likeCount', { n: likes })}</span>
        </button>

        <button
          onClick={toggleComments}
          aria-label={open ? t('community.hideComments') : t('community.viewComments')}
          style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '6px',
            background: 'none',
            border:     'none',
            cursor:     'pointer',
            padding:    '4px 0',
            fontFamily: 'var(--font-body)',
            color:      'var(--muted)',
            fontSize:   '14px',
            fontWeight: 500,
          }}
        >
          <span style={{ fontSize: '17px', lineHeight: 1 }}>💬</span>
          <span>{t('community.commentCount', { n: commentCount })}</span>
        </button>
      </div>

      {/* Inline comments */}
      {open && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 14px' }}>
          {loadingC ? (
            <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
              {t('community.loadingComments')}
            </div>
          ) : (comments && comments.length > 0) ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {comments.map(c => (
                <div key={c.id} style={{ display: 'flex', gap: '8px' }}>
                  <Avatar name={c.author} color="var(--green)" size={28} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '13px', lineHeight: 1.4, color: 'var(--text)', wordBreak: 'break-word' }}>
                      <span style={{ fontWeight: 600 }}>{c.author}</span>{' '}
                      {c.text}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>
                      {timeAgo(c.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
              {t('community.noComments')}
            </div>
          )}

          {/* Add comment */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <input
              type="text"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSend() }}
              placeholder={t('community.commentPlaceholder')}
              style={{
                flex:         1,
                minWidth:     0,
                padding:      '10px 12px',
                fontSize:     '14px',
                fontFamily:   'var(--font-body)',
                color:        'var(--text)',
                background:   '#f0ede6',
                border:       '1px solid var(--border)',
                borderRadius: '20px',
                outline:      'none',
                boxSizing:    'border-box',
              }}
            />
            <button
              onClick={handleSend}
              disabled={!draft.trim() || sending}
              style={{
                background:   'var(--green)',
                color:        '#fff',
                border:       'none',
                borderRadius: '20px',
                padding:      '0 16px',
                fontSize:     '13px',
                fontWeight:   600,
                cursor:       (!draft.trim() || sending) ? 'not-allowed' : 'pointer',
                opacity:      (!draft.trim() || sending) ? 0.45 : 1,
                fontFamily:   'var(--font-body)',
                flexShrink:   0,
              }}
            >
              {sending ? t('community.sending') : t('community.send')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function Community() {
  const { t } = useT()
  usePageTitle(t('community.pageTitle'))
  const { getUser } = useStorage()
  const userName = getUser()?.name || 'You'

  const [posts,      setPosts]      = useState([])
  const [nextCursor, setNextCursor] = useState(null)
  const [loading,    setLoading]    = useState(true)   // initial / refresh load
  const [loadingMore, setLoadingMore] = useState(false)
  const [error,      setError]      = useState(false)

  // Composer
  const [caption,   setCaption]   = useState('')
  const [plantName, setPlantName] = useState('')
  const [photo,     setPhoto]     = useState(null)
  const [posting,   setPosting]   = useState(false)
  const fileInputRef = useRef(null)

  async function loadFeed() {
    setLoading(true)
    setError(false)
    try {
      const { posts: list, nextCursor: nc } = await getFeed()
      setPosts(list)
      setNextCursor(nc)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeed()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleLoadMore() {
    if (loadingMore || !nextCursor) return
    setLoadingMore(true)
    try {
      const { posts: more, nextCursor: nc } = await getFeed({ cursor: nextCursor })
      setPosts(prev => [...prev, ...more])
      setNextCursor(nc)
    } catch {
      /* leave existing feed in place */
    } finally {
      setLoadingMore(false)
    }
  }

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const b64 = await toBase64(file)
    setPhoto(b64)
  }

  async function handlePost() {
    const text = caption.trim()
    if ((!text && !photo) || posting) return
    setPosting(true)
    try {
      await createPost({ caption: text, photo, plantName: plantName.trim() || null })
      setCaption('')
      setPlantName('')
      setPhoto(null)
      await loadFeed()
    } catch {
      /* keep composer contents so the user can retry */
    } finally {
      setPosting(false)
    }
  }

  const canPost = (caption.trim().length > 0 || !!photo) && !posting

  return (
    <div style={{
      minHeight:     '100svh',
      background:    '#f0ede6',
      fontFamily:    'var(--font-body)',
      color:         'var(--text)',
      paddingBottom: '88px',
    }}>
      {/* Header */}
      <div style={{
        background:      '#1D9E75',
        padding:         '14px 16px',
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'space-between',
        position:        'sticky',
        top:             0,
        zIndex:          10,
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize:   '18px',
          color:      '#fff',
        }}>
          {t('community.header')}
        </div>
        <button
          onClick={loadFeed}
          aria-label={t('community.refresh')}
          style={{
            background:   'rgba(255,255,255,0.18)',
            color:        '#fff',
            border:       'none',
            borderRadius: '20px',
            padding:      '6px 14px',
            fontSize:     '13px',
            fontWeight:   500,
            cursor:       'pointer',
            fontFamily:   'var(--font-body)',
          }}
        >
          ↻ {t('community.refresh')}
        </button>
      </div>

      <div style={{ padding: '16px' }}>
        {/* Composer */}
        <div style={{
          background:   '#fff',
          borderRadius: '16px',
          boxShadow:    '0 2px 8px rgba(0,0,0,0.06)',
          padding:      '14px',
          marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Avatar name={userName} color="var(--green)" />
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>
              {t('community.shareUpdate')}
            </div>
          </div>

          <textarea
            value={caption}
            onChange={e => setCaption(e.target.value)}
            placeholder={t('community.captionPlaceholder')}
            style={{
              width:        '100%',
              height:       '72px',
              padding:      '12px',
              fontSize:     '14px',
              fontFamily:   'var(--font-body)',
              color:        'var(--text)',
              background:   '#f0ede6',
              border:       '1px solid var(--border)',
              borderRadius: '12px',
              outline:      'none',
              resize:       'none',
              lineHeight:   1.5,
              boxSizing:    'border-box',
            }}
          />

          {/* Optional plant tag */}
          <input
            type="text"
            value={plantName}
            onChange={e => setPlantName(e.target.value)}
            placeholder={t('community.plantTagPlaceholder')}
            aria-label={t('community.plantTagLabel')}
            style={{
              width:        '100%',
              marginTop:    '10px',
              padding:      '10px 12px',
              fontSize:     '14px',
              fontFamily:   'var(--font-body)',
              color:        'var(--text)',
              background:   '#f0ede6',
              border:       '1px solid var(--border)',
              borderRadius: '12px',
              outline:      'none',
              boxSizing:    'border-box',
            }}
          />

          {/* Photo preview */}
          {photo && (
            <div style={{ marginTop: '12px', position: 'relative' }}>
              <img
                src={photo}
                alt=""
                style={{ width: '100%', borderRadius: '12px', display: 'block', maxHeight: '260px', objectFit: 'cover' }}
              />
              <button
                onClick={() => setPhoto(null)}
                aria-label={t('community.removePhoto')}
                style={{
                  position:     'absolute',
                  top:          '8px',
                  right:        '8px',
                  background:   'rgba(0,0,0,0.55)',
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '99px',
                  width:        '28px',
                  height:       '28px',
                  fontSize:     '16px',
                  lineHeight:   1,
                  cursor:       'pointer',
                  fontFamily:   'var(--font-body)',
                }}
              >
                ×
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFile}
          />

          {/* Composer actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px' }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                background:   '#fff',
                color:        'var(--green)',
                border:       '1.5px solid var(--green)',
                borderRadius: '12px',
                padding:      '8px 14px',
                fontSize:     '13px',
                fontWeight:   500,
                cursor:       'pointer',
                fontFamily:   'var(--font-body)',
              }}
            >
              📷 {photo ? t('community.changePhoto') : t('community.addPhoto')}
            </button>

            <button
              onClick={handlePost}
              disabled={!canPost}
              style={{
                marginLeft:   'auto',
                background:   'var(--green)',
                color:        '#fff',
                border:       'none',
                borderRadius: '12px',
                padding:      '8px 22px',
                fontSize:     '14px',
                fontWeight:   600,
                cursor:       canPost ? 'pointer' : 'not-allowed',
                opacity:      canPost ? 1 : 0.45,
                fontFamily:   'var(--font-body)',
              }}
            >
              {posting ? t('community.posting') : t('community.post')}
            </button>
          </div>
        </div>

        {/* Feed */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)', fontSize: '14px' }}>
            {t('community.loading')}
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '14px' }}>
              {t('community.loadError')}
            </div>
            <button
              onClick={loadFeed}
              style={{
                background:   'var(--green)',
                color:        '#fff',
                border:       'none',
                borderRadius: '20px',
                padding:      '10px 24px',
                fontSize:     '13px',
                fontWeight:   500,
                cursor:       'pointer',
                fontFamily:   'var(--font-body)',
              }}
            >
              ↻ {t('community.refresh')}
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '56px', lineHeight: 1, marginBottom: '14px' }}>🌿</div>
            <div style={{ fontSize: '16px', color: '#555', marginBottom: '6px' }}>
              {t('community.emptyTitle')}
            </div>
            <div style={{ fontSize: '13px', color: '#888' }}>
              {t('community.emptySubtitle')}
            </div>
          </div>
        ) : (
          <>
            {posts.map(post => (
              <PostCard key={post.id} post={post} t={t} />
            ))}

            {nextCursor && (
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                style={{
                  display:      'block',
                  width:        '100%',
                  background:   '#fff',
                  color:        'var(--green)',
                  border:       '1.5px solid var(--green)',
                  borderRadius: '12px',
                  padding:      '12px',
                  fontSize:     '14px',
                  fontWeight:   600,
                  cursor:       loadingMore ? 'not-allowed' : 'pointer',
                  opacity:      loadingMore ? 0.6 : 1,
                  fontFamily:   'var(--font-body)',
                  marginTop:    '4px',
                }}
              >
                {loadingMore ? t('community.loadingMore') : t('community.loadMore')}
              </button>
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
