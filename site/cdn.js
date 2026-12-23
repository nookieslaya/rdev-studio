import pkg from '../package.json' with {type:'json'}

export const version = pkg.version
export const library = name => `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/${name}.js`

export const photoTag = 'v0.39.0'
// The commit that added the photos of the ready sections.
export const sectionTag = '3fbc2958a2f82c8802390885af3e886f6c872989'
// StackBlitz blocks photos from our own host. After adding a photo, point the tag at a release that has it.
export const assetUrls = (text, tag = photoTag) => text.replace(/(?:https?:\/\/[^/\s"']+)?(?<!\/public)\/(photos|fonts)\//g, `https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@${tag}/public/$1/`)
