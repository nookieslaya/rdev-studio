// An original collectible card, shared by the gallery tile, the home page and the effect page.
export const collectible = (title, artwork, realm, story) => `<div class="collectible">
    <div class="collectible-name"><strong>${title}</strong><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="m12 4 5 7h-2.6l3.6 5h-5v3.5h-2V16H6l3.6-5H7z"/></svg></div>
    ${artwork}
    <div class="collectible-kind"><span>Realm</span><span>${realm}</span></div>
    <p>${story}</p>
    <div class="collectible-foot"><span>25/25</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z"/></svg></div>
  </div>`
export const holoStory = 'Appears only to those who tilt the card toward the light.'
export const holoCard = collectible('Forest Guard', '<img src="/photos/fox.webp" alt="Fox in tall grass">', 'Forest', holoStory)
// Distance from the card edges to the photo: top, right, bottom, left.
export const artArea = '12.9% 7.5% 31.4% 7.5%'
