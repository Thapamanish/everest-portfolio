export interface ProjectData {
  id: string
  stageId: string
  title: string
  subtitle: string
  altitude: number
  category: 'Systems' | 'Web Engineering' | 'Distributed Architecture' | 'Graphics & 3D' | 'AI & Tools'
  featured: boolean
  summary: string
  story: string
  technologies: string[]
  metrics?: { label: string; value: string }[]
  keyHighlights: string[]
  links?: {
    github?: string
    live?: string
    article?: string
  }
  // World placement along expedition trail
  worldPlacement: {
    stageId: string
    xOffset: number // offset from trail centerline
    zOffset: number // offset along Z from stage worldZ
  }
}
