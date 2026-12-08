import * as T from 'three'
import { publicAsset } from '../data/shenzhen'
import { assetIsBundled } from '../data/publicAssets'
import type { Footprint } from './world'

const GLB_MAGIC = 0x46546c67
const JSON_CHUNK = 0x4e4f534a

function validEmbeddedGlb(data: ArrayBuffer) {
  if (data.byteLength < 20) return false
  const view = new DataView(data)
  const size = view.getUint32(12, true)
  if (view.getUint32(0, true) !== GLB_MAGIC || view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== data.byteLength || view.getUint32(16, true) !== JSON_CHUNK ||
      size > data.byteLength - 20) return false
  const manifest = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, size)))
  if (manifest.asset?.version !== '2.0') return false
  const resources: {uri?: string}[] = [...(manifest.buffers ?? []), ...(manifest.images ?? [])]
  const compressed = ['KHR_draco_mesh_compression', 'KHR_texture_basisu', 'EXT_meshopt_compression']
  const extensions: string[] = manifest.extensionsRequired ?? []
  return resources.every(resource => resource.uri === undefined || resource.uri.startsWith('data:')) &&
    !extensions.some(extension => compressed.includes(extension))
}

export async function loadModel(path: string | undefined, signal: AbortSignal) {
  if (!path || !assetIsBundled(path)) return
  try {
    const response = await fetch(publicAsset(path), { signal })
    if (!response.ok) return
    const buffer = await response.arrayBuffer()
    if (signal.aborted || !validEmbeddedGlb(buffer)) return
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
    if (signal.aborted) return
    const manager = new T.LoadingManager()
    manager.setURLModifier(url => {
      if (/^(data|blob):/.test(url)) return url
      throw new Error('GLB resources must be embedded')
    })
    const gltf = await new GLTFLoader(manager).parseAsync(buffer, '')
    const model = gltf.scene
    const bounds = new T.Box3().setFromObject(model)
    const size = bounds.getSize(new T.Vector3())
    const scale = Math.min(37 / Math.max(size.x, size.z), 20 / size.y)
    if (signal.aborted || !Number.isFinite(scale) || scale <= 0 || bounds.isEmpty()) {
      disposeObjects(model)
      return
    }
    const center = bounds.getCenter(new T.Vector3())
    model.scale.multiplyScalar(scale)
    model.position.sub(new T.Vector3(center.x, bounds.min.y, center.z).multiplyScalar(scale))
    model.updateMatrixWorld(true)
    const footprints: Footprint[] = []
    model.traverse(object => {
      if (!(object instanceof T.Mesh)) return
      if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
      const box = object.geometry.boundingBox?.clone().applyMatrix4(object.matrixWorld)
      if (!box || box.min.y > 2.5 || box.max.y < 1.0) return
      const dimensions = box.getSize(new T.Vector3())
      if (dimensions.x < .25 || dimensions.z < .25) return
      const center = box.getCenter(new T.Vector3())
      footprints.push({ x: center.x, z: center.z, rx: dimensions.x / Math.SQRT2, rz: dimensions.z / Math.SQRT2, yaw: 0 })
    })
    if (!footprints.length) footprints.push({ x: 0, z: 0, rx: size.x * scale / Math.SQRT2, rz: size.z * scale / Math.SQRT2, yaw: 0 })
    return { model, footprints }
  } catch {
    return undefined
  }
}

export function disposeObjects(root: T.Object3D) {
  const materials = new Set<T.Material>()
  const geometries = new Set<T.BufferGeometry>()
  const textures = new Set<T.Texture>()
  const images = new Set<ImageBitmap>()
  root.traverse(object => {
    if (object instanceof T.InstancedMesh) object.dispose()
    if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points) {
      geometries.add(object.geometry)
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material)
    }
    if (object instanceof T.SkinnedMesh) object.skeleton.dispose()
  })
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof T.Texture) textures.add(value)
    }
    material.dispose()
  }
  for (const texture of textures) {
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) images.add(texture.image)
    texture.dispose()
  }
  for (const image of images) image.close()
  for (const geometry of geometries) geometry.dispose()
}
