import React, { useEffect, useRef } from 'react'
import { useWorldStore } from '../../state/useWorldStore'

/**
 * SoundManager
 * Procedural Web Audio API soundscape for the Everest Portfolio:
 * 1. Altitude-Reactive Himalayan Wind (synthesized pink/brown noise with gust LFO)
 * 2. Adaptive Footsteps (gravel/stone crunch in valley -> compact snow/ice crunch at high altitude)
 * 3. Tibetan Singing Bowl / Monastery Meditation Chime (harmonic resonant sines)
 * 4. Summit Payoff Harmony
 *
 * 100% synthesized: zero external asset loading, zero network lag, runs offline.
 */
export const SoundManager: React.FC = () => {
  const altitude = useWorldStore((s) => s.altitude)
  const isMoving = useWorldStore((s) => s.isMoving)
  const isSprinting = useWorldStore((s) => s.isSprinting)
  const isGrounded = useWorldStore((s) => s.isGrounded)
  const currentStage = useWorldStore((s) => s.currentStage)
  const audioEnabled = useWorldStore((s) => s.audioEnabled)
  const audioVolume = useWorldStore((s) => s.audioVolume)
  const isAtSummit = useWorldStore((s) => s.isAtSummit)

  // Web Audio Context refs
  const audioCtxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)

  // Wind nodes
  const windGainRef = useRef<GainNode | null>(null)
  const windFilterRef = useRef<BiquadFilterNode | null>(null)

  // Footstep scheduling refs
  const lastFootstepTime = useRef<number>(0)
  const stepFootRef = useRef<boolean>(false) // alternating left/right foot pitch

  // Tibetan Singing Bowl timer ref
  const lastBowlTime = useRef<number>(0)
  const summitChimePlayed = useRef<boolean>(false)

  // Initialize AudioContext on first user gesture
  useEffect(() => {
    const initAudio = () => {
      if (audioCtxRef.current) {
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {})
        }
        return
      }

      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const ctx = new AudioCtx()
        audioCtxRef.current = ctx

        // Master Gain
        const master = ctx.createGain()
        master.gain.value = audioVolume * (audioEnabled ? 1 : 0)
        master.connect(ctx.destination)
        masterGainRef.current = master

        // Setup Wind Synthesizer
        setupWindSynth(ctx, master)
      } catch (err) {
        console.warn('Web Audio API not supported or initialized yet:', err)
      }
    }

    const events = ['mousedown', 'keydown', 'touchstart', 'click']
    events.forEach((evt) => window.addEventListener(evt, initAudio, { once: false, passive: true }))

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, initAudio))
    }
  }, [audioEnabled, audioVolume])

  // Setup Procedural Wind Synthesizer
  const setupWindSynth = (ctx: AudioContext, master: GainNode) => {
    // Generate 4-second pink noise buffer
    const bufferSize = ctx.sampleRate * 4
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08
      b6 = white * 0.115926
    }

    const whiteNoise = ctx.createBufferSource()
    whiteNoise.buffer = noiseBuffer
    whiteNoise.loop = true

    // Bandpass filter for wind howl frequency
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 450
    filter.Q.value = 1.4
    windFilterRef.current = filter

    // Wind Gain node
    const windGain = ctx.createGain()
    windGain.gain.value = 0.12
    windGainRef.current = windGain

    // Dynamic gust LFO: modulates wind filter frequency to create realistic surging gusts
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.18 // slow undulating mountain breeze
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 180
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()

    whiteNoise.connect(filter)
    filter.connect(windGain)
    windGain.connect(master)
    whiteNoise.start()
  }

  // Update Master Gain when volume / mute changes
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const targetGain = audioEnabled ? audioVolume : 0
      masterGainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.05)
    }
  }, [audioEnabled, audioVolume])

  // Update Wind Characteristics with Altitude & Stage
  useEffect(() => {
    if (!audioCtxRef.current || !windGainRef.current || !windFilterRef.current) return

    const now = audioCtxRef.current.currentTime
    // Altitude progression from Lukla (2860m) to Summit (8848.86m)
    const altRatio = Math.max(0, Math.min(1, (altitude - 2860) / (8848.86 - 2860)))

    // Wind frequency opens up into screaming high-altitude gale
    const baseFreq = 380 + altRatio * 1100 + (isSprinting ? 200 : 0)
    windFilterRef.current.frequency.setTargetAtTime(baseFreq, now, 0.4)

    // Wind volume increases with altitude and storm intensity
    const windStrength = currentStage.weather.windSpeed
    const targetWindGain = 0.08 + altRatio * 0.32 + windStrength * 0.12 + (isSprinting ? 0.06 : 0)
    windGainRef.current.gain.setTargetAtTime(targetWindGain, now, 0.3)
  }, [altitude, currentStage, isSprinting])

  // Footstep Sound Generator: triggered on stride cadence
  useEffect(() => {
    if (!isMoving || !isGrounded || !audioCtxRef.current || !masterGainRef.current) return

    const ctx = audioCtxRef.current
    const stepInterval = isSprinting ? 260 : 440 // ms between footsteps

    const intervalId = setInterval(() => {
      if (Date.now() - lastFootstepTime.current < stepInterval * 0.8) return
      lastFootstepTime.current = Date.now()

      stepFootRef.current = !stepFootRef.current
      playFootstepSound(ctx, masterGainRef.current!, altitude, stepFootRef.current, isSprinting)
    }, 50)

    return () => clearInterval(intervalId)
  }, [isMoving, isGrounded, isSprinting, altitude])

  // Synthesize single footstep: gravel in lower valley vs crisp snow at high altitude
  const playFootstepSound = (
    ctx: AudioContext,
    destination: AudioNode,
    currAltitude: number,
    isRightFoot: boolean,
    sprint: boolean
  ) => {
    const now = ctx.currentTime
    const isSnow = currAltitude >= 3800 // Snow from Tengboche and above

    // Short noise burst for surface friction
    const bufferSize = Math.floor(ctx.sampleRate * (isSnow ? 0.08 : 0.05))
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35))
    }

    const noiseSource = ctx.createBufferSource()
    noiseSource.buffer = noiseBuffer

    const noiseFilter = ctx.createBiquadFilter()
    const stepGain = ctx.createGain()

    if (isSnow) {
      // High-altitude crisp snow crunch: bandpass at ~2,200 Hz
      noiseFilter.type = 'bandpass'
      noiseFilter.frequency.value = (isRightFoot ? 2100 : 2350) + (sprint ? 200 : 0)
      noiseFilter.Q.value = 1.8

      stepGain.gain.setValueAtTime(0.24, now)
      stepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
    } else {
      // Valley gravel crunch: lower bandpass ~850 Hz + low thud
      noiseFilter.type = 'bandpass'
      noiseFilter.frequency.value = (isRightFoot ? 850 : 950) + (sprint ? 120 : 0)
      noiseFilter.Q.value = 1.2

      stepGain.gain.setValueAtTime(0.18, now)
      stepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)

      // Add low impact thud for solid ground
      const thud = ctx.createOscillator()
      const thudGain = ctx.createGain()
      thud.type = 'sine'
      thud.frequency.setValueAtTime(isRightFoot ? 85 : 92, now)
      thud.frequency.exponentialRampToValueAtTime(35, now + 0.04)

      thudGain.gain.setValueAtTime(0.22, now)
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)

      thud.connect(thudGain)
      thudGain.connect(destination)
      thud.start(now)
      thud.stop(now + 0.05)
    }

    noiseSource.connect(noiseFilter)
    noiseFilter.connect(stepGain)
    stepGain.connect(destination)

    noiseSource.start(now)
    noiseSource.stop(now + (isSnow ? 0.09 : 0.06))
  }

  // Tibetan Singing Bowl Harmonic Chime: played at spiritual landmarks (Tengboche)
  useEffect(() => {
    if (!audioCtxRef.current || !masterGainRef.current) return
    const isMonasteryStage = currentStage.id === 'tengboche' || currentStage.id === 'namche-bazaar'
    if (!isMonasteryStage) return

    const now = Date.now()
    if (now - lastBowlTime.current > 24000) {
      lastBowlTime.current = now
      playTibetanSingingBowl(audioCtxRef.current, masterGainRef.current)
    }
  }, [currentStage])

  // Summit Triumphant Chime
  useEffect(() => {
    if (isAtSummit && !summitChimePlayed.current && audioCtxRef.current && masterGainRef.current) {
      summitChimePlayed.current = true
      playSummitChime(audioCtxRef.current, masterGainRef.current)
    } else if (!isAtSummit) {
      summitChimePlayed.current = false
    }
  }, [isAtSummit])

  // Synthesize Tibetan Singing Bowl (meditative harmonic resonance with long tail)
  const playTibetanSingingBowl = (ctx: AudioContext, destination: AudioNode) => {
    const now = ctx.currentTime
    const fundamental = 216 // A3 natural harmonic

    // Harmonic ratios for authentic singing bowl: fundamental, 2.7x, 5.2x
    const harmonics = [
      { freq: fundamental, gain: 0.22, decay: 5.5 },
      { freq: fundamental * 2.76, gain: 0.14, decay: 4.8 },
      { freq: fundamental * 5.4, gain: 0.07, decay: 3.6 },
      { freq: fundamental * 1.015, gain: 0.12, decay: 5.0 }, // slight beating detune
    ]

    harmonics.forEach(({ freq, gain, decay }) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)

      g.gain.setValueAtTime(0.001, now)
      g.gain.linearRampToValueAtTime(gain, now + 0.06) // soft mallet attack
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay)

      osc.connect(g)
      g.connect(destination)

      osc.start(now)
      osc.stop(now + decay)
    })
  }

  // Summit Chime: warm dawn chord (D Major 9th)
  const playSummitChime = (ctx: AudioContext, destination: AudioNode) => {
    const now = ctx.currentTime
    const notes = [293.66, 369.99, 440.0, 554.37, 659.25] // D4, F#4, A4, C#5, E5

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.14)

      const start = now + idx * 0.14
      g.gain.setValueAtTime(0.001, start)
      g.gain.linearRampToValueAtTime(0.18, start + 0.12)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 5.0)

      osc.connect(g)
      g.connect(destination)

      osc.start(start)
      osc.stop(start + 5.2)
    })
  }

  return null // Audio is synthesized directly via Web Audio API
}
