declare module 'virtual:compass-visuals' {
 const assets: readonly (import('./question-led/visualAsset').VisualAsset & {dataUrl:string})[]
 export default assets
}
