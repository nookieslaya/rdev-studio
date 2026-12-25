// Your things. `kinds` holds a name, and a price and facts when they differ. product.html?p=canoe shows the canoe.
const goods = {
  tent:{name:'Snowfield tent', cost:420, photo:'/photos/camp.webp', srcset:'/photos/camp-960.webp 960w, /photos/camp.webp 2200w', position:'92% 100%', alt:'Yellow tents in the snow below high mountains', line:'Stands up in a storm and packs down to the size of a loaf.',
    kinds:[['Two people'], ['Three people', 510, {Weight:'3.4 kg', Poles:'Aluminium, eight'}]], facts:{Weight:'2.9 kg', 'Coldest night':'−28 °C', Poles:'Aluminium, six'}},
  canoe:{name:'Lake canoe', cost:1180, photo:'/photos/canoe.webp', srcset:'/photos/canoe-960.webp 960w, /photos/canoe.webp 2400w', alt:'A woman paddling a canoe on a turquoise lake', line:'Light enough for one person to carry from the car to the water.',
    kinds:[['Green'], ['Natural']], facts:{Weight:'22 kg', Length:'4.7 m', Carries:'360 kg'}},
  coat:{name:'Forest parka', cost:260, photo:'/photos/parka.webp', srcset:'/photos/parka-960.webp 960w, /photos/parka.webp 2400w', alt:'A person in a blue parka among tall pines', line:'Long enough to sit down on a cold rock.',
    kinds:[['S'], ['M'], ['L'], ['XL']], facts:{Shell:'Waxed cotton', Lining:'Wool', Pockets:'Four, one hidden'}},
  gloves:{name:'Knitted gloves', cost:38, photo:'/photos/mug.webp', srcset:'/photos/mug.webp 1500w, /photos/mug-2400.webp 2400w', alt:'Hands in wool gloves holding hot coffee', line:'Thin enough to hold a cup, warm enough to forget it.',
    kinds:[['Small'], ['Large']], facts:{Wool:'100%', 'Made in':'Lofoten', Wash:'By hand'}},
  harness:{name:'Trail harness', cost:54, photo:'/photos/husky.webp', srcset:'/photos/husky.webp 1500w, /photos/husky-2400.webp 2400w', position:'62% 50%', alt:'A husky in a harness', line:'Tested by eleven dogs who pull for a living.',
    kinds:[['Medium dog'], ['Large dog', 59, {Webbing:'50 mm'}]], facts:{Webbing:'38 mm', Buckles:'Steel', Reflects:'Yes'}},
  wood:{name:'Birch firewood', cost:12, photo:'/photos/fire.webp', srcset:'/photos/fire.webp 1500w, /photos/fire-2400.webp 2400w', alt:'A woman by a large campfire', line:'Ten dry kilos. Burns for one long conversation.',
    kinds:[['One bag'], ['Four bags', 44, {Bag:'4 × 10 kg'}]], facts:{Dried:'Two winters', Bag:'10 kg', Smoke:'Almost none'}},
  night:{name:'A night in the cabin', cost:155, photo:'/photos/houses.webp', srcset:'/photos/houses-960.webp 960w, /photos/houses.webp 2400w', position:'66% 100%', alt:'Lit houses in the snow under green northern lights', line:'A gift card for someone who needs to be offline.',
    kinds:[['By post'], ['By email']], facts:{Valid:'Three winters', Guests:'One', Includes:'Breakfast'}}
}

export function connect(page) {
  page.goods = goods
  return () => {}
}
