export type Point = readonly [number, number]
export type Position3D = readonly [number, number, number]
export type Frame = readonly [number, number, number, number]

export interface District {
  id: string
  name: string
  english: string
  path: string
  center: Point
  frame: Frame
  description: string
  tags: readonly string[]
  status: 'open' | 'planned'
}

export interface Hotspot {
  id: string
  name: string
  position: Position3D
  description: string
}

export interface Landmark {
  id: 'bay' | 'skyline' | 'tencent' | 'seaworld'
  name: string
  mapName: string
  english: string
  alias: string
  point: Point
  index: number
  tags: readonly string[]
  description: string
  highlight: string
  tip: string
  visit: string
  has3D: boolean
  coverImage?: string
  modelUrl?: string
  hotspots?: readonly Hotspot[]
}

export const mapFrame: Frame = [38, 38, 765, 453]

export const districts: readonly District[] = [
  { id: 'baoan', name: '宝安区', english: 'BAO’AN', center: [211, 212], frame: [50, 58, 410, 298], path: 'M105 180 121 161 147 158 161 139 183 130 189 106 222 112 240 92 265 100 284 84 311 103 345 99 367 121 355 147 331 158 336 178 312 196 301 227 267 244 261 262 230 272 209 301 185 290 179 272 155 267 139 239 119 232 124 211 103 203Z', description: '沿珠江口展开的制造业与滨海新城，机场、海岸与城市灯带交错。', tags: ['空港廊道', '滨海工业'], status: 'planned' },
  { id: 'longgang', name: '龙岗区', english: 'LONGGANG', center: [516, 202], frame: [300, 65, 460, 330], path: 'M367 121 400 111 422 125 440 110 472 122 494 113 519 134 549 120 582 139 610 127 636 152 670 148 688 172 722 167 743 183 731 210 753 229 731 246 702 244 679 267 646 263 626 281 594 269 568 287 547 269 522 282 496 264 471 275 443 257 420 264 394 243 368 253 352 229 324 230 301 227 312 196 336 178 331 158 355 147Z', description: '从城市山脊到产业园区，观察东部科技新城与起伏地形。', tags: ['科技园区', '城市山脊'], status: 'planned' },
  { id: 'nanshan', name: '南山区', english: 'NANSHAN', center: [292, 282], frame: [172, 197, 257, 249], path: 'M267 244 301 227 324 230 352 229 368 253 352 274 363 296 347 313 330 317 318 332 315 354 298 360 291 384 273 395 255 389 248 371 234 364 239 345 230 330 240 312 229 295 230 272 261 262Z', description: '沿深圳湾探索后海的未来建筑，从滨海天际线走进海边原石。', tags: ['未来建筑', '滨海光影'], status: 'open' },
  { id: 'futian', name: '福田区', english: 'FUTIAN', center: [390, 286], frame: [294, 199, 242, 184], path: 'M368 253 394 243 420 264 438 260 448 278 438 295 445 311 430 327 407 324 393 339 374 336 358 346 343 341 330 349 315 354 318 332 330 317 347 313 363 296 352 274Z', description: '中轴线上的塔楼与城市公共空间，描出深圳核心区的垂直天际线。', tags: ['垂直城市', '中央轴线'], status: 'planned' },
  { id: 'luohu', name: '罗湖区', english: 'LUOHU', center: [485, 297], frame: [391, 214, 209, 157], path: 'M438 260 443 257 471 275 496 264 522 282 547 269 560 285 545 305 526 305 514 322 491 332 477 321 459 326 445 311 438 295 448 278Z', description: '铁路口岸、山水边界与早期高楼叠合，留下城市成长的不同年代。', tags: ['口岸叙事', '城市档案'], status: 'planned' },
  { id: 'qianhai', name: '前海合作区', english: 'QIANHAI', center: [187, 325], frame: [95, 244, 230, 181], path: 'M155 283 183 290 209 301 229 295 240 312 230 330 221 337 220 354 200 354 190 367 168 352 158 337 145 327 146 310 137 303Z', description: '珠江口的湾区门户，滨海公共空间与新建天际线沿岸展开。', tags: ['深港合作', '湾区门户'], status: 'planned' },
]

const city = 'https://www.sz.gov.cn'
export const sources = {
  bay: city + '/cn/xxgk/zfxxgj/gqdt/content/post_12421273.html',
  bayOpen: city + '/cn/xxgk/zfxxgj/gqdt/content/post_12604511.html',
  seaworld: city + '/szzt2010/szwtt/wtcg/whcg/content/post_11131232.html',
}

export const landmarks: readonly Landmark[] = [
  {
    id: 'bay', name: '深圳湾文化广场', mapName: '文化广场', english: 'SHENZHEN BAY CULTURE PARK', alias: '巨型 AirPods', point: [300, 333], index: 98,
    tags: ['未来建筑', '有机曲面', '滨海地标'], has3D: true,
    coverImage: '/images/shenzhen-bay-airpods.jpg', modelUrl: '/models/shenzhen-bay-airpods.glb',
    description: '由马岩松领衔的 MAD 建筑事务所设计。多座白色曲面展馆从深圳湾畔的草坡间隆起，灵感来自潮水退去后露出的海边原石。',
    highlight: '自由曲面、嵌入草坡的展馆入口和摄云石天窗，在不同高度呈现全然不同的轮廓。',
    tip: '傍晚从深圳人才公园沿湖步行，先拍建筑群与春笋同框，再走近看曲面在天光下的细节。',
    visit: '场馆已开放。可由地铁后海站沿海德一道步行至广场。室内展览、预约及开放时段以场馆公告为准。',
    hotspots: [
      { id: 'stone', name: '巨型原石 · AirPods 主馆', position: [-9, 8.8, 3], description: 'MAD 以“水落石出”为意象，让白色体量从草坡间显露。自由曲面以混凝土塑形，曲面花岗岩条细化表皮肌理。' },
      { id: 'garden', name: '屋顶空中花园步道', position: [13, 4.2, 2], description: '连续的慢行系统把下沉广场、坡地与观景平台连起来，往东可走向深圳人才公园，在不同高度看湾面。' },
      { id: 'light', name: '星际光影扶梯入口', position: [1.6, 2.4, 9], description: '倚虹石内约 35 米长的扶梯串联首层与摄云石四层。约 27 米高的展厅由顶部天窗引入天光。' },
    ],
  },
  {
    id: 'skyline', name: '深圳人才公园 & 春笋天际线', mapName: '春笋天际线', english: 'TALENT PARK & SPRING BAMBOO', alias: '赛博天际线', point: [311, 347], index: 94,
    tags: ['滨海夜景', '城市倒影', '未来天际线'], has3D: false, coverImage: '/images/talent-park.jpg',
    description: '深圳人才公园的环湖步道面向后海楼群。华润大厦像一支破土的春笋，入夜后在湖面留下修长的倒影。',
    highlight: '圆锥塔楼与平静湖面形成鲜明对比，沿湖角度变化时，塔楼与周围高楼不断重组。',
    tip: '选蓝调时刻沿湖找留白，用水面倒影把城市灯光延伸到画面下半部。',
    visit: '由后海站或登良站一带步行前往。园区开放及灯光情况以现场公告为准。',
  },
  {
    id: 'tencent', name: '腾讯滨海大厦 / 企鹅岛未来城', mapName: '腾讯滨海大厦', english: 'TENCENT SEAFRONT TOWERS', alias: '空中连廊', point: [285, 309], index: 91,
    tags: ['连体塔楼', '科技总部', '未来园区'], has3D: false, coverImage: '/images/tencent-seafront.jpg',
    description: '深圳湾的腾讯滨海大厦由空中连廊串联双塔。大铲湾的企鹅岛则是腾讯规划建设的另一处滨海科技园区，两个地点可分别探索。',
    highlight: '双塔之间的悬空连廊把不同高度的办公空间连接起来，抬头便能读出建筑的结构关系。',
    tip: '在滨海大厦周边的公共人行道仰拍双塔，避开车辆出入口与办公区域。',
    visit: '地图锚点对应南山腾讯滨海大厦，靠近深大站。企鹅岛位于大铲湾，参访安排以园区公告为准。',
  },
  {
    id: 'seaworld', name: '海上世界文化艺术中心', mapName: '海上世界', english: 'SEA WORLD CULTURE AND ARTS CENTER', alias: '海岸几何体', point: [266, 375], index: 89,
    tags: ['白色几何', '滨海艺术', '建筑取景'], has3D: false, coverImage: '/images/sea-world.jpg',
    description: '槇文彦设计的滨海艺术中心由白色几何体组合而成，窗框把蛇口的城市、山与海引入展览空间。',
    highlight: '悬挑体量朝不同方向伸展，外部平台和转角都能取到不同的海景。',
    tip: '从滨海步道拍摄白色体量与海面，再沿外部平台寻找层叠的构图。',
    visit: '南山区蛇口望海路 1187 号。从海上世界站步行前往，展览及票务以场馆公告为准。',
  },
]

export function publicAsset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '')
}
