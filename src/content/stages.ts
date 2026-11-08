export interface StageInfo {
  id: string
  name: string
  nepaliName: string
  altitude: number // real world meters
  role: string
  summary: string
  worldZ: number // position along the main trail (Z axis runs from 0 to -1200 or similar)
  targetY: number // elevation in Three.js world units
  weather: {
    sunColor: string
    sunIntensity: number
    sunPosition: [number, number, number]
    fogColor: string
    fogDensity: number
    snowIntensity: number // 0 to 1
    windSpeed: number
    skyTurbidity: number
    skyRayleigh: number
  }
}

export const STAGES: StageInfo[] = [
  {
    id: 'lukla',
    name: 'Lukla',
    nepaliName: 'लुक्ला',
    altitude: 2860,
    role: 'Origin & Foundations',
    summary: 'Where the journey begins. The mountain airstrip perched on the cliffside, marking the start of engineering curiosity and foundational craft.',
    worldZ: 40,
    targetY: 2,
    weather: {
      sunColor: '#fff5d6',
      sunIntensity: 2.2,
      sunPosition: [80, 60, 40],
      fogColor: '#b8d6f0',
      fogDensity: 0.003,
      snowIntensity: 0.0,
      windSpeed: 0.15,
      skyTurbidity: 3.5,
      skyRayleigh: 0.8,
    },
  },
  {
    id: 'namche-bazaar',
    name: 'Namche Bazaar',
    nepaliName: 'नाम्चे बजार',
    altitude: 3440,
    role: 'The Sherpa Capital & Community',
    summary: 'The bustling amphitheater in the mountains. Gathering ideas, collaborating with builders, and acclimatizing to scale.',
    worldZ: -40,
    targetY: 18,
    weather: {
      sunColor: '#fffae8',
      sunIntensity: 2.3,
      sunPosition: [70, 75, 30],
      fogColor: '#a9cce8',
      fogDensity: 0.004,
      snowIntensity: 0.05,
      windSpeed: 0.3,
      skyTurbidity: 2.8,
      skyRayleigh: 1.1,
    },
  },
  {
    id: 'tengboche',
    name: 'Tengboche',
    nepaliName: 'त्याङ्बोचे',
    altitude: 3867,
    role: 'The Ridge & Perspective',
    summary: 'The spiritual heart of the Khumbu beneath Ama Dablam. A place of reflection, system architecture, and long-range vision.',
    worldZ: -140,
    targetY: 38,
    weather: {
      sunColor: '#eef6ff',
      sunIntensity: 2.5,
      sunPosition: [60, 85, 20],
      fogColor: '#95bfe0',
      fogDensity: 0.005,
      snowIntensity: 0.2,
      windSpeed: 0.5,
      skyTurbidity: 2.0,
      skyRayleigh: 1.6,
    },
  },
  {
    id: 'base-camp',
    name: 'Everest Base Camp',
    nepaliName: 'सगरमाथा आधार शिविर',
    altitude: 5364,
    role: 'The Staging Ground',
    summary: 'The edge of the living world, sitting upon the Khumbu Glacier. Tents, yellow prayer flags, and preparation for heavy technical pushes.',
    worldZ: -260,
    targetY: 68,
    weather: {
      sunColor: '#e0f0ff',
      sunIntensity: 2.7,
      sunPosition: [40, 95, 10],
      fogColor: '#80a8cc',
      fogDensity: 0.008,
      snowIntensity: 0.5,
      windSpeed: 0.8,
      skyTurbidity: 1.2,
      skyRayleigh: 2.2,
    },
  },
  {
    id: 'khumbu-icefall',
    name: 'Khumbu Icefall',
    nepaliName: 'खुम्बु आइसफल',
    altitude: 5486,
    role: 'The Technical Crux',
    summary: 'Seracs, crevasses, and aluminum ladders. High-risk, high-precision engineering challenges solved under pressure.',
    worldZ: -380,
    targetY: 96,
    weather: {
      sunColor: '#d6ecff',
      sunIntensity: 2.8,
      sunPosition: [30, 90, 0],
      fogColor: '#6f9abb',
      fogDensity: 0.012,
      snowIntensity: 0.75,
      windSpeed: 1.1,
      skyTurbidity: 0.8,
      skyRayleigh: 2.8,
    },
  },
  {
    id: 'camp-iv',
    name: 'Camp IV (South Col)',
    nepaliName: 'चौथो शिविर',
    altitude: 7900,
    role: 'The Death Zone',
    summary: 'Thin air, gale-force winds, and pure focus. Minimalist, ultra-efficient execution where every byte and cycle counts.',
    worldZ: -510,
    targetY: 132,
    weather: {
      sunColor: '#cadfff',
      sunIntensity: 3.0,
      sunPosition: [20, 80, -20],
      fogColor: '#5c84a8',
      fogDensity: 0.015,
      snowIntensity: 0.9,
      windSpeed: 1.5,
      skyTurbidity: 0.4,
      skyRayleigh: 3.5,
    },
  },
  {
    id: 'summit',
    name: 'Everest Summit',
    nepaliName: 'सगरमाथा चुचुरो',
    altitude: 8848.86,
    role: 'The Horizon',
    summary: '8,848.86 meters. The golden morning light breaking over the curvature of the Earth. A panoramic perspective on what is next.',
    worldZ: -650,
    targetY: 175,
    weather: {
      sunColor: '#ffe7b3',
      sunIntensity: 3.5,
      sunPosition: [-30, 45, -100],
      fogColor: '#43698c',
      fogDensity: 0.003,
      snowIntensity: 0.35,
      windSpeed: 1.8,
      skyTurbidity: 0.2,
      skyRayleigh: 4.5,
    },
  },
]
