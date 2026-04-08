"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import styles from "./intro-loader.module.css"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"

type IntroShellProps = {
  children: React.ReactNode
}

const DEFAULT_MESSAGES = [
  "Generating chaos...",
  "Summoning weird missions...",
  "Calibrating absurdity levels...",
  "Untangling spaghetti timelines...",
  "Negotiating with the laws of physics...",
  "Polishing the nonsense engine...",
]

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function IntroShell({ children }: IntroShellProps) {
  const messages = useMemo(() => DEFAULT_MESSAGES, [])

  const totalMs = 2600
  const exitMs = 520
  const minVisibleMs = 2000

  const [phase, setPhase] = useState<"enter" | "exit" | "done">("enter")
  const [messageIndex, setMessageIndex] = useState(0)
  const [typedChars, setTypedChars] = useState(0)
  const [progress, setProgress] = useState(0)

  const currentMessage = messages[messageIndex] ?? "Loading..."

  const prevOverflowRef = useRef<string | null>(null)

  useEffect(() => {
    const root = document.documentElement

    if (phase !== "done") {
      if (prevOverflowRef.current === null) {
        prevOverflowRef.current = root.style.overflow
      }
      root.style.overflow = "hidden"
      return
    }

    // phase === "done"
    if (prevOverflowRef.current !== null) {
      root.style.overflow = prevOverflowRef.current
      prevOverflowRef.current = null
    }
  }, [phase])

  useEffect(() => {
    const start = performance.now()
    let raf = 0

    const tick = () => {
      const now = performance.now()
      const elapsed = now - start

      const nextProgress = clamp((elapsed / totalMs) * 100, 0, 100)
      setProgress(nextProgress)

      if (elapsed >= Math.max(minVisibleMs, totalMs - exitMs) && phase === "enter") {
        setPhase("exit")
      }
      if (elapsed >= totalMs) {
        setPhase("done")
        return
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [exitMs, minVisibleMs, phase, totalMs])

  useEffect(() => {
    if (phase === "done") return

    const messageEveryMs = 650
    const interval = window.setInterval(() => {
      setMessageIndex((i) => (i + 1) % messages.length)
    }, messageEveryMs)
    return () => window.clearInterval(interval)
  }, [messages.length, phase])

  useEffect(() => {
    if (phase === "done") return

    setTypedChars(0)
    const perCharMs = 22
    const id = window.setInterval(() => {
      setTypedChars((c) => {
        const next = c + 1
        return next >= currentMessage.length ? currentMessage.length : next
      })
    }, perCharMs)

    return () => window.clearInterval(id)
  }, [currentMessage, phase])

  if (phase === "done") return <>{children}</>

  const typed = currentMessage.slice(0, typedChars)

  return (
    <>
      {children}
      <SonnerToaster richColors position="top-center" />
      <div
        className={[
          styles.overlay,
          phase === "enter" ? styles.enter : "",
          phase === "exit" ? styles.exit : "",
        ].join(" ")}
        aria-busy="true"
        aria-live="polite"
      >
        <div className={styles.card} role="status">
          <div className={styles.titleRow}>
            <div className={styles.mark} aria-hidden="true" />
            <div className={styles.title}>Booting up the absurd</div>
          </div>

          <div className={styles.messageWrap}>
            <div className={styles.message}>
              <span className={styles.glitch} data-text={typed}>
                {typed}
              </span>
              <span className={styles.cursor} aria-hidden="true">
                ▍
              </span>
            </div>
            <div className={styles.sub}>Please do not feed the gremlins.</div>
          </div>

          <div className={styles.progress} aria-hidden="true">
            <div className={styles.bar} style={{ ["--progress" as any]: `${progress}%` }} />
          </div>
        </div>
      </div>
    </>
  )
}

