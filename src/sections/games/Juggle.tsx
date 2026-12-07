import { useEffect, useMemo, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { lookAlikes, numWord } from '../../content'
import { play } from '../../audio'
import { right, wrong } from '../../game'
import { Foot, shuffle } from '../../components/ui'

type Ball = { n: number; x: number; y: number; vx: number; vy: number }
const COLORS = ['#f7d77b', '#9fe3e1', '#f6b8d0', '#d6c2f1']

/** Juggling balls: four number balls bounce around the ring; tap the number you hear. */
export function Juggle({ onDone }: { onDone: () => void }) {
  const targets = useMemo(() => shuffle(Array.from({ length: 100 }, (_, k) => k + 1)).slice(0, 8), [])
  const [i, setI] = useState(0)
  const n = targets[i]
  const [balls, setBalls] = useState<Ball[]>([])
  const [hit, setHit] = useState<number | null>(null)
  const [miss, setMiss] = useState<number | null>(null)
  const solved = hit === n
  const live = useRef<Ball[]>([])

  useEffect(() => {
    const nums = shuffle([n, ...shuffle(lookAlikes(n)).slice(0, 3)])
    live.current = nums.map((x, k) => ({ n: x, x: 15 + k * 23, y: 30 + (k % 2) * 30, vx: (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 5), vy: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 5) }))
    setBalls(live.current)
    setHit(null)
    const t = setTimeout(() => play('en', numWord(n)), 250)
    return () => clearTimeout(t)
  }, [n])

  // balls fly around and bounce off the edges; they stop when the right one is caught
  useEffect(() => {
    if (solved) return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      live.current = live.current.map((b) => {
        let { x, y, vx, vy } = b
        x += vx * dt
        y += vy * dt
        if (x < 9 || x > 91) (vx = -vx), (x = Math.max(9, Math.min(91, x)))
        if (y < 12 || y > 86) (vy = -vy), (y = Math.max(12, Math.min(86, y)))
        return { ...b, x, y, vx, vy }
      })
      setBalls(live.current)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [solved, n])

  function tap(b: Ball) {
    if (solved) return
    if (b.n === n) {
      setHit(n)
      right()
      setTimeout(() => play('en', numWord(n)), 200)
    } else {
      wrong()
      setMiss(b.n)
      setTimeout(() => setMiss(null), 450)
    }
  }
  return (
    <>
      <div className="body juggle-body">
        <div className="hide-ask">
          <button className="btn btn-sun round" aria-label="Listen" onClick={() => play('en', numWord(n))}>
            <Volume2 size={28} />
          </button>
          {solved && (
            <span className="q-text">
              {n} · {numWord(n)}
            </span>
          )}
        </div>
        <div className="juggle-area">
          {balls.map((b, k) => (
            <button
              key={b.n}
              className={'juggle-ball' + (hit === b.n ? ' hit' : '') + (miss === b.n ? ' wobble' : '') + (solved && hit !== b.n ? ' dim' : '')}
              style={{ left: b.x + '%', top: b.y + '%', ['--c' as string]: COLORS[k % 4] }}
              onClick={() => tap(b)}
              data-n={b.n}
            >
              {b.n}
            </button>
          ))}
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {targets.map((t, k) => (
              <span key={t} className={'dot' + (k < i || (k === i && solved) ? ' done' : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        ready={solved}
        next={() => (i + 1 < targets.length ? setI(i + 1) : onDone())}
      />
    </>
  )
}
