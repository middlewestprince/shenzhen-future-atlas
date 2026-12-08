import { useEffect, useRef } from 'react'
import { type Landmark } from '../data/shenzhen'
import { Icon } from './Icon'
import { LandmarkCover } from './LandmarkCover'

export function LandmarkDetail({ landmark, onClose, onWalkthrough }: {landmark: Landmark; onClose: () => void; onWalkthrough: (landmark: Landmark) => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [])
  return (
    <dialog ref={dialog} className="detail-dialog" aria-labelledby="landmark-title" onCancel={onClose} onClick={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <article className="detail-content">
        <div className="detail-hero">
          <LandmarkCover key={landmark.id} landmark={landmark} />
          <button type="button" className="icon-button detail-close" aria-label="关闭地标详情" onClick={onClose}><Icon name="close" /></button>
          <span className="cover-index">科幻指数 <strong>{landmark.index}</strong></span>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{landmark.english}</p>
          <h2 id="landmark-title">{landmark.name}</h2>
          <div className="tags"><span className="alias">{landmark.alias}</span>{landmark.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <p className="landmark-description">{landmark.description}</p>
          <dl>
            <div><dt>建筑亮点</dt><dd>{landmark.highlight}</dd></div>
            <div><dt>打卡建议</dt><dd>{landmark.tip}</dd></div>
            <div><dt>开放与交通</dt><dd>{landmark.visit}</dd></div>
          </dl>
        </div>
        <div className="detail-action">
          <button type="button" className="primary-button" disabled={!landmark.has3D} onClick={() => onWalkthrough(landmark)}>
            <span><Icon name="cube" />{landmark.has3D ? '进入 3D 实景漫游' : '3D 漫游开发中（敬请期待）'}</span>
            {landmark.has3D && <Icon name="arrow" />}
          </button>
        </div>
      </article>
    </dialog>
  )
}
