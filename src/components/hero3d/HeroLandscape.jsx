import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import LandscapeFallback from './LandscapeFallback.jsx'
import './HeroLandscape.css'

const LandscapeScene = lazy(() => import('./LandscapeScene.jsx'))

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <LandscapeFallback /> : this.props.children
  }
}

/** The parent defines the height; all of the scene is decorative. */
export default function HeroLandscape({ paused = false, mode = 'suelo' }) {
  const container = useRef(null)
  const reduced = useReducedMotion()
  const [webgl] = useState(supportsWebGL)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [foreground, setForeground] = useState(() => !import.meta.env.SSR && !document.hidden)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const node = container.current
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true)
        preload.disconnect()
      }
    }, { rootMargin: '200px' })
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    const onVisibility = () => setForeground(!document.hidden)
    preload.observe(node)
    observer.observe(node)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      preload.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div className="hero-landscape" ref={container} aria-hidden="true">
      <div className="hero-landscape-glow" />
      {near && webgl && !failed ? (
        <SceneBoundary>
          <Suspense fallback={<LandscapeFallback />}>
            <LandscapeScene
              mode={mode}
              active={visible && foreground && !paused && !reduced}
              onContextLost={() => setFailed(true)}
            />
          </Suspense>
        </SceneBoundary>
      ) : <LandscapeFallback />}
    </div>
  )
}
