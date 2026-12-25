// Ready sections: one page for each kind, with a few layouts. The files are in examples/sections/<kind>/<layout>.
// Whole sites work the same way: their layouts are the pages of one site, in examples/pages/<kind>/<page>.
// The styles and the scripts are in the library, in effects/sections, so the code holds only the content.
export const sections = {
  heroes:{layouts:{peak:'Peak', wall:'Yellow wall', grow:'Growing photo', night:'Pick a night', board:'Board', fan:'Card fan'}},
  features:{layouts:{mosaic:'Mosaic', hours:'Night by the hour', ledger:'Ledger', programme:'Programme'}},
  pricing:{layouts:{plans:'Joined columns', calculator:'Build your trip', compare:'Compare'}},
  testimonials:{layouts:{voice:'One big voice', postcards:'Postcards', guestbook:'Guest book'}},
  galleries:{layouts:{rows:'Even rows', walk:'Sideways walk', pile:'Pile of prints'}},
  faq:{layouts:{beside:'Side by side', topics:'By topic', short:'All open', answers:'Short answers'}},
  contact:{layouts:{form:'Photo and form', address:'Big address'}},
  'call-to-action':{layouts:{shout:'Shout', lights:'Under the lights', signup:'One line', board:'Board'}},
  club:{site:true, look:'flap', layouts:{home:'Home'}},
  company:{site:true, layouts:{home:'Home', lights:'Northern lights', weekend:'Cabin weekend', winter:'Long winter', contact:'Contact'}},
  shop:{site:true, layouts:{shop:'All things', product:'One thing'}},
  app:{site:true, element:'desk', layouts:{tonight:'Tonight', bookings:'Bookings', settings:'Settings'}}
}
// `read` returns the text of a file in examples/, or undefined.
export function sectionParts(kind, layout, read) {
  const {site, element = kind, look} = sections[kind], path = `${site ? 'pages' : 'sections'}/${kind}/${layout}`
  return {name:element, site, look, colors:site && siteColors[kind] ? Object.values(siteColors[kind])[0] : {}, html:read(path + '.html'), js:read(path + '.js')}
}
// A layout with a page of its own and more settings. `own` holds the colors it has without any of yours.
export const templates = {
  hero:(read, headline = 'Your headline goes here') => {
    const parts = sectionParts('heroes', 'fan', read)
    return {...parts, html:parts.html.replace('Your headline goes here', () => headline), own:{accent:'#ff7a4d', 'on-accent':'#1d0c05', paper:'#0b1220', ink:'#eef3fb'}}
  }
}
export const firstLayout = kind => Object.keys(sections[kind].layouts)[0]

// Color sets of the whole sites, each taken from the photos on its pages. The first one is in the files.
const day = {error:'#a81f36', 'error-soft':'#f7d5d6', success:'#12684a', 'success-soft':'#cde9d8', warning:'#7d4700', 'warning-soft':'#fbe3bd'}
const dark = {error:'#ff9a9f', 'error-soft':'#4a2a30', success:'#8be3b0', 'success-soft':'#1f4437', warning:'#ffc777', 'warning-soft':'#4b3a20'}
export const siteColors = {
  company:{
    Cabin:{...day, accent:'#143b45', 'on-accent':'#ffffff', paper:'#ffffff', ink:'#12282f', pop:'#ffb65c', 'on-pop':'#12282f', radius:'4px'},
    Aurora:{...day, accent:'#3a2f63', 'on-accent':'#ffffff', paper:'#f7f6fb', ink:'#221c38', pop:'#a4e6b2', 'on-pop':'#1d1833', radius:'4px'},
    Night:{...dark, accent:'#7fe3a8', 'on-accent':'#08201a', paper:'#0e1f26', ink:'#eef5f3', pop:'#ffb65c', 'on-pop':'#231500', radius:'4px'}
  },
  shop:{
    Tent:{...day, accent:'#ae1f2d', 'on-accent':'#ffffff', paper:'#f5f7f8', ink:'#1d2329', pop:'#f4c537', 'on-pop':'#1d2329', radius:'8px'},
    Lake:{...day, accent:'#0d5c68', 'on-accent':'#ffffff', paper:'#ffffff', ink:'#0f2a30', pop:'#9fe0e4', 'on-pop':'#0f2a30', radius:'8px'},
    Fire:{...dark, accent:'#ff9d52', 'on-accent':'#241004', paper:'#1c1512', ink:'#f8efe6', pop:'#74301b', 'on-pop':'#ffffff', radius:'8px'}
  },
  app:{
    Ice:{...day, accent:'#1c5a7a', 'on-accent':'#ffffff', paper:'#fbfcfd', ink:'#16242e', pop:'#cfe5ef', 'on-pop':'#16242e', radius:'10px'},
    Moss:{...day, accent:'#2f5d3a', 'on-accent':'#ffffff', paper:'#fbfcf9', ink:'#1b261d', pop:'#d7e8c6', 'on-pop':'#1b261d', radius:'10px'},
    Night:{...dark, accent:'#8fd0ee', 'on-accent':'#06202c', paper:'#131c24', ink:'#edf3f7', pop:'#2c4d60', 'on-pop':'#ffffff', radius:'10px'}
  }
}
