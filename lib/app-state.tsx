"use client"

import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react"
import type { Mission } from "@/lib/fake-backend"

type Mode = "indoor" | "outdoor"

export type AppState = {
  mode: Mode
  dayKey: string
  missionsByMode: Record<Mode, Mission[]>
  completedMissionIds: Record<string, true>
  totalXp: number
  currentStreak: number
  bestStreak: number
  lastCompletedDayKey: string | null
  totalMissionsCompleted: number
}

type Action =
  | { type: "SET_MODE"; mode: Mode }
  | { type: "SET_DAY"; dayKey: string }
  | { type: "SET_MISSIONS"; mode: Mode; dayKey: string; missions: Mission[] }
  | { type: "COMPLETE_MISSION"; missionId: string; xp: number; dayKey: string }
  | { type: "RESET_FOR_NEW_DAY"; dayKey: string }
  | { type: "HYDRATE"; state: AppState }

const STORAGE_KEY = "absurd.appState.v1"

function todayKeyLocal(d = new Date()) {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

function dayToNumber(dayKey: string) {
  // YYYY-MM-DD -> UTC day number
  const [y, m, d] = dayKey.split("-").map(Number)
  if (!y || !m || !d) return 0
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000)
}

function isYesterday(prev: string, next: string) {
  return dayToNumber(next) - dayToNumber(prev) === 1
}

function initialState(): AppState {
  const dayKey = todayKeyLocal()
  return {
    mode: "indoor",
    dayKey,
    missionsByMode: { indoor: [], outdoor: [] },
    completedMissionIds: {},
    totalXp: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDayKey: null,
    totalMissionsCompleted: 0,
  }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE":
      return action.state
    case "SET_MODE":
      return { ...state, mode: action.mode }
    case "SET_DAY":
      return { ...state, dayKey: action.dayKey }
    case "SET_MISSIONS":
      // If server responded with a different dayKey than we think, trust it.
      return {
        ...state,
        dayKey: action.dayKey,
        missionsByMode: { ...state.missionsByMode, [action.mode]: action.missions },
      }
    case "RESET_FOR_NEW_DAY":
      return {
        ...state,
        dayKey: action.dayKey,
        completedMissionIds: {},
      }
    case "COMPLETE_MISSION": {
      if (state.completedMissionIds[action.missionId]) return state

      const completedMissionIds = { ...state.completedMissionIds, [action.missionId]: true as const }
      const totalXp = state.totalXp + action.xp
      const totalMissionsCompleted = state.totalMissionsCompleted + 1

      let currentStreak = state.currentStreak
      let bestStreak = state.bestStreak
      let lastCompletedDayKey = state.lastCompletedDayKey

      if (!lastCompletedDayKey) {
        currentStreak = 1
        bestStreak = Math.max(bestStreak, currentStreak)
        lastCompletedDayKey = action.dayKey
      } else if (lastCompletedDayKey === action.dayKey) {
        // same day: streak unchanged
      } else if (isYesterday(lastCompletedDayKey, action.dayKey)) {
        currentStreak = currentStreak + 1
        bestStreak = Math.max(bestStreak, currentStreak)
        lastCompletedDayKey = action.dayKey
      } else {
        currentStreak = 1
        bestStreak = Math.max(bestStreak, currentStreak)
        lastCompletedDayKey = action.dayKey
      }

      return {
        ...state,
        completedMissionIds,
        totalXp,
        totalMissionsCompleted,
        currentStreak,
        bestStreak,
        lastCompletedDayKey,
      }
    }
    default:
      return state
  }
}

type AppStore = {
  state: AppState
  dispatch: React.Dispatch<Action>
  level: number
  xpToNextLevel: number
}

const Ctx = createContext<AppStore | null>(null)

function computeLevel(totalXp: number) {
  // simple curve: level starts at 1, each level costs a bit more
  // levelUpXp(n) ~= 250 + 35*(n-1)
  let level = 1
  let xp = totalXp
  let cost = 250
  while (xp >= cost) {
    xp -= cost
    level += 1
    cost = 250 + 35 * (level - 1)
  }
  return { level, xpToNextLevel: cost - xp }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const hydratedRef = useRef(false)

  useEffect(() => {
    if (hydratedRef.current) return
    hydratedRef.current = true

    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw) as AppState
      if (parsed && typeof parsed === "object" && typeof parsed.dayKey === "string") {
        dispatch({ type: "HYDRATE", state: parsed })
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    if (!hydratedRef.current) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    const today = todayKeyLocal()
    if (state.dayKey !== today) {
      dispatch({ type: "RESET_FOR_NEW_DAY", dayKey: today })
    }
  }, [state.dayKey])

  const { level, xpToNextLevel } = useMemo(() => computeLevel(state.totalXp), [state.totalXp])

  const value = useMemo(() => ({ state, dispatch, level, xpToNextLevel }), [state, level, xpToNextLevel])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppState() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider")
  return ctx
}

