import { useId, useState } from 'react'
import { publicAsset, type Landmark } from '../data/shenzhen'
import { assetIsBundled } from '../data/publicAssets'

function ConceptArt({ id }: {id: Landmark['id']}) {
  const uid = useId()
  const paint = (name: string) => `url(#${uid}-${name})`
  const skyline = [27, 52, 37, 79, 59, 98, 71, 44, 89, 61, 35, 67, 98, 52, 76, 46, 57, 33, 42, 30]
  return (
    <svg viewBox="0 0 640 390" preserveAspectRatio="xMidYMid slice" className="concept-art" aria-hidden="true">
      <defs>
        <linearGradient id={uid + '-sky'} x2=".8" y2="1"><stop stopColor="#101b37" /><stop offset=".57" stopColor="#234b6c" /><stop offset="1" stopColor="#567e90" /></linearGradient>
        <radialGradient id={uid + '-halo'}><stop stopColor="#b1eaf8" stopOpacity=".51" /><stop offset="1" stopColor="#74caef" stopOpacity="0" /></radialGradient>
        <linearGradient id={uid + '-shell'} x2="1" y2=".84"><stop stopColor="#f0ffff" /><stop offset=".36" stopColor="#c0d7dc" /><stop offset=".71" stopColor="#7092a8" /><stop offset="1" stopColor="#334d66" /></linearGradient>
        <linearGradient id={uid + '-glass'} x1="0" y1="0" x2=".3" y2="1"><stop stopColor="#131f32" /><stop offset=".67" stopColor="#448bab" /><stop offset="1" stopColor="#a3eeed" /></linearGradient>
        <linearGradient id={uid + '-water'} x2="0" y2="1"><stop stopColor="#346783" /><stop offset="1" stopColor="#0a1830" /></linearGradient>
        <linearGradient id={uid + '-land'} x2=".6" y2="1"><stop stopColor="#44706d" /><stop offset="1" stopColor="#152e40" /></linearGradient>
      </defs>
      <path d="M0 0h640v390H0z" fill={paint('sky')} />
      <ellipse cx="231" cy="131" rx="318" ry="180" fill={paint('halo')} />
      <g fill="#ccebf2">
        {Array.from({ length: 38 }, (_, i) => <circle key={i} cx={17 + (i * 83) % 611} cy={11 + (i * 37) % 155} r={i % 5 === 0 ? 1.1 : .5} opacity={.3 + i % 4 * .17} />)}
      </g>
      <circle cx="454" cy="134" r="84" fill="none" stroke="#a3dfedf0" strokeWidth=".55" opacity=".47" />
      <circle cx="454" cy="134" r="100" fill="none" stroke="#a3dfed" strokeWidth=".45" opacity=".26" strokeDasharray="2 6" />
      <g fill="#203c55" stroke="#6493a6" strokeWidth=".55" opacity=".76">
        {skyline.map((height, i) => <path key={i} d={`M${i * 34 - 6} 281v-${height}l${i % 3 === 0 ? '7 -5 17 0' : '24 0'}v${height + 5}z`} />)}
        <path d="M473 281Q485 211 498 149Q510 173 525 281Z" />
      </g>
      <path d="M0 281h640v109H0z" fill={paint('water')} />
      <g stroke="#a3e3e5" strokeWidth=".7" opacity=".25">
        {Array.from({ length: 27 }, (_, i) => <path key={i} d={`M${(i * 89) % 637} ${286 + (i * 7) % 101}h${20 + (i * 17) % 89}`} />)}
      </g>
      {id === 'bay' && <>
        <path d="M0 316c60-6 110-23 160-31 55-9 83-5 145-11 75-9 171-21 243 9l92 18-1 36-639 25Z" fill={paint('land')} />
        <path d="M0 340q103-22 161-33t169-10q117 0 171-9t139 22M0 349q111-24 171-32t123-7q82 4 160-9t186 19" fill="none" stroke="#a8c99f" strokeWidth="1.2" opacity=".75" />
        <path d="M427 271c-23-14-15-48 9-75 20-23 52-37 78-23 19 10 22 31 22 48l-4 44Z" fill={paint('shell')} stroke="#cef2fa" />
        <path d="M357 262c-41-20-31-66 0-89 29-22 65-33 92-17 27 16 26 59 10 96l-31 17Z" fill={paint('shell')} stroke="#d7f8ff" />
        <path d="M96 278c-13-9-11-35 4-56 14-20 36-26 59-18 33 11 42 41 24 68l-22 10Z" fill={paint('shell')} stroke="#cfedf0" />
        <path d="M173 286c-42-18-41-63-14-115 27-52 56-82 97-88 46-7 70 22 75 61 6 55-16 105-65 135-28 15-63 16-93 7Z" fill={paint('shell')} stroke="#e3fdff" strokeWidth="1.4" />
        <path d="M195 286c-7-17 7-32 39-45 21-8 53-8 77-4-11 20-26 34-45 43-25 13-50 14-71 6Z" fill={paint('glass')} stroke="#d9f9ff" strokeWidth="1" />
        <path d="M296 285c-18-15-13-46 10-68 29-29 68-34 98-22 30 12 42 32 36 49-8 22-57 47-112 48Z" fill={paint('shell')} stroke="#d4f6ff" strokeWidth="1.1" />
        <path d="M333 290q27-32 93-32-32 28-93 32Z" fill={paint('glass')} stroke="#afeef6" />
        <path d="M180 187q39-83 104-81m-118 103q39-87 105-98m-119 121q36-91 101-112m77 108q47-36 90-15m-103 28q41-35 91-25m-92 34q47-35 95-27" fill="none" stroke="#e5ffff" strokeWidth=".6" opacity=".51" />
        <path d="M219 125q28-23 55-18-20 3-48 26Z" fill="#ebffff" opacity=".85" />
      </>}
      {id === 'skyline' && <>
        <path d="M0 277q106-21 206 10T640 268v21q-187 22-319 21T0 302Z" fill={paint('land')} />
        <path d="M312 286Q326 165 345 58q20 67 45 228Z" fill={paint('shell')} stroke="#e3fdff" />
        <path d="M345 61q1 100 14 225m-42-38q34 6 63 0m-59-22q30 5 55 0m-52-22q25 4 47 0m-44-24q20 4 39 0m-35-25q15 3 29 0m-25-26q12 2 19-1" fill="none" stroke="#e2fcff" opacity=".6" />
        <path d="M220 291V166l56 14v111m124 0V192l57-24v123M141 291v-81h55v81m275 0v-63h45v63" fill={paint('glass')} stroke="#81c9e1" />
        <path d="m320 303 64-1-29 77Z" fill="#d4f7f7" opacity=".13" />
      </>}
      {id === 'tencent' && <>
        <path d="M0 316l265-42 375 22v94H0Z" fill={paint('land')} />
        <path d="M155 295V118l62-34 78 24v187Z" fill={paint('glass')} stroke="#a2d9ee" />
        <path d="M217 84v211h78V108Z" fill={paint('shell')} opacity=".66" />
        <path d="M366 294V86l61-40 63 26v222Z" fill={paint('glass')} stroke="#aeebfa" />
        <path d="M427 46v248h63V72Z" fill={paint('shell')} opacity=".76" />
        <g stroke="#caebf3" opacity=".45">{Array.from({length: 15}, (_, i) => <path key={i} d={`M157 ${124 + i * 11}l60 -31 77 24m72 -19 61 -41 63 26`} />)}</g>
        <path d="m275 153 105-20 16 11-106 27-15-5zm0 62 106-20 18 14-110 22-14-6zm0 57 107-19 17 13-109 20-15-6Z" fill={paint('shell')} stroke="#d1faff" />
        <path d="m288 170 108-26m-108 87 111-22m-111 77 111-20" stroke="#aaf4ef" strokeWidth="2" />
      </>}
      {id === 'seaworld' && <>
        <path d="M0 330l333-59 307 35v32L0 378Z" fill={paint('land')} />
        <path d="m66 278 244-64 246 33-2 62-252 30-236-16Z" fill={paint('glass')} stroke="#a8e0eb" />
        <path d="m54 260 253-64 260 38-3 21-270 41-241-18Z" fill={paint('shell')} stroke="#d8f8fa" />
        <path d="m119 211 174-37 115 18v63l-176 20-113-15Z" fill={paint('shell')} stroke="#e8ffff" />
        <path d="m283 142 155-39 74 26v90l-159 25-70-19Z" fill={paint('shell')} stroke="#e0ffff" />
        <path d="M405 157l89-21v73l-88 13Z" fill={paint('glass')} stroke="#c5ebf0" />
        <path d="m293 151 58 11v78l-58-18Z" fill="#85a7b3" />
        <path d="m57 279 237 18 270-42m-451 47 175 14 241-37" stroke="#9cebfa" fill="none" />
      </>}
    </svg>
  )
}

export function LandmarkCover({ landmark }: { landmark: Landmark }) {
  const path = landmark.coverImage
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <div className="landmark-cover" role="img" aria-label={`${landmark.name}${loaded ? '实拍封面' : '概念插画'}`}>
      <ConceptArt id={landmark.id} />
      {path && assetIsBundled(path) && !failed &&
        <img src={publicAsset(path)} alt="" className={loaded ? 'loaded' : ''} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
      <span className="art-credit">{loaded ? '地标实拍' : '建筑概念插画'}</span>
    </div>
  )
}
