"use client"

import { useState } from "react"
import { Check, Clock, Zap, ExternalLink } from "lucide-react"

interface MissionCardProps {
  title: string
  description: string
  xp: number
  timeLeft?: string
  difficulty: "easy" | "medium" | "hard"
  isCompleted?: boolean
  onComplete?: () => void
  externalLink?: string
}

function hashString(input: string) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function pickMissionEmoji(title: string, description: string) {
  const t = `${title} ${description}`.toLowerCase()
  if (t.includes("plant")) return "🌿"
  if (t.includes("wikipedia") || t.includes("fact")) return "📚"
  if (t.includes("draw") || t.includes("blindfold")) return "🎨"
  if (t.includes("internet") || t.includes("website")) return "🕸️"
  if (t.includes("reorganize") || t.includes("color")) return "🌈"
  if (t.includes("photobomb") || t.includes("photo")) return "📸"
  if (t.includes("commute") || t.includes("documentary") || t.includes("narrate")) return "🎙️"
  if (t.includes("compliment") || t.includes("stranger")) return "💬"
  if (t.includes("cloud")) return "☁️"
  if (t.includes("backwards")) return "🔄"
  if (t.includes("walk")) return "🚶"
  return "🎲"
}

export function MissionCard({
  title,
  description,
  xp,
  timeLeft,
  difficulty,
  isCompleted = false,
  onComplete,
  externalLink
}: MissionCardProps) {
  const [completed, setCompleted] = useState(isCompleted)
  const [animating, setAnimating] = useState(false)
  const [emojiBump, setEmojiBump] = useState(0)

  const difficultyColors = {
    easy: "text-accent",
    medium: "text-chart-4",
    hard: "text-primary"
  }

  const seed = hashString(`${title}|${xp}|${difficulty}`)
  const tilt = (((seed % 7) - 3) * 0.45) // ~[-1.35deg..+1.35deg]
  const variant = seed % 3
  const emoji = pickMissionEmoji(title, description)

  const handleComplete = () => {
    if (completed) return
    setAnimating(true)
    setEmojiBump((n) => n + 1)
    setTimeout(() => {
      setCompleted(true)
      setAnimating(false)
      onComplete?.()
    }, 500)
  }

  return (
    <div
      className={`mission-card relative rounded-2xl bg-background p-5 transition-all duration-300 ${
        completed ? "neu-inset opacity-60" : animating ? "animate-pulse-glow" : "neu-raised"
      } ${!completed ? "hover:brightness-[1.02]" : ""} ${
        variant === 0 ? "ring-1 ring-primary/5" : variant === 1 ? "ring-1 ring-accent/5" : "ring-1 ring-foreground/5"
      }`}
      style={{ ["--tilt" as any]: `${tilt}deg` }}
    >
      {completed && (
        <div className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-foreground animate-bounce-in">
          <Check className="h-5 w-5" />
        </div>
      )}
      
      <div className="flex items-start gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl neu-raised-sm ${completed ? "bg-muted" : "bg-background"}`}>
          <span
            key={`${emojiBump}-${emoji}-${completed ? "done" : "todo"}`}
            className={`mission-emoji ${!completed ? "mission-emoji-pop" : ""}`}
            aria-hidden="true"
          >
            {emoji}
          </span>
        </div>
        
        <div className="flex-1">
          <h3
            className={`text-[1.02rem] font-extrabold tracking-tight text-foreground ${
              completed ? "line-through opacity-50" : ""
            }`}
          >
            {title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            +{xp} XP
          </span>
          {timeLeft && !completed && (
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {timeLeft}
            </span>
          )}
        </div>

        {!completed && (
          <div className="flex gap-2">
            {externalLink && (
              <a
                href={externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-xl bg-primary/10 px-3 py-2 text-sm font-medium text-primary neu-btn active:scale-95 hover:scale-[1.01] transition-transform"
              >
                <ExternalLink className="h-4 w-4" />
                Open
              </a>
            )}
            <button
              onClick={handleComplete}
              className="rounded-xl bg-background px-4 py-2 text-sm font-medium text-foreground neu-btn active:scale-95 hover:scale-[1.01] transition-transform"
            >
              Complete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
