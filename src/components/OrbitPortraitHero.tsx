import { useEffect, useRef } from 'react'
import { WORLD_CONFIG } from '../config/showcaseWorld'
import { WorldTimelineState } from '../canvas/StageAtmosphereGL'

interface OrbitPortraitHeroProps {
  timelineRef: React.MutableRefObject<WorldTimelineState>
  onJumpStage: (stage: number) => void
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Pixel-locked Sunbeam Monochrome Portrait + True 3D 4-Card Head Orbit
 * - Layer 1 (z=1): Full-frame 2000x855 sunbeam portrait background (diagonal god-rays 100% preserved)
 * - Layer 2 (z=4..8): Back-half cards (sinA < 0) physically gliding BEHIND the user's curly hair
 * - Layer 3 (z=10): Full-frame 2000x855 pixel-locked head cutout mask (0.0px shift at every aspect ratio!)
 * - Layer 4 (z=14..22): Front-half cards (sinA >= 0) physically gliding IN FRONT of the user's face
 * - Scrolling spins all 4 custom artwork cards seamlessly 312 deg around the head until the SEASON Retro TV
 *   Portfolio card locks dead front-center (90 deg) and expands directly into Stage 1!
 */
export function OrbitPortraitHero({ timelineRef, onJumpStage }: OrbitPortraitHeroProps) {
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([])
  const bgLayerRef = useRef<HTMLDivElement | null>(null)
  const headLayerRef = useRef<HTMLDivElement | null>(null)
  const ringBackRef = useRef<SVGSVGElement | null>(null)
  const ringFrontRef = useRef<SVGSVGElement | null>(null)
  const chromeRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let rafId = 0
    const start = performance.now()

    const animate = (now: number) => {
      const elapsed = (now - start) / 1000
      const tl = timelineRef.current

      if (tl.progress < 1.18) {
        const p = clamp(tl.progress, 0, 1)

        // Phase A (0.00 -> 0.58): Smooth 3D orbital carousel around the head!
        // Portfolio card starts at 138 deg (front-left) and spins +312 deg -> 450 deg = 90 deg (dead center front!)
        const orbitPhase = smoothstep(0.0, 0.58, p)
        // Phase B (0.58 -> 0.98): Lock on Portfolio TV card and physically zoom straight INTO it!
        const divePhase = smoothstep(0.58, 0.98, p)
        const diveEase = divePhase * divePhase * (3 - 2 * divePhase)

        const idleBreath = Math.sin(elapsed * 0.45) * 2.4 * (1 - divePhase)
        const spinDeg = orbitPhase * 312 + idleBreath

        const vw = window.innerWidth
        const vh = window.innerHeight
        const radiusX = clamp(vw * 0.34, 210, 500)
        const radiusY = clamp(vh * 0.058, 28, 56)

        // Keep background sunbeam & head-mask locked to IDENTICAL transform so 0.0px mismatch ever!
        const px = tl.mouseX * -7
        const py = tl.mouseY * -4
        const portraitScale = 1 + diveEase * 0.24
        const portraitOp = clamp(1 - smoothstep(0.62, 0.96, p), 0, 1)
        const sharedTransform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${portraitScale.toFixed(4)})`

        if (bgLayerRef.current) {
          bgLayerRef.current.style.transform = sharedTransform
          bgLayerRef.current.style.opacity = portraitOp.toFixed(3)
        }
        if (headLayerRef.current) {
          headLayerRef.current.style.transform = sharedTransform
          headLayerRef.current.style.opacity = portraitOp.toFixed(3)
        }

        const ringAlpha = clamp(1 - diveEase * 1.7, 0, 1)
        const ringTransform = `translate3d(${(tl.mouseX * -5).toFixed(1)}px, ${(tl.mouseY * -3).toFixed(1)}px, 0) rotate(${(-4 + tl.mouseX * 1.4).toFixed(2)}deg)`
        if (ringBackRef.current) {
          ringBackRef.current.style.opacity = (ringAlpha * 0.5).toFixed(3)
          ringBackRef.current.style.transform = ringTransform
        }
        if (ringFrontRef.current) {
          ringFrontRef.current.style.opacity = (ringAlpha * 0.65).toFixed(3)
          ringFrontRef.current.style.transform = ringTransform
        }

        if (chromeRef.current) {
          chromeRef.current.style.opacity = clamp(1 - p * 3.4, 0, 1).toFixed(3)
        }

        const cards = WORLD_CONFIG.orbitCards
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i]
          const el = cardRefs.current[i]
          if (!el) continue

          const deg = card.baseAngle + spinDeg
          const rad = (deg * Math.PI) / 180
          const cosA = Math.cos(rad)
          const sinA = Math.sin(rad)

          const isPortfolio = card.id === 'portfolio'
          const floatBob = Math.sin(elapsed * 1.25 + i * 1.55) * 4.5 * (1 - divePhase)

          let x = cosA * radiusX + tl.mouseX * (sinA * 14)
          let y = sinA * radiusY + card.yOffset * (vw < 768 ? 0.55 : 1.0) + floatBob + tl.mouseY * (sinA * 7)
          let scale = 0.72 + (sinA + 1) * 0.19 // 0.72 far back -> 1.10 dead front
          let rotY = -cosA * 46
          let rotZ = -cosA * 3.4
          let blurPx = sinA < -0.05 ? Math.abs(sinA) * 2.0 : 0
          let opacity = 0.42 + (sinA + 1) * 0.29
          // True 3D Z-occlusion split: z=4..8 BEHIND head cutout (z=10), z=14..22 IN FRONT of face!
          let zIndex = sinA >= 0 ? Math.round(14 + sinA * 8) : Math.round(4 + (sinA + 1) * 4)

          if (isPortfolio) {
            opacity = clamp(0.62 + (sinA + 1) * 0.22, 0.58, 1)
            if (divePhase > 0.001) {
              x *= 1 - diveEase
              y *= 1 - diveEase
              rotY *= 1 - diveEase
              rotZ *= 1 - diveEase
              blurPx = 0
              // Smooth dramatic zoom physically stepping INSIDE the yellow TV Portfolio card!
              scale = scale * (1 - diveEase) + (1.14 + Math.pow(diveEase, 1.5) * 5.8) * diveEase
              zIndex = 26
              opacity = clamp(1 - smoothstep(0.72, 0.99, divePhase), 0, 1)
            }
          } else if (divePhase > 0.001) {
            const scatter = 1 + diveEase * 0.78
            x *= scatter
            y *= scatter
            opacity *= clamp(1 - diveEase * 1.9, 0, 1)
            blurPx += diveEase * 5
          }

          el.style.zIndex = String(zIndex)
          el.style.opacity = opacity.toFixed(3)
          el.style.filter = blurPx > 0.12 ? `blur(${blurPx.toFixed(2)}px)` : 'none'
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1150px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`
          el.style.pointerEvents = sinA > 0.05 && divePhase < 0.25 ? 'auto' : 'none'

          if (isPortfolio) {
            const focus = smoothstep(0.42, 0.95, sinA) * (1 - divePhase * 0.45)
            el.style.setProperty('--card-focus', focus.toFixed(3))
          }
        }
      }

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafId)
  }, [timelineRef])

  return (
    <div className="orbit-hero-world">
      {/* Layer 1 (z=1): Full-bleed razor-sharp Sunbeam Portrait background */}
      <div ref={bgLayerRef} className="sunbeam-frame sunbeam-bg-layer">
        <img
          src="/scenes/hero-sunbeam-bg.webp"
          alt="Ahnaf Tahmid"
          className="sunbeam-img"
          decoding="async"
        />
      </div>

      {/* Back half of delicate elliptical orbital guide ring (z=3, behind head) */}
      <svg
        ref={ringBackRef}
        className="orbit-wire orbit-wire-back"
        viewBox="0 0 1000 320"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 45 178 A 455 104 0 0 1 955 178"
          stroke="rgba(18, 22, 28, 0.16)"
          strokeWidth="1.1"
        />
      </svg>

      {/* Layer 3 (z=10): Pixel-locked full-frame transparent Head Cutout Mask (occludes back cards cleanly!) */}
      <div ref={headLayerRef} className="sunbeam-frame sunbeam-head-layer" aria-hidden="true">
        <img
          src="/scenes/hero-sunbeam-head-mask.png"
          alt=""
          className="sunbeam-img"
          decoding="async"
        />
      </div>

      {/* Front half of delicate elliptical orbital guide ring (z=12, passing in front of head) */}
      <svg
        ref={ringFrontRef}
        className="orbit-wire orbit-wire-front"
        viewBox="0 0 1000 320"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 45 178 A 455 104 0 0 0 955 178"
          stroke="rgba(18, 22, 28, 0.22)"
          strokeWidth="1.1"
        />
      </svg>

      {/* The EXACT 4 Real 3:2 Artwork Cards orbiting around the head */}
      <div className="orbit-cards-anchor">
        {WORLD_CONFIG.orbitCards.map((card, i) => (
          <button
            key={card.id}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            type="button"
            className={`orbit-art-card ${card.id === 'portfolio' ? 'is-portfolio-hero' : ''}`}
            onClick={() => onJumpStage(card.targetStage)}
            aria-label={card.label}
          >
            <div className="orbit-art-inner">
              <img src={card.image} alt={card.label} className="orbit-art-img" />
              <div className="orbit-art-sheen" aria-hidden="true" />
            </div>
          </button>
        ))}
      </div>

      {/* Bold minimal bottom hero identity & scroll cue */}
      <div ref={chromeRef} className="orbit-bottom-chrome">
        <div className="orbit-studio-credit">
          <span className="orbit-credit-name">{WORLD_CONFIG.creator}</span>
          <span className="orbit-credit-sub">Digital Creator and Developer</span>
        </div>

        <button type="button" className="orbit-cue-pill" onClick={() => onJumpStage(1)}>
          Scroll to Orbit
        </button>
      </div>
    </div>
  )
}
