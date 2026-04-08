"use client"

import { useEffect, useState } from "react"
import { Star, Sparkles, Volume2, VolumeX, X } from "lucide-react"

interface RewardModalProps {
  isOpen: boolean
  onClose: () => void
  xpEarned: number
  missionTitle: string
}

export function RewardModal({ isOpen, onClose, xpEarned, missionTitle }: RewardModalProps) {
  const [confetti, setConfetti] = useState<
    Array<{ id: number; left: number; delay: number; color: string; size: number; radius: number }>
  >([])
  const [headline, setHeadline] = useState("Mission Complete!")
  const [subline, setSubline] = useState("You absolute legend.")
  const [soundEnabled, setSoundEnabled] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const stored = window.localStorage.getItem("absurd.sound")
    setSoundEnabled(stored === "1")
  }, [isOpen])

  const playPop = async () => {
    try {
      const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext | undefined
      if (!AudioCtx) return

      const ctx = new AudioCtx()
      const o = ctx.createOscillator()
      const g = ctx.createGain()

      o.type = "triangle"
      o.frequency.setValueAtTime(520, ctx.currentTime)
      o.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.10)

      g.gain.setValueAtTime(0.0001, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14)

      o.connect(g)
      g.connect(ctx.destination)
      o.start()
      o.stop(ctx.currentTime + 0.16)

      await new Promise((r) => setTimeout(r, 180))
      await ctx.close()
    } catch {
      // ignore (autoplay restrictions, etc.)
    }
  }

  useEffect(() => {
    if (!isOpen) return

    const messages = [
      { headline: "Mission Complete!", subline: "Reality is proud of you. Probably." },
      { headline: "Absurdity Achieved!", subline: "Your XP just did a little happy dance." },
      { headline: "Chaos Rewarded!", subline: "Officially one step weirder." },
      { headline: "Task Vanquished!", subline: "Gremlins: defeated. For now." },
      { headline: "You Did The Thing!", subline: "Somewhere, a plant is applauding." },
    ]
    const pick = messages[Math.floor(Math.random() * messages.length)] ?? messages[0]
    setHeadline(pick.headline)
    setSubline(pick.subline)

    const colors = [
      "oklch(0.68 0.18 25)",
      "oklch(0.72 0.12 180)",
      "oklch(0.78 0.12 90)",
      "oklch(0.75 0.15 280)",
      "oklch(0.65 0.15 320)",
    ]
    const newConfetti = Array.from({ length: 44 }, (_, i) => {
      const size = 6 + Math.random() * 10
      const isSquare = Math.random() > 0.62
      return {
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.55,
        size,
        radius: isSquare ? 4 : 999,
        color: colors[Math.floor(Math.random() * colors.length)] ?? colors[0]!,
      }
    })
    setConfetti(newConfetti)

    if (soundEnabled) {
      void playPop()
    }
  }, [isOpen, soundEnabled])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Confetti */}
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            ["--size" as any]: `${piece.size}px`,
            ["--radius" as any]: `${piece.radius}px`,
          }}
        />
      ))}

      {/* Modal */}
      <div className="relative z-10 w-full max-w-sm rounded-3xl bg-background p-8 text-center neu-raised reward-modal-pop">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl neu-btn text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 animate-pulse-glow">
          <Star className="h-12 w-12 text-primary fill-primary" />
        </div>

        <div className="mb-2 flex items-center justify-center gap-2">
          <Sparkles className="h-5 w-5 text-chart-4" />
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">{headline}</h2>
          <Sparkles className="h-5 w-5 text-chart-4" />
        </div>

        <p className="text-sm text-muted-foreground mb-2">{subline}</p>
        <p className="mb-5 text-muted-foreground">{missionTitle}</p>

        <div className="mb-6 rounded-2xl bg-background p-6 neu-inset">
          <p className="text-sm text-muted-foreground mb-1">You earned</p>
          <p className="text-4xl font-bold text-primary">+{xpEarned} XP</p>
        </div>

        <div className="mb-4 flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled
              setSoundEnabled(next)
              window.localStorage.setItem("absurd.sound", next ? "1" : "0")
              if (next) void playPop()
            }}
            className="flex items-center gap-2 rounded-xl bg-background px-4 py-2 text-sm font-medium text-muted-foreground neu-btn active:scale-95 transition-transform"
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            Sound {soundEnabled ? "on" : "off"}
          </button>
        </div>

        <button
          onClick={() => {
            if (soundEnabled) void playPop()
            onClose()
          }}
          className="w-full rounded-xl bg-primary py-4 text-lg font-semibold text-primary-foreground neu-btn active:scale-95 transition-transform"
        >
          Awesome!
        </button>
      </div>
    </div>
  )
}
