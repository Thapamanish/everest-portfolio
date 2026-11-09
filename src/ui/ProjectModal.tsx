import { useEffect } from 'react'
import {
  X,
  ExternalLink,
  Code2,
  Sparkles,
  Mountain,
  CheckCircle2,
  Compass,
} from 'lucide-react'
import { useWorldStore } from '../state/useWorldStore'

export const ProjectModal: React.FC = () => {
  const activeProject = useWorldStore((s) => s.activeProject)
  const setActiveProject = useWorldStore((s) => s.setActiveProject)
  const nearbyProject = useWorldStore((s) => s.nearbyProject)
  const setActiveDialog = useWorldStore((s) => s.setActiveDialog)

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeProject) {
        setActiveProject(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeProject, setActiveProject])

  const handleAskGuide = () => {
    if (!activeProject) return
    const project = activeProject
    setActiveProject(null)
    setActiveDialog({
      title: `Guide Tenzing • Insights on "${project.title}"`,
      text: `Namaste! Manish built ${project.title} as part of the ${project.stageId.toUpperCase()} milestone (~${project.altitude}m).\n\n"${project.story}"\n\nKey takeaway: In high-altitude engineering just like on the mountain, every line of code must pull its own weight.`,
      stageId: project.stageId,
    })
  }

  return (
    <>
      {/* Floating Proximity Prompt when walking near a project shrine */}
      {nearbyProject && !activeProject && (
        <div className="proximity-prompt-wrap">
          <div
            className="proximity-prompt-card"
            onClick={() => setActiveProject(nearbyProject)}
          >
            <div className="key-badge">E</div>
            <div>
              <div className="prompt-action">INSPECT EXPEDITION WORK</div>
              <div className="prompt-title">
                {nearbyProject.title}{' '}
                <span className="prompt-cat">({nearbyProject.category})</span>
              </div>
            </div>
            <div className="prompt-alt">
              <Mountain className="w-3.5 h-3.5 text-amber-400" />
              <span>{nearbyProject.altitude} m</span>
            </div>
          </div>
        </div>
      )}

      {/* Full Project Detail Modal */}
      {activeProject && (
        <div className="project-modal-backdrop" onClick={() => setActiveProject(null)}>
          <div
            className="project-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <header className="project-modal-header">
              <div>
                <div className="project-stage-meta">
                  <span className="project-alt-pill">
                    <Mountain className="w-3.5 h-3.5" />
                    {activeProject.altitude.toLocaleString()} m ALTITUDE
                  </span>
                  <span className="project-cat-pill">{activeProject.category}</span>
                </div>
                <h2 className="project-title">{activeProject.title}</h2>
                <p className="project-subtitle">{activeProject.subtitle}</p>
              </div>

              <button
                className="project-close-btn"
                onClick={() => setActiveProject(null)}
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            {/* Modal Body */}
            <div className="project-modal-body">
              {/* Mountain Story Card */}
              <div className="project-story-box">
                <div className="story-badge">
                  <Compass className="w-4 h-4 text-amber-400" />
                  <span>The Expedition Story</span>
                </div>
                <p className="story-text">{activeProject.story}</p>
              </div>

              {/* Summary */}
              <div className="project-section">
                <h4 className="section-label">OVERVIEW</h4>
                <p className="section-body">{activeProject.summary}</p>
              </div>

              {/* Metrics Grid */}
              {activeProject.metrics && activeProject.metrics.length > 0 && (
                <div className="project-section">
                  <h4 className="section-label">KEY BENCHMARKS & METRICS</h4>
                  <div className="metrics-grid">
                    {activeProject.metrics.map((m, idx) => (
                      <div key={idx} className="metric-card">
                        <div className="metric-val">{m.value}</div>
                        <div className="metric-lbl">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Highlights */}
              <div className="project-section">
                <h4 className="section-label">ENGINEERING HIGHLIGHTS</h4>
                <div className="highlights-list">
                  {activeProject.keyHighlights.map((hl, idx) => (
                    <div key={idx} className="highlight-item">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack */}
              <div className="project-section">
                <h4 className="section-label">TECHNOLOGIES & TOOLS</h4>
                <div className="tech-tags">
                  {activeProject.technologies.map((t, idx) => (
                    <span key={idx} className="tech-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <footer className="project-modal-footer">
              <button
                className="guide-ask-btn"
                onClick={handleAskGuide}
                title="Ask Sherpa Tenzing for story insights"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Ask Guide Tenzing</span>
              </button>

              <div className="footer-links">
                {activeProject.links?.github && (
                  <a
                    href={activeProject.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="action-link-btn"
                  >
                    <Code2 className="w-4 h-4" />
                    <span>View Repository</span>
                  </a>
                )}
                {activeProject.links?.live && (
                  <a
                    href={activeProject.links.live}
                    target="_blank"
                    rel="noreferrer"
                    className="action-link-btn primary"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Launch Live Site</span>
                  </a>
                )}
              </div>
            </footer>
          </div>
        </div>
      )}
    </>
  )
}
