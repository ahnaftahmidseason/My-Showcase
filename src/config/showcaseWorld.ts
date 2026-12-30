export interface OrbitArtworkCard {
  id: 'portfolio' | 'selected' | 'mula-ai' | 'mula-anime'
  label: string
  image: string
  targetStage: number
  /** Exact balanced 90-degree orbital ring around the head */
  baseAngle: number
  yOffset: number
}

export interface AnimePosterItem {
  src: string
  title: string
}

export const EXTERNAL_LINKS = {
  portfolio: 'https://ahnaftahmidseason.vercel.app/',
  mulaAnime: 'https://ahnaftahmidseason.github.io/Mula-Anime/index.html'
} as const

export const REAL_ANIME_POSTERS: AnimePosterItem[] = [
  { src: '/posters/poster_01.jpg', title: 'Attack on Titan' },
  { src: '/posters/poster_02.jpg', title: 'Demon Slayer' },
  { src: '/posters/poster_03.jpg', title: 'Jujutsu Kaisen' },
  { src: '/posters/poster_04.jpg', title: 'Death Note' },
  { src: '/posters/poster_05.jpg', title: 'My Hero Academia' },
  { src: '/posters/poster_06.png', title: 'Hunter x Hunter' },
  { src: '/posters/poster_07.jpg', title: 'One Punch Man' },
  { src: '/posters/poster_08.jpg', title: 'One Piece' },
  { src: '/posters/poster_09.jpg', title: 'Tokyo Ghoul' },
  { src: '/posters/poster_10.jpg', title: 'Frieren' },
  { src: '/posters/poster_11.jpg', title: 'Fullmetal Alchemist' },
  { src: '/posters/poster_12.jpg', title: 'Naruto' },
  { src: '/posters/poster_13.jpg', title: 'A Silent Voice' },
  { src: '/posters/poster_14.jpg', title: 'Sword Art Online' },
  { src: '/posters/poster_15.png', title: 'Your Name' },
  { src: '/posters/poster_16.png', title: 'Solo Leveling' },
  { src: '/posters/poster_17.jpg', title: 'Spirited Away' },
  { src: '/posters/poster_18.png', title: 'Chainsaw Man' },
  { src: '/posters/poster_19.jpg', title: 'Vinland Saga' },
  { src: '/posters/poster_20.jpg', title: 'The Promised Neverland' },
  { src: '/posters/poster_21.jpg', title: 'Re Zero' },
  { src: '/posters/poster_22.jpg', title: 'Mob Psycho 100' },
  { src: '/posters/poster_23.jpg', title: 'Assassination Classroom' },
  { src: '/posters/poster_24.png', title: 'Your Lie in April' }
]

/**
 * Centralized config for SEASON by Ahnaf Tahmid
 * Zero punctuation marks or decorative symbols in all display copy
 */
export const WORLD_CONFIG = {
  brand: 'SEASON',
  creator: 'Ahnaf Tahmid',
  navItems: [
    { label: 'Origin', stage: 0 },
    { label: 'Portfolio', stage: 1 },
    { label: 'Vision', stage: 2 },
    { label: 'Anime Reel', stage: 3 },
    { label: 'Mula Anime', stage: 4 },
    { label: 'Next', stage: 5 }
  ],
  stageTones: ['ink', 'light', 'light', 'light', 'light', 'ink'] as const,
  /**
   * The exact 4 custom cards orbiting around the sunbeam portrait head at 90-degree symmetry:
   * - At rest (0): Portfolio (138 deg front-left) & Mula Anime (42 deg front-right) frame the face symmetrically
   *   while Selected Work (228 deg) & Mula AI (318 deg) glide softly behind the hair
   * - Scrolling orbits all 4 cards 312 deg cleanly around the head until Portfolio (138 + 312 = 450 = 90 deg)
   *   locks dead front-center and physically expands into Stage 1!
   */
  orbitCards: [
    {
      id: 'portfolio',
      label: 'Season Portfolio',
      image: '/scenes/orbit-card-portfolio.webp',
      targetStage: 1,
      baseAngle: 138,
      yOffset: 24
    },
    {
      id: 'selected',
      label: 'Selected Work',
      image: '/scenes/orbit-card-selected.webp',
      targetStage: 1,
      baseAngle: 228,
      yOffset: -34
    },
    {
      id: 'mula-ai',
      label: 'Mula AI',
      image: '/scenes/orbit-card-mula-ai.webp',
      targetStage: 4,
      baseAngle: 318,
      yOffset: -34
    },
    {
      id: 'mula-anime',
      label: 'Mula Anime',
      image: '/scenes/orbit-card-mula-anime.webp',
      targetStage: 3,
      baseAngle: 42,
      yOffset: 24
    }
  ] satisfies OrbitArtworkCard[]
}
