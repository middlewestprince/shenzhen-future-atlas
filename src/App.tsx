import { lazy, Suspense, useState } from 'react'
import { districts, landmarks, type District, type Landmark } from './data/shenzhen'
import { Icon } from './components/Icon'
import { MapStage } from './components/MapStage'
import { LandmarkCover } from './components/LandmarkCover'
import { LandmarkDetail } from './components/LandmarkDetail'

const Walkthrough = lazy(() => import('./walkthrough/Walkthrough'))

const nanshan = districts.find(item => item.id === 'nanshan')!
const featured = landmarks[0]

export default function App() {
  const [district, setDistrict] = useState<District>()
  const [landmark, setLandmark] = useState<Landmark>()
  const [details, setDetails] = useState(false)
  const [expanded, setExpanded] = useState(true)
  const [walkthrough, setWalkthrough] = useState<Landmark>()
  const exploring = district?.id === nanshan.id

  function selectDistrict(next?: District) {
    setDistrict(next)
    if (next?.id !== district?.id) setLandmark(undefined)
    setDetails(false)
    setExpanded(true)
  }

  function selectLandmark(next: Landmark) {
    setLandmark(next)
    setDetails(true)
  }

  return (
    <>
      <div hidden={Boolean(walkthrough)}>
        <header className="site-header">
          <div className="header-inner">
            <a className="brand" href="./" aria-label="深圳科幻文旅地图首页"><span className="brand-mark"><Icon name="atlas" /></span><span>深圳科幻文旅地图<small>SHENZHEN FUTURE ATLAS</small></span></a>
            <span className="header-location"><Icon name="pin" /> 中国 · 深圳</span>
          </div>
        </header>
        <main className={`shell ${exploring ? 'is-exploring' : ''}`}>
          <div className="page-heading">
            <div><p className="eyebrow"><span /> SHENZHEN FUTURE ATLAS</p><h1>未来漫游<span>指南</span></h1><p className="intro">从深圳湾出发，探索这座城市的科幻建筑与滨海天际线。</p></div>
            <div className="coordinates"><Icon name="target" /><span>22°32′ N<br />114°03′ E</span></div>
          </div>
          <div className="explorer">
            <MapStage district={district} onSelect={selectDistrict} pins={exploring ? landmarks : undefined} selected={landmark} onLandmark={selectLandmark} />
            {exploring ? <aside className={`side-panel landmark-drawer ${expanded ? 'expanded' : ''}`} aria-label="南山地标列表">
              <div className="drawer-heading">
                <div><div className="panel-label"><Icon name="pin" /> 南山地标</div><span className="drawer-count">{landmarks.length} 处可探索</span></div>
                <button type="button" className="icon-button drawer-toggle" aria-expanded={expanded} aria-controls="landmark-list" aria-label={expanded ? '折叠地标列表' : '展开地标列表'} onClick={() => setExpanded(current => !current)}><Icon name="chevron" /></button>
              </div>
              <div className="landmark-list" id="landmark-list">
                {landmarks.map(item => (
                  <button type="button" key={item.id} className="landmark-row" aria-pressed={item.id === landmark?.id} onClick={() => selectLandmark(item)}>
                    <LandmarkCover landmark={item} />
                    <span className="landmark-row-text"><strong>{item.name}</strong><small>{item.alias}{item.has3D && ' · 3D 漫游'}</small></span>
                    <Icon name="arrow" />
                  </button>
                ))}
              </div>
            </aside> : <aside className="side-panel">
              <div className="panel-label"><Icon name={district ? 'pin' : 'cube'} />{district ? '区域探索' : '推荐体验 · 含 3D 漫游'}</div>
              {!district && <LandmarkCover landmark={featured} />}
              <div className="panel-copy" aria-live="polite">
                <p className="eyebrow">{district ? district.english : featured.english}</p>
                <h2>{district ? district.name : featured.name}</h2>
                <p>{district ? district.description : featured.teaser ?? featured.description}</p>
                <div className="tags">{(district?.tags ?? featured.tags).map(tag => <span key={tag}>{tag}</span>)}</div>
                {district?.status === 'planned' && <p className="empty-status">该区地标策划中</p>}
              </div>
              <button className="primary-button" type="button" onClick={() => selectDistrict(nanshan)}>探索南山区 <Icon name="arrow" /></button>
            </aside>}
          </div>
          <nav className="district-nav" aria-label="切换地图区域">
            <span>探索区域</span>{districts.map(item => <button type="button" aria-pressed={district?.id === item.id} key={item.id} onClick={() => selectDistrict(item)}>{item.name}</button>)}
          </nav>
        </main>
      </div>
      {!walkthrough && details && landmark && <LandmarkDetail landmark={landmark} onClose={() => setDetails(false)} onWalkthrough={setWalkthrough} />}
      {walkthrough && <Suspense fallback={<div className="scene-pending" role="status">正在载入深圳湾…</div>}>
        <Walkthrough landmark={walkthrough} onBack={() => setWalkthrough(undefined)} />
      </Suspense>}
    </>
  )
}
