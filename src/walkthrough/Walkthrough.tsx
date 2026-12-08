import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { LandmarkCover } from '../components/LandmarkCover'
import type { Hotspot, Landmark } from '../data/shenzhen'
import { startWalkthrough, type ViewMode } from './runtime'
import './walkthrough.css'

export default function Walkthrough({ landmark, onBack }: {landmark: Landmark; onBack: () => void}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const joystick = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLSpanElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const pins = useRef(new Map<string, HTMLButtonElement>())
  const runtime = useRef<ReturnType<typeof startWalkthrough>>()
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [customModel, setCustomModel] = useState(false)
  const [mode, setMode] = useState<ViewMode>('ground')
  const [spot, setSpot] = useState<Hotspot>()

  useEffect(() => {
    const surface = canvas.current
    if (!surface || !joystick.current || !knob.current) return
    try {
      runtime.current = startWalkthrough({
        canvas: surface, joystick: joystick.current, knob: knob.current, pins: pins.current, landmark,
        onReady: custom => {
          setCustomModel(custom)
          setStatus('ready')
        },
        onLoss: () => setStatus('unavailable'),
      })
    } catch {
      setStatus('unavailable')
    }
    back.current?.focus()
    return () => {
      runtime.current?.dispose()
      runtime.current = undefined
    }
  }, [landmark])

  function changeMode(next: ViewMode) {
    setMode(next)
    setSpot(undefined)
    runtime.current?.setMode(next)
  }

  return (
    <section className="walkthrough" aria-label="深圳湾文化广场 3D 漫游">
      <canvas className="walk-canvas" ref={canvas} aria-label="深圳湾文化广场概念场景，拖动可环视" />
      {status !== 'ready' && <div className="walk-loading" role="status">
        <LandmarkCover landmark={landmark} />
        <div className="walk-loading-card">
          {status === 'loading' && <span className="loading-ring" />}
          <strong>{status === 'loading' ? '正在载入深圳湾' : '这台设备暂时无法打开 3D'}</strong>
          <p>{status === 'loading' ? '深圳湾文化广场 · 巨型 AirPods' : '你仍可返回地图查看地标介绍和建筑插画。'}</p>
        </div>
      </div>}

      <div className="walk-top">
        <button type="button" className="walk-button" ref={back} onClick={onBack}><Icon name="back" /><span>返回地图</span></button>
        {status === 'ready' && <div className="walk-tools">
          <div className="view-switch" role="group" aria-label="选择漫游视角">
            <button type="button" aria-pressed={mode === 'ground'} onClick={() => changeMode('ground')}>地面漫游</button>
            <button type="button" aria-pressed={mode === 'orbit'} onClick={() => changeMode('orbit')}>空中俯瞰</button>
          </div>
          <button type="button" className="walk-button reset-view" aria-label="重置视角" title="重置视角" onClick={() => {
            runtime.current?.reset()
            setSpot(undefined)
          }}><Icon name="target" /></button>
        </div>}
      </div>

      {status === 'ready' && <div className="walk-caption">
        <p className="eyebrow"><span /> {landmark.english}</p>
        <h2>{landmark.name}</h2><p>{customModel ? '3D 模型漫游' : '3D 建筑概念漫游'}</p>
      </div>}

      <div className={`joystick ${mode === 'ground' && status === 'ready' ? 'visible' : ''}`} ref={joystick} aria-hidden="true">
        <span className="knob" ref={knob}><Icon name="target" /></span>
      </div>

      <div className={`walk-pins ${status === 'ready' ? 'ready' : ''}`}>
        {landmark.hotspots?.map((item, index) => <button type="button" key={item.id} ref={node => {
          if (node) pins.current.set(item.id, node)
          else pins.current.delete(item.id)
        }} className="walk-pin" aria-label={item.name} aria-pressed={spot?.id === item.id} onClick={() => {
          setSpot(item)
          runtime.current?.focus(item)
        }}><span>{index + 1}</span><strong>{item.name}</strong></button>)}
      </div>

      {status === 'ready' && <div className="walk-guide">
        <span className="mouse-guide">{mode === 'ground' ? 'WASD / 方向键移动 · 拖动环视 · 滚轮缩放' : '拖动环绕 · 滚轮缩放'}</span>
        <span className="touch-guide">{mode === 'ground' ? '摇杆移动 · 拖动环视' : '拖动环绕 · 双指缩放'}</span>
      </div>}
      {status === 'ready' && spot && <div className="hotspot-card" role="region" aria-label="热点解说">
        <div><Icon name="pin" /> 建筑打卡</div>
        <button type="button" className="icon-button" aria-label="关闭热点解说" onClick={() => setSpot(undefined)}><Icon name="close" /></button>
        <h3>{spot.name}</h3>
        <p>{spot.description}</p>
      </div>}
    </section>
  )
}
