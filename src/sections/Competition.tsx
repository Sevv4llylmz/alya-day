import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, Trophy, Volume2 } from 'lucide-react'
import { play, sfx } from '../audio'
import { onGame, right as won, wrong as missed } from '../game'
import { JUDGE, MEDALS } from '../content'
import type { Round } from '../components/Quiz'
import { Choice, Foot, img, shuffle, type Mark } from '../components/ui'

/* ------------------------------------------------------------------ the score book of the competition
 * Every judged answer is kept per event: 10 for right at the first try, 5 after a mistake.
 * Kept on this device, so the medal at the end counts every event she did.
 */
const KEY = 'day1:gym-scores'
let book: Record<string, number[]> = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
})()
const subs = new Set<() => void>()
const saveBook = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(book))
  } catch {
    /* private mode */
  }
  subs.forEach((f) => f())
}
export const resetScores = () => ((book = {}), saveBook())
const startEvent = (e: string) => ((book[e] = []), saveBook())
const addScore = (e: string, n: number) => ((book[e] ??= []).push(n), saveBook())
export const totals = () => {
  const all = Object.values(book).flat()
  return { got: all.reduce((a, b) => a + b, 0), max: all.length * 10 }
}
function useTotals() {
  const [t, setT] = useState(totals())
  useEffect(() => {
    const f = () => setT(totals())
    subs.add(f)
    return () => void subs.delete(f)
  }, [])
  return t
}

/** the score in the step bar */
export function ScoreChip() {
  const { got } = useTotals()
  return (
    <span className="score-chip" title="Puanın" data-testid="score">
      <Trophy size={20} /> {got}
    </span>
  )
}

/* ------------------------------------------------------------------ pictures */
const missing = new Set<string>()
/** the first picture of the list that exists (new competition poses fall back to the old gym poses) */
function Pose({ keys, cls }: { keys: string[]; cls: string }) {
  const [, redraw] = useState(0)
  const k = keys.find((x) => !missing.has(x))
  if (!k) return null
  return <img key={k} className={cls} src={img(k)} alt="" draggable={false} onError={() => (missing.add(k), redraw((n) => n + 1))} />
}

type Mood = 'calm' | 'happy' | 'sad'
const JUDGES = [
  { id: 'a', icon: '👵' },
  { id: 'b', icon: '🧔' },
  { id: 'c', icon: '👩' },
]
const FACE: Record<Mood, string> = { calm: '🙂', happy: '😃', sad: '😕' }

/** the judges' table: three judges, each lifts a score card one after the other */
function Judges({ mood, score, k, small }: { mood: Mood; score: number | null; k: number; small?: boolean }) {
  return (
    <div className={'judges' + (small ? ' small' : '')}>
      {JUDGES.map((j, n) => (
        <div className={'judge ' + mood} key={j.id}>
          {score !== null && (
            <span key={k} className={'paddle s' + score} style={{ animationDelay: n * 0.32 + 's' }}>
              {score}
            </span>
          )}
          <JudgePic id={j.id} mood={mood} icon={j.icon} />
        </div>
      ))}
      <div className="judge-desk" />
    </div>
  )
}
function JudgePic({ id, mood, icon }: { id: string; mood: Mood; icon: string }) {
  const k = `judge/${id}-${mood}`
  const [, redraw] = useState(0)
  if (missing.has(k))
    return (
      <span className="judge-pic emoji-judge">
        {icon}
        <i>{FACE[mood]}</i>
      </span>
    )
  return <img className="judge-pic" src={img(k)} alt="" draggable={false} onError={() => (missing.add(k), redraw((n) => n + 1))} />
}
const cardSounds = (n: number) => [0, 1, 2].forEach((i) => setTimeout(() => sfx(n === 10 ? 'ding' : 'pop'), 380 + i * 320))

/* ------------------------------------------------------------------ an event on the mat */
export interface EventPose {
  /** Alya waiting for the question */
  idle: string
  /** Alya doing the move after the right answer */
  move: (r: Round) => string
}
type Phase = 'ready' | 'perform' | 'cheer' | 'oops' | 'sad'

/**
 * One judged event. The question is on the side, Alya is on the mat in front of the judges.
 * Right at the first try: Alya does the move, the judges lift 10, 10, 10 and the crowd claps.
 * A mistake: Alya wobbles and is a little sad, the judges lift 5; she still finds the right answer and does the move.
 */
export function Stage({ event, title, rounds: given, pose, onDone }: { event: string; title: string; rounds: Round[]; pose: EventPose; onDone: () => void }) {
  const [rounds] = useState(given)
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [right, setRight] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>('ready')
  const [cardKey, setCardKey] = useState(0)
  const timers = useRef<number[]>([])
  const later = (f: () => void, ms: number) => timers.current.push(window.setTimeout(f, ms))
  const r = rounds[i]
  const opts = useMemo(() => shuffle(r.options), [r.key])
  const { got } = useTotals()

  useEffect(() => startEvent(event), [event])
  useEffect(() => {
    setWrong([])
    setRight(false)
    setScore(null)
    setPhase('ready')
    const t = r.ask ? setTimeout(() => play(r.ask!.voice, r.ask!.text), 250) : 0
    return () => {
      clearTimeout(t)
      timers.current.forEach(clearTimeout)
      timers.current = []
    }
  }, [r.key])

  async function sayRight(first: boolean) {
    if (r.say) await play(r.say.voice, r.say.text)
    if (first) play('en', JUDGE.ten.en)
  }
  function choose(id: string) {
    if (right) return
    if (id === r.answer) {
      const first = score === null
      setRight(true)
      won({ quiet: true, cheer: false })
      sfx('good')
      setPhase('perform')
      later(() => setPhase('cheer'), 1500)
      if (first) {
        setScore(10)
        addScore(event, 10)
        setCardKey((k) => k + 1)
        cardSounds(10)
        later(() => sfx('applause'), 1300)
      }
      sayRight(first)
    } else {
      missed()
      setWrong((w) => [...w, id])
      if (score === null) {
        setScore(5)
        addScore(event, 5)
        setCardKey((k) => k + 1)
        setPhase('oops')
        later(() => setPhase((p) => (p === 'oops' ? 'sad' : p)), 1100)
        cardSounds(5)
        later(() => sfx('aww'), 250)
        later(() => play('en', JUDGE.five.en), 1300)
      }
    }
  }
  const markOf = (id: string): Mark => (right ? (id === r.answer ? 'right' : 'dim') : wrong.includes(id) ? 'wrong' : wrong.length >= 2 && id === r.answer ? 'show' : 'idle')
  const alya: Record<Phase, string[]> = {
    ready: [pose.idle],
    perform: [pose.move(r)],
    cheer: score === 10 ? ['comp/yay', 'gym/v'] : [pose.move(r)],
    oops: ['comp/oops', pose.idle],
    sad: ['comp/sad', pose.idle],
  }
  const mood: Mood = score === null ? 'calm' : score === 10 ? 'happy' : 'sad'
  return (
    <>
      <div className="body quiz comp">
        <div className="arena">
          <div className="arena-board">
            <b>{title}</b>
            <span>
              <Trophy size={18} /> {got}
            </span>
          </div>
          <div className="arena-mat">
            <div className="mat-shadow" />
            <Pose keys={alya[phase]} cls={'arena-alya ' + phase} />
          </div>
          <Judges mood={mood} score={score} k={cardKey} />
        </div>
        <div className="quiz-side">
          {r.ask && (
            <button className="btn btn-sun ask-btn" onClick={() => play(r.ask!.voice, r.ask!.text)} aria-label="Listen again">
              <Volume2 size={34} />
            </button>
          )}
          {r.visual && <div className="comp-visual">{r.visual}</div>}
          {(r.caption || r.captionDone) && <div className="caption">{right && r.captionDone ? r.captionDone : r.caption}</div>}
          <div className={'options ' + (r.layout ?? 'words')}>
            {opts.map((o) => (
              <Choice key={o.id} mark={markOf(o.id)} onClick={() => choose(o.id)}>
                {o.body}
                {right && o.id === r.answer && o.tr && <span className="opt-tr">{o.tr}</span>}
                {markOf(o.id) === 'right' && (
                  <span className="tick-mark">
                    <Check size={26} strokeWidth={4} />
                  </span>
                )}
              </Choice>
            ))}
          </div>
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {rounds.map((x, k) => (
              <span key={x.key} className={'dot' + (k < i || (k === i && right) ? ' done' : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        ready={right}
        next={() => (i + 1 < rounds.length ? setI(i + 1) : onDone())}
        nextLabel={i + 1 < rounds.length ? 'Next' : 'Finish'}
      />
    </>
  )
}

/* ------------------------------------------------------------------ judged games (trampoline, writing) */
/** wraps a game: after every right answer the judges pop up for a moment with 10 (first try) or 5 */
export function Judged({ event, children }: { event: string; children: ReactNode }) {
  const [toast, setToast] = useState<{ n: number; k: number } | null>(null)
  useEffect(() => {
    startEvent(event)
    let miss = false
    return onGame((e) => {
      if (e.kind !== 'right') {
        miss = true
        return
      }
      const n = miss ? 5 : 10
      miss = false
      addScore(event, n)
      const k = Date.now()
      setToast({ n, k })
      cardSounds(n)
      setTimeout(() => setToast((t) => (t && t.k === k ? null : t)), 2200)
    })
  }, [event])
  return (
    <>
      {children}
      {toast && (
        <div className="judge-toast" key={toast.k} aria-hidden>
          <Judges mood={toast.n === 10 ? 'happy' : 'sad'} score={toast.n} k={toast.k} small />
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ the medal ceremony */
export function Awards({ onDone }: { onDone: () => void }) {
  const { got, max } = totals()
  const p = max ? got / max : 1
  const medal = p >= 0.8 ? 'gold' : p >= 0.6 ? 'silver' : 'bronze'
  const [shown, setShown] = useState(0)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    sfx('whistle')
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const f = Math.min(1, (now - start) / 2200)
      setShown(Math.round(got * f))
      if (f < 1) raf = requestAnimationFrame(tick)
      else {
        setReady(true)
        sfx('star')
        sfx('applause')
        setTimeout(() => play('en', MEDALS[medal].en), 500)
      }
    }
    const t = setTimeout(() => (raf = requestAnimationFrame(tick)), 900)
    return () => (clearTimeout(t), cancelAnimationFrame(raf))
  }, [got, medal])
  const stars = medal === 'gold' ? 3 : medal === 'silver' ? 2 : 1
  return (
    <>
      <div className="body awards">
        <div className="awards-stage">
          <Pose keys={['gym/podium']} cls="awards-alya" />
          <Judges mood="happy" score={ready ? 10 : null} k={1} />
        </div>
        <div className="panel awards-card">
          <div className="awards-label">Score · Puan</div>
          <div className="awards-score">
            {shown}
            <small> / {max}</small>
          </div>
          {ready && (
            <div className="awards-medal">
              <img className={'medal-img ' + medal} src={img('gear/medal')} alt="" draggable={false} />
              <div className="awards-stars">{'★'.repeat(stars) + '☆'.repeat(3 - stars)}</div>
              <b>{MEDALS[medal].en}</b>
              <span className="cap-tr">{MEDALS[medal].tr}</span>
            </div>
          )}
        </div>
      </div>
      {/* a new competition starts from zero (an event played again only replaces its own scores) */}
      <Foot ready={ready} next={() => (resetScores(), onDone())} nextLabel="Finish" />
    </>
  )
}
