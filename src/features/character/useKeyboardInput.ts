import { useEffect, useRef } from 'react'

export interface KeyboardState {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  sprint: boolean
  jump: boolean
}

export function useKeyboardInput() {
  const inputRef = useRef<KeyboardState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
  })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid intercepting if an input/textarea is focused
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputRef.current.forward = true
          break
        case 'KeyS':
        case 'ArrowDown':
          inputRef.current.backward = true
          break
        case 'KeyA':
        case 'ArrowLeft':
          inputRef.current.left = true
          break
        case 'KeyD':
        case 'ArrowRight':
          inputRef.current.right = true
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          inputRef.current.sprint = true
          break
        case 'Space':
          inputRef.current.jump = true
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputRef.current.forward = false
          break
        case 'KeyS':
        case 'ArrowDown':
          inputRef.current.backward = false
          break
        case 'KeyA':
        case 'ArrowLeft':
          inputRef.current.left = false
          break
        case 'KeyD':
        case 'ArrowRight':
          inputRef.current.right = false
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          inputRef.current.sprint = false
          break
        case 'Space':
          inputRef.current.jump = false
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  return inputRef
}
