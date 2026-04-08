"use client"

import { Settings, Award, Target, Calendar } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ProgressRing } from "./progress-ring"

interface ProfileViewProps {
  user: {
    name: string
    username: string
    avatar?: string
    level: number
    xp: number
    xpToNextLevel: number
    totalMissions: number
    completedMissions: number
    currentStreak: number
    badges: Array<{ id: string; name: string; icon: string }>
  }
}

export function ProfileView({ user }: ProfileViewProps) {
  const levelProgress = (user.xp / user.xpToNextLevel) * 100

  return (
    <div className="space-y-5">
      {/* Profile Header */}
      <div className="rounded-2xl bg-background p-6 neu-raised">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 neu-raised">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
              <p className="text-muted-foreground">@{user.username}</p>
            </div>
          </div>
          <button className="p-3 rounded-xl neu-btn text-muted-foreground hover:text-foreground">
            <Settings className="h-5 w-5" />
          </button>
        </div>

        {/* Level Progress */}
        <div className="flex items-center gap-6">
          <ProgressRing progress={levelProgress} size={80} strokeWidth={8}>
            <span className="text-2xl font-bold text-foreground">{user.level}</span>
          </ProgressRing>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Level {user.level}</span>
              <span className="text-sm text-muted-foreground">
                {user.xp}/{user.xpToNextLevel} XP
              </span>
            </div>
            <div className="h-3 rounded-full neu-inset overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-background p-4 text-center neu-raised">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg neu-inset">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-foreground">{user.completedMissions}</p>
          <p className="text-xs text-muted-foreground">Missions</p>
        </div>
        <div className="rounded-xl bg-background p-4 text-center neu-raised">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg neu-inset">
            <Award className="h-5 w-5 text-accent" />
          </div>
          <p className="text-2xl font-bold text-foreground">{user.badges.length}</p>
          <p className="text-xs text-muted-foreground">Badges</p>
        </div>
        <div className="rounded-xl bg-background p-4 text-center neu-raised">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg neu-inset">
            <Calendar className="h-5 w-5 text-chart-4" />
          </div>
          <p className="text-2xl font-bold text-foreground">{user.currentStreak}</p>
          <p className="text-xs text-muted-foreground">Day Streak</p>
        </div>
      </div>

      {/* Badges Section */}
      <div className="rounded-2xl bg-background p-5 neu-raised">
        <h3 className="text-lg font-semibold text-foreground mb-4">Earned Badges</h3>
        <div className="flex flex-wrap gap-3">
          {user.badges.map((badge) => (
            <div
              key={badge.id}
              className="flex flex-col items-center gap-2 rounded-xl bg-background p-3 neu-flat"
            >
              <span className="text-2xl">{badge.icon}</span>
              <span className="text-xs text-muted-foreground text-center max-w-[60px] truncate">
                {badge.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
