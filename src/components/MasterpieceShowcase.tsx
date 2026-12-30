import { useCallback, useEffect, useRef, useState } from 'react'
import { StageAtmosphereGL, WorldTimelineState } from '../canvas/StageAtmosphereGL'
import { EXTERNAL_LINKS, WORLD_CONFIG } from '../config/showcaseWorld'
import { AnimePosterWall } from './AnimePosterWall'
import { IridescentCursor } from './IridescentCursor'
import { OrbitPortraitHero } from './OrbitPortraitHero'

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

interface SoundPillProps {
  muted: boolean
  blockedByBrowser: boolean
  accent: 'gold' | 'emerald'
  onToggle: () => void
}

function SoundPill({ muted, blockedByBrowser, accent, onToggle }: SoundPillProps) {
  const isSilent = muted || blockedByBrowser
  const label = muted ? 'Sound Off' : blockedByBrowser ? 'Enable Sound' : 'Sound On'

  return (
    <button
      type="button"
      className={`sound-pill sound-${accent} ${isSilent ? 'is-muted' : 'is-live'}`}
      onClick={onToggle}
      aria-pressed={!isSilent}
      aria-label={label}
    >
      <span className="sound-bars" aria-hidden="true">
        <span className="sound-bar bar-1" />
        <span className="sound-bar bar-2" />
        <span className="sound-bar bar-3" />
      </span>
      <span className="sound-text">{label}</span>
    </button>
  )
}

/**
 * Unified Pinned 100vh 6-Stage Masterpiece Showcase for SEASON by Ahnaf Tahmid:
 * 0. Sunbeam Monochrome Portrait + 4 Exact 3D Orbiting Cards -> Fly into Portfolio TV Card
 * 1. Portfolio Glowing Video Stage (crazy iridescent WebGL silk, zero particles, top nav hidden, Sound On + pill)
 * 2. New 21:9 Electric Cyan Prism Portrait -> Fly through Prism Visor Lens
 * 3. Mula Anime Glowing Video Stage (emerald fluted WebGL aurora unchanged, zero particles, top nav hidden, Sound On + pill)
 * 4. Curved 3D Real Official Anime Poster Wall (24 real anime posters in live 3D depth)
 * 5. Sky & Cloud Hand Finale (zero particles, bold top-notch display typography, both new-tab links)
 */
export function MasterpieceShowcase() {
  const [entered, setEntered] = useState(false)
  const [activeStage, setActiveStage] = useState(0)
  const [scrollRatio, setScrollRatio] = useState(0)
  const [soundMuted, setSoundMuted] = useState(false)
  const [audioBlocked, setAudioBlocked] = useState(false)

  const timelineRef = useRef<WorldTimelineState>({
    progress: 0,
    seg: 0,
    transT: 0,
    mouseX: 0,
    mouseY: 0,
    activeStage: 0
  })

  const stageRefs = useRef<Array<HTMLElement | null>>([])
  const rigRefs = useRef<Array<HTMLDivElement | null>>([])
  const videoFrameRefs = useRef<Array<HTMLDivElement | null>>([])
  const portfolioVideoRef = useRef<HTMLVideoElement | null>(null)
  const animeVideoRef = useRef<HTMLVideoElement | null>(null)
  const flashRef = useRef<HTMLDivElement | null>(null)

  const soundMutedRef = useRef(soundMuted)
  useEffect(() => {
    soundMutedRef.current = soundMuted
  }, [soundMuted])

  const videoSessionRef = useRef<{ portfolio: boolean; anime: boolean }>({
    portfolio: false,
    anime: false
  })

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setTimeout(() => setEntered(true), 60)
    })

    // Pre-decode all heavy full-bleed scene images asynchronously on idle so scrolling never hitches!
    const preloadUrls = [
      '/scenes/hero-sunbeam-bg.webp',
      '/scenes/hero-sunbeam-head-mask.png',
      '/scenes/orbit-card-portfolio.webp',
      '/scenes/orbit-card-selected.webp',
      '/scenes/orbit-card-mula-anime.webp',
      '/scenes/orbit-card-mula-ai.webp',
      '/scenes/blue-prism-wide.webp',
      '/scenes/scene-5-next.webp',
      '/scenes/cursor-pearl.png'
    ]
    preloadUrls.forEach((url) => {
      const img = new Image()
      img.src = url
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {})
      }
    })

    return () => cancelAnimationFrame(id)
  }, [])

  const playWithPreferredAudio = useCallback((video: HTMLVideoElement) => {
    const wantUnmuted = !soundMutedRef.current
    video.muted = !wantUnmuted
    video.volume = 0.85
    const promise = video.play()
    if (promise && typeof promise.catch === 'function') {
      promise
        .then(() => {
          if (wantUnmuted) setAudioBlocked(false)
        })
        .catch(() => {
          video.muted = true
          setAudioBlocked(true)
          video.play().catch(() => {})
        })
    }
  }, [])

  useEffect(() => {
    const unlockAudio = () => {
      if (soundMutedRef.current) return
      const stage = timelineRef.current.activeStage
      const targetVid =
        stage === 1 ? portfolioVideoRef.current : stage === 3 ? animeVideoRef.current : null
      if (targetVid) {
        targetVid.muted = false
        targetVid.volume = 0.85
        targetVid
          .play()
          .then(() => setAudioBlocked(false))
          .catch(() => {})
      }
    }
    window.addEventListener('pointerdown', unlockAudio, { passive: true })
    window.addEventListener('keydown', unlockAudio, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
    }
  }, [])

  const toggleSound = useCallback(() => {
    setSoundMuted((prevMuted) => {
      const nextMuted = audioBlocked && !prevMuted ? false : !prevMuted
      soundMutedRef.current = nextMuted
      const stage = timelineRef.current.activeStage
      const activeVid =
        stage === 1 ? portfolioVideoRef.current : stage === 3 ? animeVideoRef.current : null

      if (activeVid) {
        activeVid.muted = nextMuted
        if (!nextMuted) {
          activeVid.volume = 0.85
          activeVid
            .play()
            .then(() => setAudioBlocked(false))
            .catch(() => {})
        }
      }
      if (nextMuted) setAudioBlocked(false)
      return nextMuted
    })
  }, [audioBlocked])

  const jumpToStage = useCallback((stageIndex: number) => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
    const stops = [0.0, 0.22, 0.42, 0.62, 0.82, 1.0]
    const ratio = stops[clamp(stageIndex, 0, 5)]
    window.scrollTo({
      top: Math.round(ratio * maxScroll),
      behavior: 'smooth'
    })
  }, [])

  useEffect(() => {
    let targetProgress = 0
    let smoothProgress = 0
    let targetMouseX = 0
    let targetMouseY = 0
    let smoothMouseX = 0
    let smoothMouseY = 0
    let lastAct = 0
    let lastRatio = -1

    const readScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const ratio = clamp(window.scrollY / maxScroll, 0, 1)
      targetProgress = ratio * 5
    }

    const onPointer = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      targetMouseY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        jumpToStage(Math.min(5, lastAct + 1))
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        jumpToStage(Math.max(0, lastAct - 1))
      }
    }

    readScroll()
    smoothProgress = targetProgress

    window.addEventListener('scroll', readScroll, { passive: true })
    window.addEventListener('resize', readScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('keydown', onKey)

    let rafId = 0
    let prev = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - prev) / 1000))
      prev = now

      // Critically-damped butter-smooth cinema inertia (responsive start + velvet silky glide)
      const lerp = 1 - Math.exp(-dt * 8.2)
      smoothProgress += (targetProgress - smoothProgress) * lerp
      if (Math.abs(targetProgress - smoothProgress) < 0.00015) {
        smoothProgress = targetProgress
      }

      const mLerp = 1 - Math.exp(-dt * 6.0)
      smoothMouseX += (targetMouseX - smoothMouseX) * mLerp
      smoothMouseY += (targetMouseY - smoothMouseY) * mLerp

      const seg = Math.min(4, Math.floor(clamp(smoothProgress, 0, 5)))
      const local = smoothProgress >= 5 ? 1 : smoothProgress - seg
      const transT =
        seg === 0 ? smoothstep(0.58, 0.98, local) : smoothstep(0.36, 0.92, local)

      const dominant = transT >= 0.52 ? seg + 1 : seg

      timelineRef.current.progress = smoothProgress
      timelineRef.current.seg = seg
      timelineRef.current.transT = transT
      timelineRef.current.mouseX = smoothMouseX
      timelineRef.current.mouseY = smoothMouseY
      timelineRef.current.activeStage = dominant

      if (dominant !== lastAct) {
        lastAct = dominant
        setActiveStage(dominant)
      }
      const nextRatio = smoothProgress / 5
      if (Math.abs(nextRatio - lastRatio) > 0.003) {
        lastRatio = nextRatio
        setScrollRatio(nextRatio)
      }

      // Clean optical transition light sweep between worlds
      if (flashRef.current) {
        const pulse = Math.sin(transT * Math.PI)
        if (pulse > 0.02) {
          let bg = 'none'
          let op = 0
          if (seg === 0) {
            bg = 'radial-gradient(circle at 50% 50%, rgba(255, 240, 208, 0.85) 0%, rgba(124, 212, 255, 0.25) 48%, rgba(0, 0, 0, 0) 76%)'
            op = pulse * 0.62
          } else if (seg === 1) {
            bg = 'linear-gradient(118deg, rgba(16, 184, 214, 0) 18%, rgba(114, 244, 255, 0.52) 46%, rgba(255, 232, 182, 0.56) 54%, rgba(16, 184, 214, 0) 82%)'
            op = pulse * 0.62
          } else if (seg === 2) {
            bg = 'radial-gradient(circle at 47% 49%, rgba(255, 252, 242, 0.96) 0%, rgba(112, 246, 230, 0.50) 34%, rgba(144, 118, 255, 0.22) 62%, rgba(0, 0, 0, 0) 85%)'
            op = Math.pow(pulse, 1.1) * 0.82
          } else if (seg === 3) {
            bg = 'radial-gradient(circle at 68% 50%, rgba(110, 250, 206, 0.45) 0%, rgba(22, 180, 134, 0.18) 46%, rgba(0, 0, 0, 0) 74%)'
            op = pulse * 0.52
          } else if (seg === 4) {
            bg = 'radial-gradient(circle at 50% 45%, rgba(255, 248, 236, 0.92) 0%, rgba(226, 238, 250, 0.50) 48%, rgba(0, 0, 0, 0) 84%)'
            op = Math.pow(pulse, 1.2) * 0.78
          }
          flashRef.current.style.background = bg
          flashRef.current.style.opacity = op.toFixed(3)
        } else {
          flashRef.current.style.opacity = '0'
        }
      }

      const mx = smoothMouseX * -7
      const my = smoothMouseY * -5

      for (let i = 0; i < 6; i++) {
        const el = stageRefs.current[i]
        const rig = rigRefs.current[i]
        const vFrame = videoFrameRefs.current[i]
        if (!el) continue

        const isOut = i === seg && transT < 0.999
        const isIn = i === seg + 1 && transT > 0.001

        if (!isOut && !isIn) {
          if (el.style.visibility !== 'hidden') {
            el.style.visibility = 'hidden'
            el.style.opacity = '0'
            el.style.pointerEvents = 'none'
          }
          continue
        }

        el.style.visibility = 'visible'
        const interactive = i === dominant && (transT < 0.22 || transT > 0.78)
        el.style.pointerEvents = interactive ? 'auto' : 'none'

        let zIndex = isIn ? 6 : 2
        let opacity = 1
        let clipPath = 'none'
        let rigTransform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`
        let rigOrigin = '50% 50%'

        if (isOut && transT > 0.001) {
          const e = easeInOutCubic(transT)
          if (seg === 0) {
            opacity = clamp(1 - smoothstep(0.62, 0.98, transT), 0, 1)
          } else if (seg === 1) {
            opacity = clamp(1 - smoothstep(0.25, 0.85, transT), 0, 1)
            if (vFrame) {
              vFrame.style.transform = `perspective(1400px) scale(${(1 - e * 0.14).toFixed(4)}) translate3d(0, ${(-28 * e).toFixed(1)}px, 0)`
            }
          } else if (seg === 2) {
            // Dolly zoom straight into the glowing 21:9 prism visor lens!
            rigOrigin = '47% 49%'
            const zoom = 1 + Math.pow(transT, 1.85) * 4.4
            rigTransform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`
            opacity = clamp(1 - smoothstep(0.58, 0.98, transT), 0, 1)
          } else if (seg === 3) {
            opacity = clamp(1 - smoothstep(0.32, 0.88, transT), 0, 1)
            if (vFrame) {
              vFrame.style.transform = `perspective(1400px) scale(${(1 - e * 0.12).toFixed(4)})`
            }
          } else if (seg === 4) {
            opacity = clamp(1 - smoothstep(0.35, 0.92, transT), 0, 1)
          }
        } else if (isIn) {
          const e = easeInOutCubic(transT)
          zIndex = 8
          if (seg === 0) {
            opacity = smoothstep(0.28, 0.78, transT)
            const vScale = 0.74 + e * 0.26
            if (vFrame) {
              vFrame.style.transform =
                transT >= 0.99
                  ? `perspective(1400px) rotateY(${(smoothMouseX * 2.2).toFixed(2)}deg) rotateX(${(-smoothMouseY * 1.6).toFixed(2)}deg)`
                  : `perspective(1400px) scale(${vScale.toFixed(4)}) translate3d(0, ${((1 - e) * 34).toFixed(1)}px, 0)`
            }
          } else if (seg === 1) {
            const cut = (1 - e) * 100
            clipPath =
              e >= 0.995
                ? 'none'
                : `polygon(${cut.toFixed(1)}% 0%, 100% 0%, 100% 100%, ${Math.max(0, cut - 18).toFixed(1)}% 100%)`
            opacity = smoothstep(0.05, 0.35, transT)
            const settle = 1 + (1 - e) * 0.08
            rigTransform =
              transT >= 0.995
                ? `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`
                : `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) scale(${settle.toFixed(4)})`
          } else if (seg === 2) {
            const rad = Math.pow(transT, 1.18) * 128
            clipPath = transT >= 0.995 ? 'none' : `circle(${rad.toFixed(2)}% at 47% 49%)`
            opacity = smoothstep(0.14, 0.56, transT)
            const vScale = 0.78 + e * 0.22
            if (vFrame) {
              vFrame.style.transform =
                transT >= 0.99
                  ? `perspective(1400px) rotateY(${(smoothMouseX * 2.2).toFixed(2)}deg) rotateX(${(-smoothMouseY * 1.6).toFixed(2)}deg)`
                  : `perspective(1400px) scale(${vScale.toFixed(4)})`
            }
          } else if (seg === 3) {
            // Curved 3D Anime Poster Wall sweeps in cleanly from right-to-left aperture!
            const cut = (1 - e) * 100
            clipPath = e >= 0.995 ? 'none' : `inset(0% 0% 0% ${cut.toFixed(1)}%)`
            opacity = smoothstep(0.06, 0.38, transT)
          } else if (seg === 4) {
            // Sky & Cloud Hand Finale rises smoothly from horizon sunlight
            const rad = Math.pow(transT, 1.12) * 130
            clipPath = transT >= 0.995 ? 'none' : `circle(${rad.toFixed(2)}% at 50% 45%)`
            opacity = smoothstep(0.10, 0.48, transT)
            const settle = 1 + (1 - e) * 0.08
            rigTransform =
              transT >= 0.995
                ? `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`
                : `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) scale(${settle.toFixed(4)})`
          }
        } else if (vFrame) {
          vFrame.style.transform = `perspective(1400px) rotateY(${(smoothMouseX * 2.2).toFixed(2)}deg) rotateX(${(-smoothMouseY * 1.6).toFixed(2)}deg)`
        }

        el.style.zIndex = String(zIndex)
        el.style.opacity = opacity.toFixed(3)
        el.style.clipPath = clipPath

        if (rig) {
          rig.style.transformOrigin = rigOrigin
          rig.style.transform = rigTransform
        }
      }

      // Zero-hitch precision video & audio handoff (reset off-screen only after pause!)
      const pVid = portfolioVideoRef.current
      if (pVid) {
        const pOn = dominant === 1 || (seg === 0 && transT > 0.62)
        if (pOn) {
          if (!videoSessionRef.current.portfolio) {
            videoSessionRef.current.portfolio = true
            playWithPreferredAudio(pVid)
          } else if (pVid.paused) {
            playWithPreferredAudio(pVid)
          }
        } else if (videoSessionRef.current.portfolio || !pVid.paused) {
          videoSessionRef.current.portfolio = false
          if (!pVid.paused) pVid.pause()
          pVid.muted = true
          if (smoothProgress < 0.35 || smoothProgress > 1.95) {
            try {
              pVid.currentTime = 0
            } catch {
              // ignore before metadata
            }
          }
        }
      }

      const aVid = animeVideoRef.current
      if (aVid) {
        const aOn = dominant === 3 || (seg === 2 && transT > 0.62)
        if (aOn) {
          if (!videoSessionRef.current.anime) {
            videoSessionRef.current.anime = true
            playWithPreferredAudio(aVid)
          } else if (aVid.paused) {
            playWithPreferredAudio(aVid)
          }
        } else if (videoSessionRef.current.anime || !aVid.paused) {
          videoSessionRef.current.anime = false
          if (!aVid.paused) aVid.pause()
          aVid.muted = true
          if (smoothProgress < 2.35 || smoothProgress > 3.95) {
            try {
              aVid.currentTime = 0
            } catch {
              // ignore before metadata
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', readScroll)
      window.removeEventListener('resize', readScroll)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [jumpToStage, playWithPreferredAudio])

  const headerTone = WORLD_CONFIG.stageTones[activeStage] ?? 'ink'
  // Hide top navigation & right progress spine completely while either Video Cinema is playing!
  const hideChromeForVideo = activeStage === 1 || activeStage === 3

  return (
    <div
      className={`world-root ${entered ? 'is-ready' : ''} chrome-${headerTone} ${hideChromeForVideo ? 'is-video-focus' : ''}`}
    >
      <div className="world-scroll-spacer" aria-hidden="true" />

      <div className="world-viewport">
        {/* Bespoke WebGL Liquid Silk (Stage 1) & Emerald Fluted Aurora (Stage 3) Backdrops — ZERO dot particles */}
        <StageAtmosphereGL timelineRef={timelineRef} />

        {/* STAGE 0: Sunbeam Monochrome Portrait + 4 Exact 3D Orbiting Cards */}
        <section
          ref={(el) => {
            stageRefs.current[0] = el
          }}
          data-stage="orbit"
          className="stage-panel stage-orbit"
          aria-hidden={activeStage !== 0}
        >
          <OrbitPortraitHero timelineRef={timelineRef} onJumpStage={jumpToStage} />
        </section>

        {/* STAGE 1: Portfolio Glowing Video Cinema Stage (top nav hidden, crazy iridescent liquid WebGL backdrop) */}
        <section
          ref={(el) => {
            stageRefs.current[1] = el
          }}
          data-stage="portfolio-video"
          className="stage-panel stage-video stage-video-portfolio"
          aria-hidden={activeStage !== 1}
        >
          <div className="video-stage-layout">
            <div
              ref={(el) => {
                videoFrameRefs.current[1] = el
              }}
              className="glow-cinema-shell glow-iridescent"
            >
              <div className="glow-outer-bloom" aria-hidden="true" />
              <div className="glow-conic-border" aria-hidden="true" />
              <div className="glow-inner-glass">
                <video
                  ref={portfolioVideoRef}
                  src="/videos/portfolio-preview.mp4"
                  className="cinema-video-el"
                  loop
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  controlsList="nodownload noplaybackrate nofullscreen"
                />
                <div className="video-specular-glaze" aria-hidden="true" />
              </div>
            </div>

            <div className="video-stage-bottom">
              <a
                href={EXTERNAL_LINKS.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="world-link-pill link-amber"
              >
                Visit Portfolio
              </a>

              <SoundPill
                muted={soundMuted}
                blockedByBrowser={audioBlocked}
                accent="gold"
                onToggle={toggleSound}
              />
            </div>
          </div>
        </section>

        {/* STAGE 2: New 21:9 Ultra-Wide Blue Prism Portrait */}
        <section
          ref={(el) => {
            stageRefs.current[2] = el
          }}
          data-stage="prism"
          className="stage-panel stage-prism"
          aria-hidden={activeStage !== 2}
        >
          <div className="art-clip">
            <div
              ref={(el) => {
                rigRefs.current[2] = el
              }}
              className="art-rig"
            >
              <img
                src="/scenes/blue-prism-wide.webp"
                alt="Vision prism portrait"
                className="art-img"
                decoding="async"
              />
              <div className="prism-beam-shimmer" aria-hidden="true" />
            </div>
            <div className="prism-readability" aria-hidden="true" />
          </div>

          <div className="stage-editorial editorial-left-lower">
            <p className="bold-kicker kicker-light">Next Realm</p>
            <h2 className="bold-headline headline-light">
              <span>Vision Beyond</span>
              <span className="headline-soft-white">The Screen</span>
            </h2>
            <p className="bold-sub sub-light">
              Stepping from design craft into endless anime worlds
            </p>
          </div>
        </section>

        {/* STAGE 3: Mula Anime Glowing Video Cinema Stage (top nav hidden, emerald fluted aurora backdrop unchanged!) */}
        <section
          ref={(el) => {
            stageRefs.current[3] = el
          }}
          data-stage="anime-video"
          className="stage-panel stage-video stage-video-anime"
          aria-hidden={activeStage !== 3}
        >
          <div className="video-stage-layout">
            <div
              ref={(el) => {
                videoFrameRefs.current[3] = el
              }}
              className="glow-cinema-shell glow-emerald"
            >
              <div className="glow-outer-bloom" aria-hidden="true" />
              <div className="glow-conic-border" aria-hidden="true" />
              <div className="glow-inner-glass">
                <video
                  ref={animeVideoRef}
                  src="/videos/mula-anime-preview.mp4"
                  className="cinema-video-el"
                  loop
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  controlsList="nodownload noplaybackrate nofullscreen"
                />
                <div className="video-specular-glaze" aria-hidden="true" />
              </div>
            </div>

            <div className="video-stage-bottom">
              <a
                href={EXTERNAL_LINKS.mulaAnime}
                target="_blank"
                rel="noopener noreferrer"
                className="world-link-pill link-emerald"
              >
                Visit Mula Anime
              </a>

              <SoundPill
                muted={soundMuted}
                blockedByBrowser={audioBlocked}
                accent="emerald"
                onToggle={toggleSound}
              />
            </div>
          </div>
        </section>

        {/* STAGE 4: Curved 3D Real Official Anime Poster Wall (paused off-stage for butter 120fps) */}
        <section
          ref={(el) => {
            stageRefs.current[4] = el
          }}
          data-stage="mula-wall"
          className="stage-panel stage-poster-wall"
          aria-hidden={activeStage !== 4}
        >
          <AnimePosterWall active={activeStage === 4 || activeStage === 3 || activeStage === 5} />
        </section>

        {/* STAGE 5: Sky & Cloud Hand Finale (ZERO particles, bold top-notch display typography) */}
        <section
          ref={(el) => {
            stageRefs.current[5] = el
          }}
          data-stage="hand-finale"
          className="stage-panel stage-finale"
          aria-hidden={activeStage !== 5}
        >
          <div className="art-clip">
            <div
              ref={(el) => {
                rigRefs.current[5] = el
              }}
              className="art-rig"
            >
              <img
                src="/scenes/scene-5-next.webp"
                alt="Sky and luminous cloud hand"
                className="art-img"
                decoding="async"
              />
            </div>
            <div className="finale-readability" aria-hidden="true" />
          </div>

          <div className="stage-editorial editorial-right">
            <div className="finale-copy-col">
              <p className="bold-kicker kicker-dark">Next Season</p>
              <h2 className="bold-headline headline-dark">
                <span>The Next Season</span>
                <span className="headline-stroke-dark">Begins With You</span>
              </h2>
              <p className="bold-sub sub-dark">
                Collaborate create or step into both worlds
              </p>

              <div className="bold-actions">
                <a
                  href={EXTERNAL_LINKS.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="world-link-pill link-obsidian"
                >
                  Visit Portfolio
                </a>
                <a
                  href={EXTERNAL_LINKS.mulaAnime}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="world-link-pill link-ivory"
                >
                  Visit Mula Anime
                </a>
              </div>
            </div>
          </div>

          <footer className="world-finale-footer">
            <span className="wf-author">{WORLD_CONFIG.creator}</span>
            <span className="wf-brand">{WORLD_CONFIG.brand}</span>
            <button type="button" className="wf-top" onClick={() => jumpToStage(0)}>
              Back to top
            </button>
          </footer>
        </section>

        {/* Optical Transition Light Sweep Veil */}
        <div ref={flashRef} className="transition-flash-veil" aria-hidden="true" />

        {/* Bold Editorial Top Nav — automatically hidden completely during Video 1 & Video 2! */}
        <header className="world-header">
          <button type="button" className="world-brand" onClick={() => jumpToStage(0)}>
            {WORLD_CONFIG.brand}
          </button>

          <nav className="world-nav" aria-label="Stages">
            {WORLD_CONFIG.navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`world-nav-link ${activeStage === item.stage ? 'is-active' : ''}`}
                onClick={() => jumpToStage(item.stage)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Minimal Right-Edge Story Progress Line — also hidden cleanly during Video 1 & Video 2! */}
        <aside className="world-spine" aria-label="Progress">
          <div className="world-spine-line">
            <div
              className="world-spine-dot"
              style={{ top: `${(scrollRatio * 100).toFixed(2)}%` }}
            />
          </div>
          <div className="world-spine-stops">
            {WORLD_CONFIG.navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`world-spine-btn ${activeStage === item.stage ? 'is-active' : ''}`}
                onClick={() => jumpToStage(item.stage)}
                aria-label={item.label}
              >
                <span className="world-spine-tip">{item.label}</span>
              </button>
            ))}
          </div>
        </aside>
        {/* Custom Theme-Adaptive 3D Iridescent Pearl-Glass Pointer */}
        <IridescentCursor activeStage={activeStage} />
      </div>
    </div>
  )
}
