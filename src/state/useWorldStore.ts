import { create } from 'zustand'
import { STAGES, type StageInfo } from '../content/stages'
import { type ProjectData } from '../content/projects/types'

interface WorldState {
  // Player state
  playerPosition: [number, number, number]
  altitude: number
  isSprinting: boolean
  isMoving: boolean
  isGrounded: boolean
  compassHeading: number // 0 to 360 degrees

  // Stage progression
  currentStageIndex: number
  currentStage: StageInfo

  // Weather / Environment (interpolated)
  fogDensity: number
  fogColor: string
  windSpeed: number
  snowIntensity: number
  sunColor: string
  sunIntensity: number

  // Teleportation & Checkpoints
  teleportTarget: [number, number, number] | null

  // UI state
  showHUD: boolean
  showQuickTravel: boolean
  activeDialog: { title: string; text: string; stageId?: string } | null
  activeProject: ProjectData | null
  nearbyProject: ProjectData | null
  fps: number

  // Visual Polish & Summit Horizon Features
  headlampOn: boolean
  isAtSummit: boolean
  showSummitCelebration: boolean
  cinematicOrbit: boolean

  // Audio System
  audioEnabled: boolean
  audioVolume: number

  // Actions
  updatePlayerState: (pos: [number, number, number], isMoving: boolean, isSprinting: boolean, isGrounded: boolean, heading?: number) => void
  teleportToStage: (stageIndex: number) => void
  clearTeleport: () => void
  setShowQuickTravel: (show: boolean) => void
  setActiveDialog: (dialog: { title: string; text: string; stageId?: string } | null) => void
  setActiveProject: (project: ProjectData | null) => void
  setNearbyProject: (project: ProjectData | null) => void
  setFPS: (fps: number) => void
  toggleHeadlamp: () => void
  setShowSummitCelebration: (show: boolean) => void
  setCinematicOrbit: (orbit: boolean) => void
  toggleAudio: () => void
  setAudioVolume: (volume: number) => void
}

const firstStage = STAGES[0]
const lastStage = STAGES[STAGES.length - 1]

export const useWorldStore = create<WorldState>((set, get) => ({
  playerPosition: [0, firstStage.targetY + 2, firstStage.worldZ],
  altitude: firstStage.altitude,
  isSprinting: false,
  isMoving: false,
  isGrounded: true,
  compassHeading: 0,

  currentStageIndex: 0,
  currentStage: firstStage,

  fogDensity: firstStage.weather.fogDensity,
  fogColor: firstStage.weather.fogColor,
  windSpeed: firstStage.weather.windSpeed,
  snowIntensity: firstStage.weather.snowIntensity,
  sunColor: firstStage.weather.sunColor,
  sunIntensity: firstStage.weather.sunIntensity,

  teleportTarget: null,

  showHUD: true,
  showQuickTravel: false,
  activeDialog: null,
  activeProject: null,
  nearbyProject: null,
  fps: 60,

  headlampOn: false,
  isAtSummit: false,
  showSummitCelebration: false,
  cinematicOrbit: false,

  audioEnabled: true,
  audioVolume: 0.65,

  updatePlayerState: (pos, isMoving, isSprinting, isGrounded, heading = 0) => {
    const [, , z] = pos
    // Calculate fractional progression along Z trail (from Lukla Z=40 to Summit Z=-650)
    const startZ = firstStage.worldZ
    const endZ = lastStage.worldZ
    const progress = Math.max(0, Math.min(1, (startZ - z) / (startZ - endZ)))
    const altitude = Math.round(firstStage.altitude + progress * (lastStage.altitude - firstStage.altitude))

    // Summit detection
    const isAtSummit = z <= -638 || altitude >= 8840
    const prev = get()
    const wasAtSummit = prev.isAtSummit

    // Determine closest stage
    let closestIndex = 0
    let minDiff = Infinity
    for (let i = 0; i < STAGES.length; i++) {
      const diff = Math.abs(STAGES[i].worldZ - z)
      if (diff < minDiff) {
        minDiff = diff
        closestIndex = i
      }
    }

    const currentStage = STAGES[closestIndex]
    const stageWeather = currentStage.weather
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    set({
      playerPosition: pos,
      altitude,
      isMoving,
      isSprinting,
      isGrounded,
      compassHeading: heading,
      currentStageIndex: closestIndex,
      currentStage,
      isAtSummit,
      showSummitCelebration: isAtSummit && !wasAtSummit ? true : prev.showSummitCelebration,
      fogDensity: lerp(prev.fogDensity, stageWeather.fogDensity, 0.05),
      windSpeed: lerp(prev.windSpeed, stageWeather.windSpeed, 0.05),
      snowIntensity: lerp(prev.snowIntensity, stageWeather.snowIntensity, 0.05),
      sunIntensity: lerp(prev.sunIntensity, stageWeather.sunIntensity, 0.05),
      fogColor: stageWeather.fogColor,
      sunColor: stageWeather.sunColor,
    })
  },

  teleportToStage: (index: number) => {
    const stage = STAGES[index]
    if (!stage) return
    set({
      teleportTarget: [0, stage.targetY + 2.5, stage.worldZ],
      currentStageIndex: index,
      currentStage: stage,
      showQuickTravel: false,
    })
  },

  clearTeleport: () => set({ teleportTarget: null }),

  setShowQuickTravel: (show: boolean) => set({ showQuickTravel: show }),

  setActiveDialog: (dialog) => set({ activeDialog: dialog }),

  setActiveProject: (project: ProjectData | null) => set({ activeProject: project }),

  setNearbyProject: (project: ProjectData | null) => set({ nearbyProject: project }),

  setFPS: (fps: number) => set({ fps }),

  toggleHeadlamp: () => set((s) => ({ headlampOn: !s.headlampOn })),

  setShowSummitCelebration: (show: boolean) => set({ showSummitCelebration: show }),

  setCinematicOrbit: (orbit: boolean) => set({ cinematicOrbit: orbit }),

  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),

  setAudioVolume: (volume: number) => set({ audioVolume: Math.max(0, Math.min(1, volume)) }),
}))
