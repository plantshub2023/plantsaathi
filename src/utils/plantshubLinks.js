// Append consistent UTM attribution parameters to outbound plantshub.in links
// so orders driven by PlantSaathi show up cleanly in WooCommerce / Analytics.
export function withPlantshubUtm(rawUrl, campaign = 'catalogue', content = '') {
  if (!rawUrl) return 'https://plantshub.in/?utm_source=plantsaathi&utm_medium=app'
  try {
    const u = new URL(rawUrl)
    if (!u.hostname.endsWith('plantshub.in')) return rawUrl
    if (!u.searchParams.has('utm_source')) u.searchParams.set('utm_source', 'plantsaathi')
    if (!u.searchParams.has('utm_medium')) u.searchParams.set('utm_medium', 'app')
    if (campaign && !u.searchParams.has('utm_campaign')) {
      u.searchParams.set('utm_campaign', campaign)
    }
    if (content && !u.searchParams.has('utm_content')) {
      u.searchParams.set('utm_content', String(content).slice(0, 60))
    }
    return u.toString()
  } catch {
    return rawUrl
  }
}
