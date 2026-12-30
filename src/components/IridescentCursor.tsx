import { useEffect, useRef } from 'react'

interface IridescentCursorProps {
  activeStage: number
}

const STAGE_THEME_CLASS = [
  'cursor-theme-sunbeam',
  'cursor-theme-portfolio',
  'cursor-theme-prism',
  'cursor-theme-emerald',
  'cursor-theme-emerald',
  'cursor-theme-sunrise'
] as const

/**
 * Zero-lag 3D Iridescent Pearl-Glass Pointer that smoothly adapts its hue & glow
 * to match every stage's color theme, with subtle velocity tilt and hover/press micro-physics
 */
export function IridescentCursor({ activeStage }: IridescentCursorProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!isFinePointer) return

    const wrap = wrapRef.current
    const body = bodyRef.current
    if (!wrap || !body) return

    let x = -120
    let y = -120
    let prevX = -120
    let smoothTilt = 0
    let visible = false
    let hovering = false
    let pressed = false
    let rafId = 0

    const updateInteractive = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        hovering = false
        return
      }
      hovering = Boolean(target.closest('a, button, [role="button"], .poster-tile, .orbit-art-card'))
    }

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!visible) {
        visible = true
        prevX = x
        wrap.style.opacity = '1'
      }
      updateInteractive(e.target)
    }

    const onDown = () => {
      pressed = true
    }

    const onUp = () => {
      pressed = false
    }

    const onLeave = () => {
      visible = false
      hovering = false
      pressed = false
      wrap.style.opacity = '0'
    }

    const frame = () => {
      if (visible) {
        const vx = x - prevX
        prevX = x
        const targetTilt = Math.max(-14, Math.min(14, vx * 0.42))
        smoothTilt += (targetTilt - smoothTilt) * 0.22

        const scale = pressed ? 0.84 : hovering ? 1.18 : 1.0
        wrap.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        body.style.transform = `rotate(${smoothTilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        body.classList.toggle('is-hovering', hovering)
        body.classList.toggle('is-pressed', pressed)
      }
      rafId = requestAnimationFrame(frame)
    }

    rafId = requestAnimationFrame(frame)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  const themeClass = STAGE_THEME_CLASS[activeStage] ?? STAGE_THEME_CLASS[0]

  return (
    <div ref={wrapRef} className={`pearl-cursor-wrap ${themeClass}`} aria-hidden="true">
      <div ref={bodyRef} className="pearl-cursor-body">
        <img
          src="/scenes/cursor-pearl.png"
          alt=""
          className="pearl-cursor-img"
          decoding="sync"
          draggable={false}
        />
      </div>
    </div>
  )
}
