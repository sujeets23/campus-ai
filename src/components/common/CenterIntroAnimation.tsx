import { useState, useEffect } from 'react'
import { Sparkles } from 'lucide-react'

export function CenterIntroAnimation() {
  const [visible, setVisible] = useState(true)
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    const hasPlayed = sessionStorage.getItem('campusai_intro_played')
    if (hasPlayed) {
      setVisible(false)
      return
    }

    const timer1 = setTimeout(() => {
      setFadeOut(true)
    }, 900)

    const timer2 = setTimeout(() => {
      setVisible(false)
      sessionStorage.setItem('campusai_intro_played', 'true')
    }, 1400)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      onClick={() => setVisible(false)}
      className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Crisp Monochrome Center Aperture Core */}
      <div className="relative flex items-center justify-center">
        <div className="relative z-10 p-6 rounded-3xl bg-neutral-900 border border-neutral-700 shadow-2xl flex flex-col items-center gap-3 animate-center-scale">
          <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="text-center">
            <span className="text-base font-extrabold tracking-tight text-white block font-mono">
              CAMPUS.AI
            </span>
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block mt-0.5">
              High-Contrast System Initialized
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
