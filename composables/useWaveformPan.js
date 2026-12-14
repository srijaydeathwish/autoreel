const PAN_THRESHOLD_PX = 6

export function clampScrollLeft(scrollEl, value) {
  const max = Math.max(0, scrollEl.scrollWidth - scrollEl.clientWidth)
  return Math.max(0, Math.min(value, max))
}

export function snapScroll(scrollEl) {
  scrollEl.scrollLeft = clampScrollLeft(scrollEl, scrollEl.scrollLeft)
}

export function setupWaveformPan(ws, options = {}) {
  const {
    onClick,
    onScroll,
    shouldIgnoreTarget = () => false,
    enabled = () => true,
  } = options

  const wrapper = ws.getWrapper()
  const scrollEl = wrapper?.parentElement
  if (!wrapper || !scrollEl) return () => {}

  scrollEl.style.overscrollBehaviorX = 'contain'
  scrollEl.style.cursor = 'grab'
  scrollEl.style.touchAction = 'pan-y'

  let active = false
  let moved = false
  let suppressClick = false
  let startX = 0
  let startScroll = 0

  const onPointerDown = (e) => {
    if (!enabled() || e.button !== 0 || shouldIgnoreTarget(e.target)) return
    active = true
    moved = false
    startX = e.clientX
    snapScroll(scrollEl)
    startScroll = scrollEl.scrollLeft
  }

  const onPointerMove = (e) => {
    if (!active) return
    const dx = e.clientX - startX
    if (!moved && Math.abs(dx) < PAN_THRESHOLD_PX) return

    moved = true
    e.preventDefault()
    scrollEl.scrollLeft = clampScrollLeft(scrollEl, startScroll - dx)
    scrollEl.style.cursor = 'grabbing'
    onScroll?.(scrollEl.scrollLeft)
  }

  const onPointerUp = () => {
    if (!active) return
    active = false
    scrollEl.style.cursor = 'grab'

    if (moved) {
      suppressClick = true
      snapScroll(scrollEl)
    }
    moved = false
  }

  const onClickHandler = (e) => {
    if (suppressClick) {
      suppressClick = false
      return
    }
    if (!enabled() || shouldIgnoreTarget(e.target)) return
    onClick?.(e)
  }

  const onWheel = () => {
    requestAnimationFrame(() => {
      snapScroll(scrollEl)
      onScroll?.(scrollEl.scrollLeft)
    })
  }

  const captureOpts = { capture: true }

  scrollEl.addEventListener('pointerdown', onPointerDown, captureOpts)
  document.addEventListener('pointermove', onPointerMove)
  document.addEventListener('pointerup', onPointerUp)
  document.addEventListener('pointercancel', onPointerUp)
  scrollEl.addEventListener('click', onClickHandler, captureOpts)
  scrollEl.addEventListener('wheel', onWheel, { passive: true })

  return () => {
    scrollEl.style.cursor = ''
    scrollEl.style.overscrollBehaviorX = ''
    scrollEl.style.touchAction = ''
    scrollEl.removeEventListener('pointerdown', onPointerDown, captureOpts)
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerup', onPointerUp)
    document.removeEventListener('pointercancel', onPointerUp)
    scrollEl.removeEventListener('click', onClickHandler, captureOpts)
    scrollEl.removeEventListener('wheel', onWheel)
  }
}