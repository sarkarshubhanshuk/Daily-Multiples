import { useState, useEffect, useRef } from 'react'
import { Check, X } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Session {
  periodKey: string
  problems: [number, number][]
  startTime: number       // epoch ms when quiz began
  answers: string[]
  submitted: boolean
}

interface HistoryEntry {
  score: number
  timeTakenSeconds: number
}

type History = Record<string, HistoryEntry>   // key: "YYYY-MM-DD"

// 'review'  = answers submitted, user is reviewing graded results before seeing summary
// 'results' = final summary card + history table
type Screen = 'loading' | 'landing' | 'quiz' | 'review' | 'results'

// ─── LocalStorage keys ────────────────────────────────────────────────────────

const LS_SESSION = 'dm_session'
const LS_HISTORY = 'dm_history'

// ─── Period / date helpers ────────────────────────────────────────────────────

/**
 * Returns the ISO date string (YYYY-MM-DD) for the current IST calendar day.
 * Resets at midnight IST (UTC+5:30) — i.e. simply the current date in India.
 */
function getCurrentPeriodKey(): string {
  const now   = new Date()
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000
  const ist   = new Date(istMs)
  return ist.toISOString().slice(0, 10)
}

/** Returns `count` period keys that precede `fromKey`, newest first. */
function getPrevPeriodKeys(fromKey: string, count: number): string[] {
  const base = new Date(fromKey + 'T00:00:00Z')
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base)
    d.setUTCDate(d.getUTCDate() - (i + 1))
    return d.toISOString().slice(0, 10)
  })
}

/** "2026-03-15" → "15/Mar" */
function fmtDate(key: string): string {
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec']
  const [, m, d] = key.split('-')
  return `${parseInt(d, 10)}/${MONTHS[parseInt(m, 10) - 1]}`
}

// ─── Problem generation (deterministic per period) ────────────────────────────

function seededRNG(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function generateProblems(periodKey: string): [number, number][] {
  const seed = parseInt(periodKey.replace(/-/g, ''), 10)
  const rand = seededRNG(seed)
  return Array.from({ length: 5 }, () => [
    Math.floor(rand() * 900) + 100,
    Math.floor(rand() * 900) + 100,
  ] as [number, number])
}

// ─── Formatting helpers ───────────────────────────────────────────────────────

/** "00 hrs: 01 mins: 36 secs" */
function fmtStopwatch(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(h)} hrs: ${p(m)} mins: ${p(s)} secs`
}

/** Table cell: "1.8 min" or "1 hr+" */
function fmtTimeTable(sec: number): string {
  const min = sec / 60
  return min > 60 ? '1 hr+' : `${min.toFixed(1)} min`
}

/** Results card: "3.2 minutes" or "1 hr+" */
function fmtTimeDisplay(sec: number): string {
  const min = sec / 60
  return min > 60 ? '1 hr+' : `${min.toFixed(1)} minutes`
}

function scoreColor(score: number): string {
  if (score >= 5) return 'text-green-500'
  if (score >= 3) return 'text-orange-500'
  return 'text-red-500'
}

// ─── LocalStorage helpers ─────────────────────────────────────────────────────

function loadHistory(): History {
  try { return JSON.parse(localStorage.getItem(LS_HISTORY) ?? '{}') }
  catch { return {} }
}

function saveHistory(h: History): void {
  localStorage.setItem(LS_HISTORY, JSON.stringify(h))
}

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(LS_SESSION)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch { return null }
}

function saveSession(s: Session): void {
  localStorage.setItem(LS_SESSION, JSON.stringify(s))
}

// ─── History table ────────────────────────────────────────────────────────────

interface HistoryRow { dateKey: string; score: string; time: string }

function buildHistoryRows(
  history: History,
  periodKey: string,
  includeToday: boolean,
): HistoryRow[] {
  const keys = includeToday
    ? [periodKey, ...getPrevPeriodKeys(periodKey, 4)]
    : getPrevPeriodKeys(periodKey, 5)

  return keys.map(key => {
    const e = history[key]
    return e
      ? { dateKey: key, score: String(e.score), time: fmtTimeTable(e.timeTakenSeconds) }
      : { dateKey: key, score: 'X', time: 'X' }
  })
}

function HistoryTable({ rows }: { rows: HistoryRow[] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-100 border-b border-gray-200">
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Score</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Time Taken</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.dateKey} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="px-4 py-3 text-sm text-orange-500">{fmtDate(row.dateKey)}</td>
              <td className="px-4 py-3 text-sm text-gray-900">{row.score}</td>
              <td className={`px-4 py-3 text-sm ${row.time === 'X' ? 'text-gray-900' : 'text-orange-500'}`}>
                {row.time}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen,      setScreen]      = useState<Screen>('loading')
  const [session,     setSession]     = useState<Session | null>(null)
  const [history,     setHistory]     = useState<History>({})
  const [answers,     setAnswers]     = useState<string[]>(['','','','',''])
  const [elapsed,     setElapsed]     = useState(0)        // live stopwatch seconds
  const [todayResult, setTodayResult] = useState<HistoryEntry | null>(null)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const periodKey   = useRef(getCurrentPeriodKey())   // stable for the lifetime of the page

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const pKey = periodKey.current
    const hist = loadHistory()
    setHistory(hist)

    const sess = loadSession()
    if (sess && sess.periodKey === pKey) {
      if (sess.submitted) {
        // Quiz already completed for this period → lock to results screen
        const entry = hist[pKey]
        if (entry) setTodayResult(entry)
        setScreen('results')
      } else {
        // In-progress quiz: resume timer from saved startTime
        setSession(sess)
        setAnswers(sess.answers)
        setElapsed(Math.floor((Date.now() - sess.startTime) / 1000))
        setScreen('quiz')
      }
    } else {
      setScreen('landing')
    }
  }, [])

  // ── Stopwatch: only runs on the quiz screen ────────────────────────────────
  useEffect(() => {
    if (screen === 'quiz') {
      intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [screen])

  // ── Handlers ──────────────────────────────────────────────────────────────

  function handleStart() {
    const pKey     = periodKey.current
    const problems = generateProblems(pKey)
    const sess: Session = {
      periodKey: pKey,
      problems,
      startTime: Date.now(),
      answers:   ['','','','',''],
      submitted: false,
    }
    saveSession(sess)
    setSession(sess)
    setAnswers(['','','','',''])
    setElapsed(0)
    setScreen('quiz')
  }

  function handleAnswerChange(i: number, val: string) {
    const cleaned = val.replace(/\D/g, '').slice(0, 6)
    const next    = [...answers]
    next[i]       = cleaned
    setAnswers(next)
    if (session) {
      const updated = { ...session, answers: next }
      setSession(updated)
      saveSession(updated)
    }
  }

  /**
   * On submit:
   * 1. Score the answers.
   * 2. Write score + time to dm_history IMMEDIATELY (data integrity — user may
   *    close the tab during the review screen).
   * 3. Mark the session as submitted so a hard-refresh lands on results.
   * 4. Transition to the review screen.
   */
  function handleSubmit() {
    if (!session) return
    if (!answers.some(a => a !== '')) {
      alert('Please answer at least one problem before submitting.')
      return
    }

    const score = session.problems.reduce((acc, [n1, n2], i) => {
      const correct = n1 * n2
      const given   = answers[i] !== '' ? parseInt(answers[i], 10) : NaN
      return acc + (given === correct ? 1 : 0)
    }, 0)

    const timeTakenSeconds = elapsed   // matches last stopwatch display

    // ── Persist immediately ────────────────────────────────────────────────
    const entry: HistoryEntry = { score, timeTakenSeconds }
    const updatedHist = { ...history, [session.periodKey]: entry }
    saveHistory(updatedHist)
    setHistory(updatedHist)

    const submittedSess = { ...session, submitted: true }
    saveSession(submittedSess)
    setSession(submittedSess)

    setTodayResult(entry)
    setScreen('review')
  }

  /** Advance from the review screen to the final results summary. */
  function handleNext() {
    setScreen('results')
  }

  // ── Derived values ─────────────────────────────────────────────────────────

  const pKey         = periodKey.current
  const histRows     = buildHistoryRows(history, pKey, screen === 'results')
  const stopwatchRed = elapsed >= 300         // quiz stopwatch turns red after 5 min
  const hasAnyAnswer = answers.some(a => a !== '')

  // Graded problem data used by the review screen
  const gradedProblems = session
    ? session.problems.map(([n1, n2], i) => {
        const correct = n1 * n2
        const given   = answers[i] !== '' ? parseInt(answers[i], 10) : NaN
        return { n1, n2, userAnswer: answers[i], correctAnswer: correct, isCorrect: given === correct }
      })
    : []

  // ── Render ─────────────────────────────────────────────────────────────────

  if (screen === 'loading') return null

  // ── Landing ───────────────────────────────────────────────────────────────
  if (screen === 'landing') return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-md mx-auto">

        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        <div className="mb-12 flex justify-center">
          <button
            onClick={handleStart}
            className="bg-green-500 hover:bg-green-600 text-white px-16 py-4 rounded-lg text-xl font-semibold transition-colors shadow-sm"
          >
            Start
          </button>
        </div>

        <div>
          <h2 className="text-gray-700 mb-4">Previous scores</h2>
          <HistoryTable rows={histRows} />
        </div>

      </div>
    </div>
  )

  // ── Quiz ──────────────────────────────────────────────────────────────────
  if (screen === 'quiz' && session) return (
    <div className="min-h-screen bg-gray-50 px-6 py-8 flex flex-col">
      <div className="max-w-md mx-auto w-full flex flex-col flex-1">

        <header className="text-center mb-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        {/* Stopwatch — centered directly below header */}
        <div className="text-center mb-8">
          <p className={`text-lg font-mono font-semibold tabular-nums ${stopwatchRed ? 'text-red-500' : 'text-gray-900'}`}>
            {fmtStopwatch(elapsed)}
          </p>
        </div>

        {/* Problems */}
        <div className="flex-1 space-y-6 mb-8">
          {session.problems.map(([n1, n2], i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor={`problem-${i}`} className="text-lg text-gray-900">
                  {n1} × {n2} =
                </label>
                <div className="flex flex-col items-center">
                  {/* Input row — spacer div keeps width stable (no icon on quiz) */}
                  <div className="relative flex items-center gap-2 mb-1">
                    <input
                      id={`problem-${i}`}
                      type="text"
                      inputMode="numeric"
                      value={answers[i]}
                      onChange={e => handleAnswerChange(i, e.target.value)}
                      maxLength={6}
                      className="w-32 px-3 py-2 border border-gray-300 rounded-md text-gray-900 text-lg bg-white focus:outline-none focus:border-green-500"
                    />
                    <div className="w-5 h-5" />
                  </div>
                  {/* Invisible placeholder keeps row height consistent with review screen */}
                  <p className="text-sm text-transparent select-none">placeholder</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="text-center">
          <button
            onClick={handleSubmit}
            disabled={!hasAnyAnswer}
            className={`w-full max-w-xs py-3 px-6 rounded-lg text-lg font-semibold text-white transition-colors shadow-sm ${
              hasAnyAnswer
                ? 'bg-green-500 hover:bg-green-600'
                : 'bg-green-300 cursor-not-allowed'
            }`}
          >
            Submit
          </button>
        </div>

      </div>
    </div>
  )

  // ── Review ────────────────────────────────────────────────────────────────
  if (screen === 'review' && session && todayResult) return (
    <div className="min-h-screen bg-gray-50 px-6 py-8 flex flex-col">
      <div className="max-w-md mx-auto w-full flex flex-col flex-1">

        <header className="text-center mb-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        {/* Frozen stopwatch — shows the time at submission, same color rules */}
        <div className="text-center mb-8">
          <p className={`text-lg font-mono font-semibold tabular-nums ${todayResult.timeTakenSeconds >= 300 ? 'text-red-500' : 'text-gray-900'}`}>
            {fmtStopwatch(todayResult.timeTakenSeconds)}
          </p>
        </div>

        {/* Graded problems */}
        <div className="flex-1 space-y-6 mb-8">
          {gradedProblems.map((p, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-lg text-gray-900">
                  {p.n1} × {p.n2} =
                </label>
                <div className="flex flex-col items-center">
                  <div className="relative flex items-center gap-2 mb-1">
                    <input
                      type="text"
                      value={p.userAnswer}
                      readOnly
                      className={`w-32 px-3 py-2 rounded-md text-gray-900 text-lg ${
                        p.isCorrect
                          ? 'border-2 border-green-500 bg-green-50'
                          : 'border-2 border-orange-600 bg-red-50'
                      }`}
                    />
                    {p.isCorrect
                      ? <Check className="w-5 h-5 text-green-500" />
                      : <X    className="w-5 h-5 text-red-400" />
                    }
                  </div>
                  {/* Shows correct answer for wrong entries; invisible spacer for correct ones */}
                  <p className={`text-sm ${p.isCorrect ? 'text-transparent' : 'text-orange-600'}`}>
                    {p.isCorrect ? 'placeholder' : `Correct: ${p.correctAnswer.toLocaleString()}`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Next → results */}
        <div className="text-center">
          <button
            onClick={handleNext}
            className="w-full max-w-xs bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-lg text-lg font-semibold transition-colors shadow-sm"
          >
            Next
          </button>
        </div>

      </div>
    </div>
  )

  // ── Results ───────────────────────────────────────────────────────────────
  if (screen === 'results' && todayResult) return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-md mx-auto">

        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        {/* Score card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8 text-center">
          <div className="mb-4">
            <p className={`text-5xl font-bold mb-2 ${scoreColor(todayResult.score)}`}>
              {todayResult.score}/5
            </p>
            <p className="text-gray-700">Score</p>
          </div>
          <div>
            <p className="text-2xl text-gray-900 mb-1">
              {fmtTimeDisplay(todayResult.timeTakenSeconds)}
            </p>
            <p className="text-gray-700">Time</p>
          </div>
        </div>

        {/* History table */}
        <div className="mb-8">
          <h2 className="text-gray-700 mb-4">Previous scores</h2>
          <HistoryTable rows={histRows} />
        </div>

        {/* Next quiz banner */}
        <div className="text-center">
          <p className="text-teal-500 text-lg">Next quiz available tomorrow at 12am</p>
        </div>

      </div>
    </div>
  )

  return null
}
