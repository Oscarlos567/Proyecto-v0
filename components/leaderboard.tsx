"use client"

import { Crown, Medal, TrendingUp } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface LeaderboardUser {
  id: string
  name: string
  avatar?: string
  xp: number
  rank: number
  streak: number
  isCurrentUser?: boolean
}

interface LeaderboardProps {
  users: LeaderboardUser[]
}

export function Leaderboard({ users }: LeaderboardProps) {
  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-chart-4" />
    if (rank === 2) return <Medal className="h-5 w-5 text-muted-foreground" />
    if (rank === 3) return <Medal className="h-5 w-5 text-primary" />
    return <span className="text-sm font-medium text-muted-foreground">#{rank}</span>
  }

  return (
    <div className="rounded-2xl bg-background p-5 neu-raised">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Leaderboard</h3>
        <button className="flex items-center gap-1 text-sm text-primary">
          <TrendingUp className="h-4 w-4" />
          This Week
        </button>
      </div>

      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.id}
            className={`flex items-center gap-3 rounded-xl p-3 transition-all ${
              user.isCurrentUser
                ? "bg-primary/10 neu-raised-sm"
                : "neu-flat hover:scale-[1.02]"
            }`}
          >
            <div className="flex h-8 w-8 items-center justify-center">
              {getRankIcon(user.rank)}
            </div>

            <Avatar className="h-10 w-10 neu-raised-sm">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="bg-muted text-muted-foreground">
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <p className={`font-medium truncate ${user.isCurrentUser ? "text-primary" : "text-foreground"}`}>
                {user.name}
                {user.isCurrentUser && " (You)"}
              </p>
              <p className="text-xs text-muted-foreground">
                {user.streak} day streak
              </p>
            </div>

            <div className="text-right">
              <p className="font-semibold text-foreground">{user.xp.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">XP</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
