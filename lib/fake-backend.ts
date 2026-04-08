export type MissionDifficulty = "easy" | "medium" | "hard"

export type Mission = {
  id: string
  title: string
  description: string
  xp: number
  difficulty: MissionDifficulty
  timeLeft?: string
  externalLink?: string
}

type Mode = "indoor" | "outdoor"

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashToSeed(input: string) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function pick<T>(rng: () => number, arr: T[]) {
  return arr[Math.floor(rng() * arr.length)] as T
}

function formatTimeLeft(rng: () => number) {
  const hours = 3 + Math.floor(rng() * 7) // 3..9
  return `${hours}h left`
}

const indoorTemplates = [
  {
    title: "Talk to a plant for 2 minutes",
    description: "Find any plant (real or fake) and have a meaningful conversation with it. Bonus points for plant puns.",
    difficulty: "easy" as const,
  },
  {
    title: "Learn a random Wikipedia fact",
    description: "Click the link, read the article, and explain it to yourself dramatically.",
    difficulty: "easy" as const,
    externalLink: "https://en.wikipedia.org/wiki/Special:Random",
  },
  {
    title: "Draw your pet (or imaginary pet) blindfolded",
    description: "Close your eyes, draw for 60 seconds, then rate your masterpiece out of 10.",
    difficulty: "medium" as const,
  },
  {
    title: "Explore a weird corner of the internet",
    description: "Visit this absurd website and spend at least 3 minutes exploring. Report your findings.",
    difficulty: "medium" as const,
    externalLink: "https://theuselessweb.com",
  },
  {
    title: "Reorganize something by color",
    description: "Pick any shelf, drawer, or collection and organize everything by color. Take a before/after photo.",
    difficulty: "hard" as const,
  },
  {
    title: "Invent a new holiday",
    description: "Name it, write 3 rules, and celebrate it immediately (no refunds).",
    difficulty: "medium" as const,
  },
  {
    title: "Give your snacks a backstory",
    description: "Explain where they came from and what they dream about. Be convincing.",
    difficulty: "easy" as const,
  },
]

const outdoorTemplates = [
  {
    title: "Photobomb a stranger (respectfully)",
    description: "Successfully appear in the background of someone else’s photo without being a menace.",
    difficulty: "medium" as const,
  },
  {
    title: "Narrate your commute like a documentary",
    description: "Whisper-narrate your journey as if you’re filming urban wildlife.",
    difficulty: "hard" as const,
  },
  {
    title: "Compliment 5 strangers",
    description: "Give genuine, specific compliments to 5 people. Track reactions like a scientist of vibes.",
    difficulty: "easy" as const,
  },
  {
    title: "Find shapes in clouds",
    description: "Photograph 3 clouds that look like objects. Name them something dramatic.",
    difficulty: "easy" as const,
  },
  {
    title: "Walk backwards for 100 steps",
    description: "Find an open space, look behind you, and walk backwards for exactly 100 steps. Safety first!",
    difficulty: "medium" as const,
  },
  {
    title: "Wave at a pigeon like it’s your boss",
    description: "Polite wave. Eye contact optional. Confidence mandatory.",
    difficulty: "easy" as const,
  },
]

function xpForDifficulty(difficulty: MissionDifficulty, rng: () => number) {
  const wobble = 0.85 + rng() * 0.35
  const base = difficulty === "easy" ? 70 : difficulty === "medium" ? 110 : 160
  return Math.round(base * wobble)
}

export function generateDailyMissions(opts: { mode: Mode; dayKey: string; count?: number }) {
  const count = opts.count ?? 5
  const seed = hashToSeed(`${opts.dayKey}:${opts.mode}`)
  const rng = mulberry32(seed)

  const templates = (opts.mode === "indoor" ? indoorTemplates : outdoorTemplates).slice()

  // Fisher–Yates shuffle
  for (let i = templates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[templates[i], templates[j]] = [templates[j]!, templates[i]!]
  }

  const selected = templates.slice(0, Math.min(count, templates.length))

  const missions: Mission[] = selected.map((t, idx) => {
    const difficulty = t.difficulty
    return {
      id: `${opts.mode}-${opts.dayKey}-${idx}-${hashToSeed(t.title).toString(16).slice(0, 6)}`,
      title: t.title,
      description: t.description,
      difficulty,
      xp: xpForDifficulty(difficulty, rng),
      timeLeft: formatTimeLeft(rng),
      externalLink: "externalLink" in t ? (t.externalLink as string | undefined) : undefined,
    }
  })

  // Occasionally spice one mission with a surprise link.
  if (opts.mode === "indoor" && rng() > 0.7) {
    const m = pick(rng, missions)
    if (m && !m.externalLink) {
      m.externalLink = pick(rng, [
        "https://randomstreetview.com",
        "https://pointerpointer.com",
        "https://theuselessweb.com",
      ])
    }
  }

  return missions
}

export function dayKeyFromDate(d = new Date()) {
  // local day key YYYY-MM-DD
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

