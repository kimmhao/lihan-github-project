import React, { useEffect, useRef } from 'react'

export default function Galaxy({ paused }) {
  const surface = useRef(null)
  const control = useRef(null)

  useEffect(() => {
    const host = surface.current
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const desktop = window.matchMedia('(min-width: 760px) and (pointer: fine)')
    const connection = navigator.connection
    let inView = false
    let inactive = true
    let disposed = false
    let initializing = false
    let renderer

    function canRender() {
      return inView && !inactive && !document.hidden && motion.matches && !connection?.saveData
    }

    function sync() {
      const active = canRender()
      host.toggleAttribute('data-active', active)
      renderer?.setActive(active && desktop.matches)
      if (!active || !desktop.matches || renderer || initializing) return
      initializing = true
      import('./galaxyRenderer.js').then(({ createGalaxy }) => {
        if (disposed) return
        if (canRender() && desktop.matches) renderer = createGalaxy(host)
        else initializing = false
        renderer?.setActive(true)
      }).catch(() => {})
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.15
      sync()
    }, { threshold: 0.15 })
    observer.observe(host)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    desktop.addEventListener('change', sync)
    connection?.addEventListener('change', sync)
    control.current = next => { inactive = next; sync() }

    return () => {
      disposed = true
      control.current = null
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      desktop.removeEventListener('change', sync)
      connection?.removeEventListener('change', sync)
      renderer?.dispose()
      host.removeAttribute('data-active')
    }
  }, [])

  useEffect(() => { control.current?.(paused) }, [paused])

  return <div className="galaxy-track" aria-hidden="true"><div className="galaxy-surface" ref={surface}/></div>
}
