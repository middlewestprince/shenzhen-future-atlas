import { useState } from 'react'
import { districts, type District } from './data/shenzhen'
import { Icon } from './components/Icon'
import { MapStage } from './components/MapStage'

const nanshan = districts.find(item => item.id === 'nanshan')!

export default function App() {
  const [district, setDistrict] = useState<District>()

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="./" aria-label="深圳科幻文旅地图首页"><span className="brand-mark"><Icon name="atlas" /></span><span>深圳科幻文旅地图<small>SHENZHEN FUTURE ATLAS</small></span></a>
          <span className="header-location"><Icon name="pin" /> 中国 · 深圳</span>
        </div>
      </header>
      <main className="shell">
        <div className="page-heading">
          <div><p className="eyebrow"><span /> SHENZHEN FUTURE ATLAS</p><h1>未来漫游<span>指南</span></h1><p className="intro">从深圳湾出发，探索这座城市的科幻建筑与滨海天际线。</p></div>
          <div className="coordinates"><Icon name="target" /><span>22°32′ N<br />114°03′ E</span></div>
        </div>
        <div className="explorer">
          <MapStage district={district} onSelect={setDistrict} />
          <aside className="side-panel">
            <div className="panel-label"><Icon name={district ? 'pin' : 'cube'} />{district ? '区域探索' : '推荐体验 · 含 3D 漫游'}</div>
            <div className="panel-copy" aria-live="polite">
              <p className="eyebrow">{(district ?? nanshan).english}</p>
              <h2>{(district ?? nanshan).name}</h2>
              <p>{(district ?? nanshan).description}</p>
              <div className="tags">{(district ?? nanshan).tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              {district?.status === 'planned' && <p className="empty-status">该区地标策划中</p>}
            </div>
            {district?.id !== 'nanshan' && <button className="primary-button" type="button" onClick={() => setDistrict(nanshan)}>探索南山区 <Icon name="arrow" /></button>}
          </aside>
        </div>
        <nav className="district-nav" aria-label="切换地图区域">
          <span>探索区域</span>{districts.map(item => <button type="button" aria-pressed={district?.id === item.id} key={item.id} onClick={() => setDistrict(item)}>{item.name}</button>)}
        </nav>
      </main>
    </>
  )
}
