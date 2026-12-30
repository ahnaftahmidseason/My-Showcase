import { EXTERNAL_LINKS, REAL_ANIME_POSTERS } from '../config/showcaseWorld'

const ROW_1 = REAL_ANIME_POSTERS.slice(0, 8)
const ROW_2 = REAL_ANIME_POSTERS.slice(8, 16)
const ROW_3 = REAL_ANIME_POSTERS.slice(16, 24)

interface AnimePosterWallProps {
  active: boolean
}

/**
 * Curved 3D Real Anime Poster Wall (24 official high-res anime posters in 3 continuous
 * parallax rows bathed in emerald-obsidian mist, paused cleanly when off-stage for butter 120fps)
 */
export function AnimePosterWall({ active }: AnimePosterWallProps) {
  const rows = [
    { items: ROW_1, dir: 'left', key: 'r1' },
    { items: ROW_2, dir: 'right', key: 'r2' },
    { items: ROW_3, dir: 'left', key: 'r3' }
  ]

  return (
    <div className={`poster-wall-stage ${active ? 'is-animating' : 'is-paused'}`}>
      {/* Deep emerald-obsidian atmospheric glow rising behind the curved wall */}
      <div className="poster-wall-atmo" aria-hidden="true" />

      {/* Right 72%: True 3D Angled Curved Cylindrical Wall of 24 Real Official Anime Posters */}
      <div className="poster-wall-viewport" aria-label="Curated anime gallery">
        <div className="poster-wall-3d">
          {rows.map((row) => (
            <div key={row.key} className={`poster-row poster-row-${row.dir}`}>
              <div className="poster-track">
                {[...row.items, ...row.items].map((poster, idx) => (
                  <a
                    key={`${row.key}-${idx}`}
                    href={EXTERNAL_LINKS.mulaAnime}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="poster-tile"
                    aria-label={poster.title}
                  >
                    <img
                      src={poster.src}
                      alt={poster.title}
                      className="poster-img"
                      loading="eager"
                      decoding="async"
                    />
                    <div className="poster-rim" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Feathered atmospheric mist blending the leading left edge seamlessly into the dark editorial zone */}
        <div className="poster-wall-fade-left" aria-hidden="true" />
        <div className="poster-wall-fade-edges" aria-hidden="true" />
      </div>

      {/* Left Editorial Zone with Bold Top-Notch Typography & New-Tab Link */}
      <div className="poster-wall-editorial">
        <p className="bold-kicker kicker-emerald">Mula Anime</p>
        <h2 className="bold-headline headline-light">
          <span>20000 Worlds</span>
          <span className="headline-accent-emerald">One Sky</span>
        </h2>
        <p className="bold-sub sub-light">
          Every era every mood stream iconic anime in pure calm focus with zero ads
        </p>
        <div className="bold-actions">
          <a
            href={EXTERNAL_LINKS.mulaAnime}
            target="_blank"
            rel="noopener noreferrer"
            className="world-link-pill link-emerald"
          >
            Enter Mula Anime
          </a>
        </div>
      </div>
    </div>
  )
}
