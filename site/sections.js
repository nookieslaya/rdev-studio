// Ready sections: one page for each kind, with a few layouts. The files are in examples/sections/<kind>/<layout>.
export const sections = {
  heroes:{layouts:{peak:'Peak', wall:'Yellow wall', grow:'Growing photo', night:'Pick a night'}},
  features:{layouts:{mosaic:'Mosaic', hours:'Night by the hour', ledger:'Ledger'}},
  pricing:{layouts:{plans:'Joined columns', calculator:'Build your trip', compare:'Compare'}},
  testimonials:{layouts:{voice:'One big voice', postcards:'Postcards', guestbook:'Guest book'}},
  galleries:{layouts:{rows:'Even rows', walk:'Sideways walk', pile:'Pile of prints'}},
  faq:{layouts:{beside:'Side by side', topics:'By topic', short:'All open'}},
  contact:{layouts:{form:'Photo and form', address:'Big address'}},
  'call-to-action':{layouts:{shout:'Shout', lights:'Under the lights', signup:'One line'}}
}
export const firstLayout = kind => Object.keys(sections[kind].layouts)[0]
