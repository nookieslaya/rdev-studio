// Days are whole numbers since 1970, so time zones and clock changes cannot move them.
export const day = (y, m, d) => Date.UTC(y, m, d) / 864e5
export const date = n => new Date(n * 864e5)
export const iso = n => date(n).toISOString().slice(0, 10)
export const fromIso = text => /^\d{4}-\d\d-\d\d$/.test(text) ? Date.parse(text) / 864e5 : null
export const weekday = n => (date(n).getUTCDay() + 6) % 7
export function today() { const now = new Date(); return day(now.getFullYear(), now.getMonth(), now.getDate()) }
const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
const days = 'mon tue wed thu fri sat sun'.split(' ')
const month = word => months.indexOf(word?.slice(0, 3))
function valid(y, m, d) { const n = day(y, m, d); return m >= 0 && date(n).getUTCMonth() === m && d > 0 ? n : null }
function one(text, now, after) {
  text = text.trim()
  let hit
  if (text === 'today') return now
  if (text === 'tomorrow') return now + 1
  if (hit = text.match(/^in (\d{1,3}) days?$/)) return now + +hit[1]
  if (hit = text.match(/^(?:next )?(mon|tue|wed|thu|fri|sat|sun)[a-z]*$/)) {
    const base = after ?? now
    return base + ((days.indexOf(hit[1]) - weekday(base) + 6) % 7) + 1
  }
  if (fromIso(text) != null) return fromIso(text)
  hit = text.match(/^(\d{1,2})(?:st|nd|rd|th)? ([a-z]{3,})(?: (\d{4}))?$/)
  const flipped = text.match(/^([a-z]{3,}) (\d{1,2})(?:st|nd|rd|th)?(?:,? (\d{4}))?$/)
  if (flipped) hit = [0, flipped[2], flipped[1], flipped[3]]
  if (hit) {
    const year = date(after ?? now).getUTCFullYear(), m = month(hit[2])
    if (hit[3]) return valid(+hit[3], m, +hit[1])
    const n = valid(year, m, +hit[1])
    return n != null && n < (after ?? now) ? valid(year + 1, m, +hit[1]) : n
  }
  if (after != null && (hit = text.match(/^(\d{1,2})(?:st|nd|rd|th)?$/))) {
    const start = date(after)
    return valid(start.getUTCFullYear(), start.getUTCMonth(), +hit[1])
  }
  return null
}
// "12-18 jan", "jan 12 to 18", "fri to mon", "next weekend", "3 nights from friday"
export function read(text, now = today()) {
  text = text.toLowerCase().replace(/[,.]/g, ' ').replace(/\s+/g, ' ').trim()
  let hit
  if (hit = text.match(/^(this |next )?weekend$/)) {
    const friday = now + (4 - weekday(now) + 7) % 7 + (hit[1] === 'next ' ? 7 : 0)
    return [friday, friday + 2]
  }
  if (text === 'next week') { const monday = now + 7 - weekday(now); return [monday, monday + 6] }
  if (hit = text.match(/^(\d{1,2}) (night|day|week)s?(?: from (.+))?$/)) {
    const start = hit[3] ? one(hit[3], now) : now
    return start == null ? null : [start, start + (hit[2] === 'week' ? 7 : 1) * hit[1]]
  }
  if (hit = text.match(/^(\d{1,2}) ?(?:-|–|—|to) ?(\d{1,2}) ([a-z]{3,}.*)$/)) {
    const start = one(`${hit[1]} ${hit[3]}`, now)
    return start == null ? null : pair(start, one(hit[2], now, start))
  }
  const words = / (?:to|until) /
  const parts = fromIso(text) != null ? [text] : text.split(words.test(text) ? words : / ?[-–—] ?/)
  const start = one(parts[0], now)
  if (start == null || parts.length > 2) return null
  return parts[1] ? pair(start, one(parts[1], now, start)) : [start, null]
}
const pair = (start, end) => end == null || end <= start ? null : [start, end]
