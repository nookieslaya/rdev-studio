const paths={
  holo:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="m5 14 14-8M5 20 19 12"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  star:'<path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3-5.6-3.1-5.6 3.1L7.6 14 3 9.6l6.3-.8z"/>',
  back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  forward:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  ripple:'<path d="M2 8q3-5 7 0t7 0 6 0M2 15q3-5 7 0t7 0 6 0"/>',
  echo:'<path d="M3 17 8 5l5 12m-8-4h6m1-8 5 12m-1-12 5 12"/>',
  slats:'<path d="M3 6v13m4-16v15m5-13v16m5-19v16m4-13v14"/>',
  signature:'<path d="m4 16 2-6L16 2l4 4-10 10-6 1zm-2 5h20"/>',
  trace:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m6 12 4 4 8-9"/>',
  scale:'<path d="M3 8h18M5 14v4m4-4v2m4-2v4m4-4v2m4-2v4"/><circle cx="10" cy="8" r="2"/>',
  note:'<path d="M4 5v14M9 9h11M9 15h7"/>',
  attach:'<path d="m8 13 7-7a3 3 0 0 1 4 4L9 20a5 5 0 0 1-7-7L13 2m3 6-9 9"/>',
  receipt:'<path d="m4 12 5 5L20 6"/>',
  bevel:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M6 13V8q0-2 2-2h5"/>',
  press:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="6"/>',
  halftone:'<circle cx="6" cy="7" r="3"/><circle cx="15" cy="7" r="2"/><circle cx="7" cy="16" r="2"/><circle cx="16" cy="16" r="1"/>',
  lenticular:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 5v14m5-14v14m5-14v14"/>',
  aperture:'<circle cx="12" cy="12" r="9"/><path d="m8 4 6 10m6-6H9m7 12-6-10"/>',
  peel:'<path d="M3 3h10l8 8v10H3zM13 3v8h8"/>',
  seam:'<path d="M4 4v16m16-16v16M4 13c6 6 10-8 16-2"/>',
  magnet:'<path d="M4 5v8a8 8 0 0 0 16 0V5h-4v8a4 4 0 0 1-8 0V5zM4 9h4m8 0h4"/>',
  dropdown:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m14 10 3 3 3-3M5 12h5"/>',
  raster:'<path d="M3 3h6v6H3zm10 0h4v4h-4zM3 13h5v5H3zm9-3h4v4h-4zm6 7h3v3h-3z"/>',
  diorama:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h12v8H6z"/>',
  prism:'<path d="m12 3 10 17H2zM12 3l3 17m-3-17L8 20"/>',
  tiles:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  light:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5M3 7l9 5v10"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4"/>',
  logo:'<path fill="currentColor" stroke="none" d="m3 7 9-5 9 5-9 5zM3 10l9 5 9-5v4l-9 5-9-5zm0 7 9 5 9-5v3l-9 5-9-5z" transform="translate(0 -1)"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-4-14-3 18"/>',
  mouse:'<path d="m5 3 14 10-7 1-3 7z"/>',
  sliders:'<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>'
}

export const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`

export function drawIcons(root = document) {
  for (const element of root.querySelectorAll('[data-icon]')) element.innerHTML = icon(element.dataset.icon)
}
