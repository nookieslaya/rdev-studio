import pkg from '../package.json' with {type:'json'}

export const version = pkg.version
export const library = name => `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/${name}.js`

export const photoTag = 'c53be02ffa6d982fffdf5d20fc6f28d0aa44bfbd'
// Both point at the commit that added the last photos: the previews and the ready sections.
export const sectionTag = 'c53be02ffa6d982fffdf5d20fc6f28d0aa44bfbd'
// StackBlitz blocks photos from our own host. After adding a photo, point the tag at a release that has it.
export const assetUrls = (text, tag = photoTag) => text.replace(/(?:https?:\/\/[^/\s"']+)?(?<!\/public)\/(photos|fonts)\//g, `https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@${tag}/public/$1/`)
