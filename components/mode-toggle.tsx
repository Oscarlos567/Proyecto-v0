"use client"

import { Home, TreePine } from "lucide-react"
import { useEffect, useState } from "react"

interface ModeToggleProps {
  mode: "indoor" | "outdoor"
  onModeChange: (mode: "indoor" | "outdoor") => void
  switchTick?: number
}

export function ModeToggle({ mode, onModeChange, switchTick }: ModeToggleProps) {
  const [bump, setBump] = useState(0)

  useEffect(() => {
    if (!switchTick) return
    setBump((b) => b + 1)
  }, [switchTick])

  return (
    <div className="rounded-2xl bg-background p-2 neu-raised">
      <div className="flex gap-2">
        <button
          onClick={() => onModeChange("indoor")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 transition-all ${
            mode === "indoor"
              ? "neu-pressed bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <span
            key={`indoor-${bump}-${mode}`}
            className={`mode-emoji ${mode === "indoor" ? "is-active" : ""}`}
            aria-hidden="true"
          >
            🏠
          </span>
          <Home className="h-5 w-5" />
          <span className="font-medium">Stay at home</span>
        </button>
        <button
          onClick={() => onModeChange("outdoor")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 transition-all ${
            mode === "outdoor"
              ? "neu-pressed bg-accent/10 text-accent"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <span
            key={`outdoor-${bump}-${mode}`}
            className={`mode-emoji ${mode === "outdoor" ? "is-active" : ""}`}
            aria-hidden="true"
          >
            🌲
          </span>
          <TreePine className="h-5 w-5" />
          <span className="font-medium">Go outside</span>
        </button>
      </div>
    </div>
  )
}
