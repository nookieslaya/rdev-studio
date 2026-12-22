import pkg from '../package.json' with {type:'json'}

export const version = pkg.version
export const library = name => `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/${name}.js`

export const photoTag = 'v0.39.0'
const assets = `https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@${photoTag}/public`
// StackBlitz blocks photos from our own host. After adding a photo, point the tag at a release that has it.
export const assetUrls = text => text.replace(/(?:https?:\/\/[^/\s"']+)?(?<!\/public)\/(photos|fonts)\//g, assets + '/$1/')
