import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { contact, productionStages, projects, strengths } from './content.js'
import Galaxy from './Galaxy.jsx'
import SecureVideo, { preventVideoMenu, usePlaybackUrl } from './SecureVideo.jsx'
import { installPortfolioMotion } from './motion.js'
import './style.css'

const pages = import.meta.env.MODE === 'pages'
const media = (file) => import.meta.env.BASE_URL + 'media/' + file

function Icon({ name, size = 24 }) {
  const paths = {
    play: 'M9 5.5 19 12 9 18.5Z',
    pause: 'M9 6v12m6-12v12',
    close: 'm6 6 12 12M18 6 6 18',
    plus: 'M12 5v14M5 12h14',
    script: 'M6 3h9l3 3v15H6zM9 10h6m-6 4h6m-6 4h3',
    frame: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m5-4h8m-4-4v8',
    motion: 'M3 12h4l3-7 4 14 3-7h4',
    edit: 'M3 7h18M3 12h18M3 17h18M7 5v4m10 1v4m-6 1v4',
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}

function SectionHeading({ label, title, aside }) {
  return <div className="section-heading">
    <div>
      <h2 className="section-title">
        <span className="motion-mask"><span className="section-title-en" lang="en">{label}</span></span>
        <span className="section-title-zh">{title}</span>
      </h2>
    </div>
    {aside && <p className="section-aside" data-heading-detail>{aside}</p>}
  </div>
}

function SiteHeader({ heroBoundary }) {
  const [floating, setFloating] = useState(false)

  useEffect(() => {
    const boundary = heroBoundary.current
    const update = () => setFloating(boundary.getBoundingClientRect().bottom <= 0)
    const observer = new IntersectionObserver(update)
    update()
    observer.observe(boundary)
    return () => observer.disconnect()
  }, [heroBoundary])

  return <header className={floating ? 'site-header is-floating' : 'site-header'}>
    <div className="site-header-inner shell">
      <a className="wordmark" href="#top" aria-label="李晗，回到首页"><span className="brand-symbol" aria-hidden="true"/><span>LI HAN</span></a>
      <nav aria-label="主导航"><a href="#about">关于</a><a href="#work">作品</a><a href="#strengths">能力</a></nav>
      <a className="nav-contact" href="#contact">联系我</a>
    </div>
  </header>
}

function Hero({ openReel, modalOpen, heroBoundary }) {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [motion, setMotion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData)
  const [visible, setVisible] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const playback = usePlaybackUrl(loaded && !pages ? 'hero-loop.mp4' : null)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setMotion(!preference.matches && !navigator.connection?.saveData)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.25
      update()
    }, { threshold: 0.25 })
    observer.observe(video.current.closest('.hero'))
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  useEffect(() => {
    const element = video.current
    if (!motion || !visible || modalOpen) {
      element.pause()
      return
    }
    if (loaded) {
      if (playback.url) element.play().catch(() => {})
      return
    }
    const timer = window.setTimeout(() => setLoaded(true), 550)
    return () => window.clearTimeout(timer)
  }, [motion, visible, loaded, modalOpen, playback.url])

  function toggleVideo() {
    if (playing) setMotion(false)
    else {
      setMotion(true)
      if (playback.error || Date.now() >= playback.expiresAt) playback.retry()
      setLoaded(true)
    }
  }

  return <section className="hero" id="top" aria-label="首页">
    <video className="hero-media" ref={video} muted loop playsInline preload="none" poster={media('hero-poster.webp')} src={playback.url} onContextMenu={preventVideoMenu} onError={() => { if (Date.now() >= playback.expiresAt) playback.retry() }} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-hidden="true"/>
    <div className="hero-shade"/>
    <div className="hero-grain" aria-hidden="true"/>
    <div className="opening-curtain" aria-hidden="true"/>
    <div className="opening-curtain opening-curtain-dark" aria-hidden="true"/>
    <div className="hero-nav-boundary" ref={heroBoundary} aria-hidden="true"/>
    <div className="hero-body shell">
      <h1 className="hero-name">
        <span className="motion-mask"><span className="hero-name-cn" lang="zh-CN">李晗</span></span>
        <span className="motion-mask"><span className="hero-name-latin" lang="en">LI HAN</span></span>
      </h1>
      <p className="hero-role" data-opening-detail><span className="accent-line"/>AIGC 视频制作师</p>
      <p className="hero-description" data-opening-detail>剧本创作 · 分镜设计 · AI 视频制作 · 后期剪辑</p>
      <div className="hero-actions">
        <button className="primary" onClick={openReel} data-opening-detail><Icon name="play" size={19}/>{pages ? '查看作品混剪' : '播放作品混剪'}</button>
        <a className="secondary" href="#work" data-opening-detail>浏览项目</a>
      </div>
    </div>
    <div className="hero-bottom shell">
      <a className="eyebrow scroll-link" href="#work"><span aria-hidden="true"/>精选作品</a>
      {!pages && <button className="motion-control" onClick={toggleVideo} aria-label={playing ? '暂停背景视频' : '播放背景视频'} title={playing ? '暂停背景视频' : '播放背景视频'}><Icon name={playing ? 'pause' : 'play'} size={18}/></button>}
    </div>
  </section>
}

function About() {
  return <section className="section shell" id="about">
    <SectionHeading label="ABOUT" title="关于我"/>
    <div className="about-layout">
      <figure className="portrait" data-motion-card>
        <div className="motion-media"><img src={media('li-han.jpg')} alt="李晗的简历照片" loading="lazy" decoding="async"/></div>
        <figcaption><strong>李晗</strong><span>LI HAN</span></figcaption>
      </figure>
      <div className="about-content" data-motion-card>
        <h3>从剧本到成片</h3>
        <p>我是一名 AIGC 视频制作师，独立负责{productionStages.join('、')}。创作涵盖现代动作、真人预告、古风短剧和 3D 动画。</p>
        <p>软件开发的学习经历让我习惯把复杂的制作流程拆成可执行的步骤。此前曾在成都大数汇聚科技有限公司担任商务行政助理，参与官网视觉、宣传海报和商务演示制作。</p>
        <div className="stats"><div><strong>{String(projects.length).padStart(2,'0')}</strong><span>精选项目</span></div><div><strong>{String(productionStages.length).padStart(2,'0')}</strong><span>制作环节</span></div></div>
      </div>
      <div className="timeline" data-motion-card>
        <h3>经历</h3>
        <dl>
          <div><dt>2026.07 — 2026.12</dt><dd>火星时代</dd><dd>AIGC 全流程创作</dd></div>
          <div><dt>2022.03 — 2025.01</dt><dd>成都大数汇聚科技有限公司</dd><dd>商务行政助理</dd></div>
          <div><dt>2016.09 — 2019.06</dt><dd>四川商务职业学院</dd><dd>软件开发</dd></div>
        </dl>
      </div>
    </div>
  </section>
}

function Work({ onSelect }) {
  function applyCoverBackground(event) {
    const image = event.currentTarget
    image.parentElement.style.setProperty('--cover-image', `url("${image.currentSrc}")`)
  }

  return <section className="section work-section" id="work"><div className="shell">
    <SectionHeading label="SELECTED WORK" title="精选项目" aside="动作短片、真人预告、古风短剧与 3D 动画。"/>
    <div className="project-grid">
      {projects.map((project) => <article key={project.id} className={'project ' + (project.id === 'night' ? 'featured' : '')} data-motion-card>
        <button className="project-trigger" onClick={() => onSelect(project)} aria-label={(project.video ? '播放：' : '查看项目：') + project.title}>
          <span className={project.portraitCover ? 'motion-media portrait-cover' : 'motion-media'}>
            <img src={media(project.image)} onLoad={project.portraitCover ? applyCoverBackground : undefined} alt="" loading="lazy" decoding="async"/>
          </span>
          <span className="project-shade"/>
          <span className="project-caption"><span className="project-type">{project.type}</span><strong>{project.title}</strong></span>
          <span className="project-open"><Icon name={project.video ? 'play' : 'plus'}/></span>
        </button>
      </article>)}
    </div>
  </div></section>
}

function Strengths() {
  return <section className="section shell" id="strengths">
    <SectionHeading label="CAPABILITIES" title="个人优势"/>
    <div className="strength-grid">{strengths.map((item) => <article className="strength" key={item.title} data-motion-card><Icon name={item.icon} size={30}/><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
    <p className="tools"><span>常用工具</span> 可灵、即梦、Midjourney、ComfyUI、Seedance、Photoshop、After Effects、剪映、DaVinci Resolve</p>
  </section>
}

function Footer() {
  return <footer className="contact" id="contact"><div className="shell contact-inner">
    <div className="contact-body">
      <p className="contact-kicker motion-mask"><span className="section-title-en" lang="en">CONTACT</span></p>
      <h2>聊聊<span className="accent">我的项目</span></h2>
      <p>欢迎联系我，交流 AIGC 视频岗位与项目合作。</p>
      <div className="contact-links">
        <a href={'mailto:' + contact.email} data-motion-card><span className="contact-label">邮箱</span><span className="contact-value">{contact.email}</span></a>
        <a href={'tel:+86' + contact.phone} data-motion-card><span className="contact-label">电话</span><span className="contact-value">{contact.phone}</span></a>
      </div>
    </div>
    <div className="footer-bar"><span>李晗 / AIGC 视频制作师</span><a href="#top">回到顶部</a></div>
  </div></footer>
}

function DetailDialog({ selection, onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (!selection) return
    const element = dialog.current
    if (!element.open) element.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [selection])

  const isReel = selection === 'reel'
  return <dialog ref={dialog} className="detail-dialog" aria-labelledby="detail-title" onClose={onClose}
    onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
    {selection && <div className="detail-body">
      <button className="dialog-close" autoFocus onClick={() => dialog.current.close()} aria-label="关闭"><Icon name="close"/></button>
      {isReel ? <>
        <h2 id="detail-title">作品混剪</h2>
        <SecureVideo key="showreel" file="showreel.mp4" poster={media('hero-poster.webp')} title="作品混剪" quality="720p"/>
      </> : <>
        {selection.video
          ? <SecureVideo key={selection.id} file={selection.video} poster={media(selection.image)} title={selection.title}/>
          : <img className="detail-media" src={media(selection.image)} alt={selection.alt}/>}
        <div className="detail-copy">
          <p className="eyebrow">{selection.type}</p><h2 id="detail-title">{selection.title}</h2>
          <p>{selection.summary}</p><p>{selection.focus}</p>
          <ul className="tags">{selection.tasks.map(task => <li key={task}>{task}</li>)}</ul>
        </div>
      </>}
    </div>}
  </dialog>
}

function App() {
  const [selection, setSelection] = useState(null)
  const heroBoundary = useRef(null)
  const openReel = () => setSelection('reel')

  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: 'instant' })
    return installPortfolioMotion(document.getElementById('root'))
  }, [])

  return <>
    <a className="skip-link" href="#about">跳到正文</a>
    <SiteHeader heroBoundary={heroBoundary}/>
    <Hero openReel={openReel} modalOpen={Boolean(selection)} heroBoundary={heroBoundary}/>
    <div className="portfolio-body">
      <Galaxy paused={Boolean(selection)}/>
      <main><About/><Work onSelect={setSelection}/><Strengths/></main>
      <Footer/>
    </div>
    <DetailDialog selection={selection} onClose={() => setSelection(null)}/>
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
