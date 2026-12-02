const sectionSelector = '#about, #work, #strengths, #contact'
const headingSelector = '.section-heading, .contact-kicker'

export function installPortfolioMotion(root) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const hero = root.querySelector('.hero')
  const openingEnd = hero.querySelector('.hero-bottom')
  const headingTimes = new WeakMap()

  function finishOpening() {
    delete root.dataset.opening
  }

  const observer = new IntersectionObserver(entries => {
    const now = performance.now()
    const stagger = new Map()

    for (const entry of entries) {
      const element = entry.target
      if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue
      observer.unobserve(element)
      if (!entry.isIntersecting) {
        delete element.dataset.reveal
        continue
      }

      const section = element.closest(sectionSelector)
      if (element.matches(headingSelector)) {
        headingTimes.set(section, now)
      } else {
        const index = stagger.get(section) ?? 0
        stagger.set(section, index + 1)
        const delay = Math.max(0, (headingTimes.get(section) ?? -Infinity) + 460 - now)
        element.style.setProperty('--reveal-delay', `${delay + index * 135}ms`)
      }
      element.dataset.reveal = 'active'
    }
  }, { rootMargin: '0px 0px -48px 0px' })

  function skipMotion() {
    if (!preference.matches) return
    finishOpening()
    observer.disconnect()
    root.querySelectorAll('[data-reveal]').forEach(element => delete element.dataset.reveal)
  }

  if (!preference.matches) {
    if (hero.getBoundingClientRect().top >= -2) root.dataset.opening = 'active'
    const navHeight = root.querySelector('.site-header-inner').offsetHeight
    root.querySelectorAll(`${headingSelector}, [data-motion-card]`).forEach(element => {
      if (element.getBoundingClientRect().top <= navHeight) return
      element.dataset.reveal = 'pending'
      observer.observe(element)
    })
  }

  root.addEventListener('focusin', finishOpening)
  openingEnd.addEventListener('animationend', finishOpening)
  preference.addEventListener('change', skipMotion)
  return () => {
    observer.disconnect()
    finishOpening()
    root.removeEventListener('focusin', finishOpening)
    openingEnd.removeEventListener('animationend', finishOpening)
    preference.removeEventListener('change', skipMotion)
    root.querySelectorAll('[data-reveal]').forEach(element => delete element.dataset.reveal)
  }
}
