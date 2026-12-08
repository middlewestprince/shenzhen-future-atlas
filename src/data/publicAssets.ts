const assets = import.meta.glob(
  ['/public/images/**/*.{jpg,jpeg,png,webp,avif,gif,svg}', '/public/models/**/*.glb'],
  { query: '?url', import: 'default' },
)

export function assetIsBundled(path: string) {
  return Object.prototype.hasOwnProperty.call(assets, '/public/' + path.replace(/^\/+/, ''))
}
