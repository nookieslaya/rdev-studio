// Where the whole source photo lies, as fractions of its box, with object-fit and object-position applied.
export function photoRect(img) {
  const {objectFit, objectPosition} = getComputedStyle(img)
  const {clientWidth: width, clientHeight: height, naturalWidth, naturalHeight} = img
  if (objectFit === 'fill' || !width || !height || !naturalWidth || !naturalHeight) return {x: 0, y: 0, width: 1, height: 1}
  const contain = Math.min(width / naturalWidth, height / naturalHeight)
  const scale = {
    cover: Math.max(width / naturalWidth, height / naturalHeight),
    contain, none: 1, 'scale-down': Math.min(1, contain)
  }[objectFit] ?? 1
  const w = naturalWidth * scale / width
  const h = naturalHeight * scale / height
  // Computed positions look like "50% 20px" or "calc(100% - 10px) 0%".
  const [left = '50%', top = '50%'] = objectPosition.match(/calc\([^)]*\)|[^\s]+/g) ?? []
  const place = (position, size, box) => {
    let offset = 0
    for (const [, sign, number, unit] of position.matchAll(/([+-]?)\s*([\d.]+)(%|px)/g)) {
      offset += (sign === '-' ? -1 : 1) * number * (unit === '%' ? (1 - size) / 100 : 1 / box)
    }
    return offset
  }
  return {x: place(left, w, width), y: place(top, h, height), width: w, height: h}
}
