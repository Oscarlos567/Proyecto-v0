"use client"

import { Home, Trophy, User, Compass, Settings } from "lucide-react"

interface BottomNavProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: "home", icon: Home, label: "Home" },
    { id: "explore", icon: Compass, label: "Explore" },
    { id: "leaderboard", icon: Trophy, label: "Ranks" },
    { id: "profile", icon: User, label: "Profile" },
    { id: "settings", icon: Settings, label: "Links" }
  ]

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeTab),
  )

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 pt-2">
      <div className="mx-auto max-w-md rounded-2xl p-2 neu-raised premium-surface">
        <div className="relative flex items-center justify-around">
          {/* sliding active indicator */}
          <div
            className="pointer-events-none absolute inset-y-1 rounded-xl bg-primary/10 shadow-[0_18px_55px_rgba(0,0,0,0.08)] transition-transform duration-300"
            style={{
              width: `calc((100% - 0.5rem) / ${tabs.length})`,
              transform: `translate3d(calc(${activeIndex} * 100%), 0, 0)`,
              marginLeft: "0.25rem",
            }}
          />
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center gap-1 rounded-xl px-4 py-2 premium-interactive ${
                  isActive
                    ? "neu-pressed text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`h-6 w-6 ${isActive ? "nav-active-pip" : ""}`} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
