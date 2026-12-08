import { useEffect, useState } from 'react'
import { districts, mapFrame, type District, type Frame, type Landmark } from '../data/shenzhen'
import { Icon } from './Icon'

const contextPath = 'M301 227 352 229 368 253 394 243 420 264 438 260 448 278 438 295 445 311 459 326 477 321 491 332 514 322 526 305 545 305 560 285 547 269 568 287 594 269 626 281 646 263 679 267 702 244 731 246 753 229 782 238 795 257 776 272 797 286 774 307 749 299 727 316 711 311 698 334 716 347 728 371 714 391 697 381 688 356 670 351 658 332 636 329 623 316 599 322 582 311 562 331 541 329 535 343 509 349 486 350 466 367 447 362 419 375 398 370 380 383 353 383 335 395 306 401 276 419 260 414 269 397 291 384 298 360 315 354 330 349 343 341 358 346 374 336 393 339 407 324 430 327 445 311'
const islands = 'M112 381l17-4 10 5-7 11-22-1z M171 389l16 2 8 10-11 8-13-8z M501 393l19-6 15 10-9 9-25 2-10-8z M560 408l22-2 7 9-15 8-14-8z M625 397l18-7 16 5-9 13-15 3z'
const roads = [
  'M100 222Q200 199 293 168T471 185T669 208L781 183',
  'M120 246Q226 275 302 240T510 221T709 241L782 268',
  'M137 181Q217 224 314 210T541 246T708 273L770 290',
  'M179 109Q192 207 261 268T277 400',
  'M246 84Q251 183 290 246T361 388',
  'M346 118Q363 190 393 243T421 359',
  'M474 110Q442 205 483 266T478 355',
  'M591 128Q568 217 600 307',
  'M668 120Q672 214 622 286',
  'M133 333Q248 361 324 310T496 302T618 278',
  'M155 292Q217 313 275 296T370 279T523 313L683 324',
]

function interpolate(from: Frame, to: Frame, t: number): Frame {
  return [
    from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t, from[3] + (to[3] - from[3]) * t,
  ]
}

function useFrame(target: Frame) {
  const [frame, setFrame] = useState(target)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(target)
      return
    }
    let start: number | undefined
    let baseline: Frame
    let id = requestAnimationFrame(function tick(now) {
      if (start === undefined) {
        start = now
        setFrame(current => {
          baseline = current
          return current
        })
      }
      const t = Math.min((now - start) / 530, 1)
      if (baseline) setFrame(interpolate(baseline, target, 1 - (1 - t) ** 3))
      if (t < 1) id = requestAnimationFrame(tick)
      else setFrame(target)
    })
    return () => cancelAnimationFrame(id)
  }, [target])
  return frame
}

interface Props {
  district: District | undefined
  onSelect: (district?: District) => void
  pins?: readonly Landmark[]
  selected?: Landmark
  onLandmark?: (landmark: Landmark) => void
}

export function MapStage({ district, onSelect, pins = [], selected, onLandmark }: Props) {
  const frame = useFrame(district?.frame ?? mapFrame)
  return (
    <section className="map-stage" aria-label="深圳示意地图">
      <div className="map-top">
        <div className="map-heading"><Icon name="layers" /><span>{district ? district.name : '深圳全域'}</span></div>
        <button className="ghost-button" type="button" onClick={() => onSelect()} disabled={!district} aria-label="重置地图"><Icon name="target" /><span>全域视图</span></button>
      </div>
      <div className="map-viewport">
        <svg className="map-svg" viewBox={frame.join(' ')} aria-label="点击区域探索深圳">
          <defs>
            <linearGradient id="land" x2="0.65" y2="1">
              <stop stopColor="#1e3852" /><stop offset="1" stopColor="#102136" />
            </linearGradient>
            <linearGradient id="active-land" x2="1" y2="1">
              <stop stopColor="#496642" /><stop offset="1" stopColor="#1b443d" />
            </linearGradient>
            <clipPath id="land-clip">{districts.map(item => <path key={item.id} d={item.path} />)}<path d={contextPath} /></clipPath>
          </defs>
          <g className="map-water" aria-hidden="true">
            {Array.from({length: 9}, (_, i) => <path key={i} transform={`translate(${i * 11},${i * 15})`} d="M43 224C81 314 99 390 175 412S264 420 335 395 437 359 490 372 588 392 647 375 742 324 823 347" />)}
            <text x="384" y="406">深圳湾</text><text className="bay-english" x="384" y="424">SHENZHEN BAY</text>
            <path className="bridge" d="M308 374Q348 414 369 447l10 40M312 371Q352 411 373 447l10 40" />
            <path d={islands} className="land-context" />
          </g>
          <path className="land-context" d={contextPath} aria-hidden="true" />
          {districts.map(item => (
            <path key={item.id} className={`district-shape ${item.status === 'open' ? 'featured' : ''} ${item.id === district?.id ? 'selected' : ''}`} d={item.path}
              role="button" tabIndex={0} aria-label={item.name} aria-pressed={item.id === district?.id}
              onClick={() => onSelect(item)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(item)
                }
              }} />
          ))}
          <g clipPath="url(#land-clip)" className="map-roads" aria-hidden="true">
            {roads.map(path => <path key={path} d={path} />)}
            {roads.map(path => <path key={path} d={path} transform="translate(7 -10)" opacity=".35" />)}
          </g>
          <g className={`district-labels ${district ? 'focused' : ''}`} aria-hidden="true">
            {districts.map(item => <g key={item.id} transform={`translate(${item.center.join(' ')})`} className={item.status === 'open' ? 'featured-text' : ''}>
              {item.status === 'open' && <g transform="translate(0 -24)"><circle className="map-pulse" r="9" /><circle className="map-beacon" r="4" /></g>}
              <text textAnchor="middle">{item.name}</text>
              <text textAnchor="middle" y="17" className="map-english">{item.english}</text>
            </g>)}
          </g>
          {pins.map(pin => (
            <g className={`landmark-pin ${selected?.id === pin.id ? 'active' : ''}`} key={pin.id} transform={`translate(${pin.point.join(' ')})`}
              tabIndex={0} role="button" aria-label={pin.name} aria-pressed={selected?.id === pin.id} onClick={() => onLandmark?.(pin)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onLandmark?.(pin)
                }
              }}>
              <circle r="11" className="pin-hit" /><circle r="6" className="map-pulse" /><circle r="3.2" className="map-beacon" />
              <text x={pin.id === 'bay' ? -8 : 8} y="2" textAnchor={pin.id === 'bay' ? 'end' : 'start'}>{pin.mapName}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="compass" aria-hidden="true"><span>N</span><svg width="22" height="30" viewBox="0 0 22 30" fill="none"><path d="m11 2 7 21-7-6-7 6 7-21Z" fill="#aac1d4" /><path d="M11 2v15l7 6-7-21Z" fill="#4a687f" /></svg></div>
      <div className="map-bottom"><div className="legend"><span><i /> 推荐体验</span><span><i /> 区域待策划</span></div><span className="map-note">区划与点位示意</span></div>
    </section>
  )
}
