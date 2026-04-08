"use client"

import { Flame } from "lucide-react"

interface StreakDisplayProps {
  currentStreak: number
  longestStreak: number
  weekProgress: boolean[]
}

export function StreakDisplay({ currentStreak, longestStreak, weekProgress }: StreakDisplayProps) {
  const days = ["M", "T", "W", "T", "F", "S", "S"]

  return (
    <div className="rounded-2xl bg-background p-5 neu-raised">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl neu-inset">
            <Flame className="h-8 w-8 text-primary animate-float" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Current Streak</p>
            <p className="text-3xl font-bold text-foreground">{currentStreak} days</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Best</p>
          <p className="text-xl font-semibold text-accent">{longestStreak} days</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        {days.map((day, index) => (
          <div key={index} className="flex flex-col items-center gap-2">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                weekProgress[index]
                  ? "bg-primary text-primary-foreground neu-raised-sm"
                  : "neu-inset text-muted-foreground"
              }`}
            >
              {weekProgress[index] ? (
                <Flame className="h-5 w-5" />
              ) : (
                <span className="text-xs">{day}</span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">{day}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
