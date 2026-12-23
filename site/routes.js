import {effects, retired} from './catalog.js'

export const origin = 'https://effects.rdev.website'
export const homeUrl = () => '/'
export const effectUrl = slug => '/effects/' + slug + '/'
const filters = ['category', 'trigger', 'sort', 'q']

export function galleryUrl(values = {}, url = origin) {
  const params = new URL(url, origin).searchParams
  for (const key of filters) params.delete(key)
  for (const key of filters) if (values[key]) params.set(key, values[key])
  return '/gallery/' + (params.size ? '?' + params : '')
}

export function galleryFilters(url) {
  const params = new URL(url, origin).searchParams
  return Object.fromEntries(filters.map(key => [key, params.get(key)]))
}

export function galleryBack(value) {
  return value?.split(/[?#]/)[0] === galleryUrl() ? value : galleryUrl()
}

export function readRoute(url) {
  const {pathname} = new URL(url, origin)
  const slug = effects.find(effect => effectUrl(effect.slug) === pathname)?.slug
  return {page:slug ? 'detail' : pathname === galleryUrl() ? 'gallery'
    : pathname === homeUrl() || pathname === '/index.html' ? 'home' : 'missing', slug}
}

export function legacyUrl(url) {
  const {pathname, searchParams, hash} = new URL(url, origin)
  if (pathname !== homeUrl() && pathname !== '/index.html') return
  const asked = searchParams.get('effect')
  const slug = retired[asked]?.now ?? asked
  const gallery = searchParams.get('view') === 'gallery'
  if (searchParams.has('effect')) {
    if (!effects.some(effect => effect.slug === slug)) return
    searchParams.delete('effect')
  } else if (!gallery && !filters.some(key => searchParams.has(key))) return
  if (gallery) searchParams.delete('view')
  return (slug ? effectUrl(slug) : galleryUrl()) + (searchParams.size ? '?' + searchParams : '') + hash
}
