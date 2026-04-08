"use client"

import { useEffect, useMemo, useState } from "react"
import { Bell, Plus } from "lucide-react"
import { toast } from "sonner"
import { MissionCard } from "@/components/mission-card"
import { StreakDisplay } from "@/components/streak-display"
import { ProgressRing } from "@/components/progress-ring"
import { Leaderboard } from "@/components/leaderboard"
import { ProfileView } from "@/components/profile-view"
import { RewardModal } from "@/components/reward-modal"
import { BottomNav } from "@/components/bottom-nav"
import { ModeToggle } from "@/components/mode-toggle"
import { SettingsView, type AbsurdLink } from "@/components/settings-view"
import { useAppState } from "@/lib/app-state"

const leaderboardUsers = [
  { id: "1", name: "ChaosMaster", xp: 12450, rank: 1, streak: 45 },
  { id: "2", name: "SillyGoose", xp: 11200, rank: 2, streak: 38 },
  { id: "3", name: "WackyWanda", xp: 9800, rank: 3, streak: 29 },
  { id: "4", name: "You", xp: 8650, rank: 4, streak: 21, isCurrentUser: true },
  { id: "5", name: "FunkyMonkey", xp: 7200, rank: 5, streak: 18 }
]

const userProfile = {
  name: "Alex Johnson",
  username: "absurdAlex",
  level: 12,
  xp: 650,
  xpToNextLevel: 1000,
  totalMissions: 156,
  completedMissions: 142,
  currentStreak: 21,
  badges: [
    { id: "1", name: "First Step", icon: "target" },
    { id: "2", name: "Week Warrior", icon: "flame" },
    { id: "3", name: "Plant Whisperer", icon: "leaf" },
    { id: "4", name: "Social Butterfly", icon: "butterfly" },
    { id: "5", name: "Night Owl", icon: "moon" },
    { id: "6", name: "Early Bird", icon: "sun" }
  ]
}

const defaultAbsurdLinks: AbsurdLink[] = [
  {
    id: "1",
    title: "Random Wikipedia",
    url: "https://en.wikipedia.org/wiki/Special:Random",
    description: "Learn something completely random"
  },
  {
    id: "2",
    title: "Useless Web",
    url: "https://theuselessweb.com",
    description: "Discover weird websites"
  },
  {
    id: "3",
    title: "Random Street View",
    url: "https://randomstreetview.com",
    description: "Teleport anywhere on Earth"
  }
]

export default function AbsurdMissionsApp() {
  const { state, dispatch, level, xpToNextLevel } = useAppState()
  const [activeTab, setActiveTab] = useState("home")
  const [tabSwitchTick, setTabSwitchTick] = useState(0)
  const [modeSwitchTick, setModeSwitchTick] = useState(0)
  const [isModeSwitching, setIsModeSwitching] = useState(false)
  const [greeting, setGreeting] = useState("Good morning,")
  const [vibe, setVibe] = useState("Today’s vibe: mildly unhinged.")
  const [name] = useState("Alex")
  const [easterClicks, setEasterClicks] = useState(0)
  const [showReward, setShowReward] = useState(false)
  const [rewardData, setRewardData] = useState({ xp: 0, title: "" })
  const [absurdLinks, setAbsurdLinks] = useState<AbsurdLink[]>(defaultAbsurdLinks)
  const userProfileLive = useMemo(
    () => ({
      ...userProfile,
      level,
      xp: state.totalXp,
      xpToNextLevel,
      completedMissions: state.totalMissionsCompleted,
      currentStreak: state.currentStreak,
    }),
    [level, state.currentStreak, state.totalMissionsCompleted, state.totalXp, xpToNextLevel],
  )

  const mode = state.mode

  const currentMissions = useMemo(() => {
    const base = state.missionsByMode[mode] ?? []
    if (mode !== "indoor") return base

    // Rotate in user links for extra absurd browsing.
    return base.map((mission, index) => {
      if (mission.externalLink && absurdLinks.length > 0) {
        const linkIndex = index % absurdLinks.length
        return { ...mission, externalLink: absurdLinks[linkIndex]?.url || mission.externalLink }
      }
      return mission
    })
  }, [absurdLinks, mode, state.missionsByMode])

  const weekProgress = [false, false, false, false, false, false, false]
  const completedInMode = currentMissions.filter((m) => !!state.completedMissionIds[m.id]).length
  const dailyProgress = (completedInMode / currentMissions.length) * 100

  const handleMissionComplete = (mission: { id: string; xp: number; title: string }) => {
    if (state.completedMissionIds[mission.id]) return
    dispatch({ type: "COMPLETE_MISSION", missionId: mission.id, xp: mission.xp, dayKey: state.dayKey })
    setRewardData({ xp: mission.xp, title: mission.title })
    setTimeout(() => setShowReward(true), 600)
  }

  const handleModeChange = (nextMode: "indoor" | "outdoor") => {
    if (nextMode === mode) return
    dispatch({ type: "SET_MODE", mode: nextMode })
    setModeSwitchTick((t) => t + 1)
  }

  useEffect(() => {
    if (modeSwitchTick === 0) return
    setIsModeSwitching(true)
    const id = window.setTimeout(() => setIsModeSwitching(false), 420)
    return () => window.clearTimeout(id)
  }, [modeSwitchTick])

  useEffect(() => {
    const greetings = [
      "Good morning,",
      "Greetings, human-ish entity,",
      "Salutations, chaos operator,",
      "Ah. You again.",
      "Welcome back to the nonsense lab,",
    ]
    const vibes = [
      "Today’s vibe: mildly unhinged.",
      "Today’s vibe: chaotic-neutral.",
      "Today’s vibe: squirrels-in-a-trenchcoat energy.",
      "Today’s vibe: cosmic silliness with a hint of danger.",
      "Today’s vibe: suspiciously motivated.",
    ]
    setGreeting(greetings[Math.floor(Math.random() * greetings.length)] ?? greetings[0]!)
    setVibe(vibes[Math.floor(Math.random() * vibes.length)] ?? vibes[0]!)
  }, [])

  useEffect(() => {
    let buffer = ""
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return
      buffer = (buffer + e.key.toLowerCase()).slice(-12)

      if (buffer.endsWith("absurd")) {
        toast("Absurd mode acknowledged.", {
          description: "The gremlins are taking notes. Loudly.",
        })
        document.documentElement.classList.toggle("party-mode")
        buffer = ""
      }

      if (buffer.endsWith("beepboop")) {
        toast("Beep. Boop.", { description: "You have been certified: 12% robot." })
        buffer = ""
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch(`/api/missions?mode=${mode}&dayKey=${state.dayKey}&count=5`, {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error("Failed to load missions")
        const data = (await res.json()) as { mode: "indoor" | "outdoor"; dayKey: string; missions: any[] }
        dispatch({ type: "SET_MISSIONS", mode: data.mode, dayKey: data.dayKey, missions: data.missions as any })
      } catch (e: any) {
        if (e?.name === "AbortError") return
        toast("Mission generator hiccuped.", { description: "Poking it with a stick…" })
      }
    }

    void load()
    return () => controller.abort()
  }, [dispatch, mode, state.dayKey])

  return (
    <div className="min-h-screen bg-background pb-24 relative overflow-x-hidden">
      {/* Mode "world" background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className={`mode-world mode-world-indoor ${mode === "indoor" ? "is-on" : ""}`} />
        <div className={`mode-world mode-world-outdoor ${mode === "outdoor" ? "is-on" : ""}`} />
      </div>

      {/* Mobile Frame */}
      <div className="mx-auto max-w-md">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm px-5 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{greeting}</p>
              <h1
                className="text-xl font-extrabold tracking-tight text-foreground select-none"
                title="(psst: click me a few times)"
                onClick={() => {
                  setEasterClicks((c) => {
                    const next = c + 1
                    if (next === 5) {
                      toast("You found a small secret.", {
                        description: "Achievement unlocked: Professional Button Pusher.",
                      })
                      return 0
                    }
                    return next
                  })
                }}
              >
                {name}!
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">{vibe}</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-3 rounded-xl neu-btn text-muted-foreground hover:text-foreground">
                <Bell className="h-5 w-5" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary" />
              </button>
              <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5">
                <span className="text-sm font-medium text-primary">{state.totalXp} XP</span>
                <span className="text-xs text-muted-foreground">Lvl {level}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main
          className={[
            "px-5 space-y-5",
            isModeSwitching ? (mode === "indoor" ? "mode-shift-in" : "mode-shift-out") : "",
            tabSwitchTick ? "tab-swap" : "",
          ].join(" ")}
        >
          {activeTab === "home" && (
            <>
              {/* Mode Toggle */}
              <ModeToggle mode={mode} onModeChange={handleModeChange} switchTick={modeSwitchTick} />

              {/* Daily Progress */}
              <div className="flex items-center gap-5 rounded-2xl bg-background p-5 neu-raised">
                <ProgressRing progress={dailyProgress} size={100} strokeWidth={10}>
                  <span className="text-2xl font-bold text-foreground">
                    {completedInMode}/{currentMissions.length}
                  </span>
                </ProgressRing>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-foreground">
                    {mode === "indoor" ? "Indoor" : "Outdoor"} Progress
                  </h2>
                  <p className="text-sm text-muted-foreground mb-3">
                    Complete all missions for bonus XP! Next level in {xpToNextLevel} XP.
                  </p>
                  {dailyProgress === 100 && (
                    <span className="inline-block rounded-full bg-accent/20 px-3 py-1 text-sm font-medium text-accent">
                      All Done! +200 Bonus XP
                    </span>
                  )}
                </div>
              </div>

              {/* Streak Display */}
              <StreakDisplay
                currentStreak={state.currentStreak}
                longestStreak={state.bestStreak}
                weekProgress={weekProgress}
              />

              {/* Daily Missions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">
                    {mode === "indoor" ? "Stay Home" : "Go Outside"} Missions
                  </h2>
                  <button
                    className="flex items-center gap-1 text-sm text-primary"
                    onClick={() => toast("Suggestion accepted.", { description: "We will ignore it creatively." })}
                  >
                    <Plus className="h-4 w-4" />
                    Suggest
                  </button>
                </div>
                <div className="space-y-4">
                  {currentMissions.map((mission) => (
                    <MissionCard
                      key={mission.id}
                      {...mission}
                      isCompleted={!!state.completedMissionIds[mission.id]}
                      onComplete={() => handleMissionComplete(mission)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "explore" && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-background p-6 neu-raised text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl neu-inset">
                  <span className="text-3xl">dice</span>
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">Explore Missions</h2>
                <p className="text-muted-foreground mb-4">
                  Discover new absurd challenges from the community
                </p>
                <button className="rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground neu-btn">
                  Roll Random Mission
                </button>
              </div>

              <div className="rounded-2xl bg-background p-5 neu-raised">
                <h3 className="text-lg font-semibold text-foreground mb-4">Popular Categories</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { emoji: "chat", name: "Social", count: 24 },
                    { emoji: "run", name: "Physical", count: 18 },
                    { emoji: "art", name: "Creative", count: 31 },
                    { emoji: "brain", name: "Mental", count: 22 }
                  ].map((cat) => (
                    <button
                      key={cat.name}
                      className="flex items-center gap-3 rounded-xl bg-background p-4 neu-flat hover:scale-[1.02] transition-transform"
                    >
                      <span className="text-2xl">{cat.emoji}</span>
                      <div className="text-left">
                        <p className="font-medium text-foreground">{cat.name}</p>
                        <p className="text-xs text-muted-foreground">{cat.count} missions</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "leaderboard" && (
            <Leaderboard users={leaderboardUsers} />
          )}

          {activeTab === "profile" && (
            <ProfileView user={userProfileLive} />
          )}

          {activeTab === "settings" && (
            <SettingsView links={absurdLinks} onLinksChange={setAbsurdLinks} />
          )}
        </main>
      </div>

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(t) => {
          setActiveTab(t)
          setTabSwitchTick((x) => x + 1)
        }}
      />

      {/* Reward Modal */}
      <RewardModal
        isOpen={showReward}
        onClose={() => setShowReward(false)}
        xpEarned={rewardData.xp}
        missionTitle={rewardData.title}
      />
    </div>
  )
}
