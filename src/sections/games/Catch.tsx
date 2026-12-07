import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Volume2 } from 'lucide-react'
import type { Line } from '../../content'
import { play, sfx } from '../../audio'
import { right, wrong } from '../../game'
import { Foot, shuffle } from '../../components/ui'

const GOAL = 5
type Drop = { id: number; s: string; x: number; y: number; speed: number }
export interface CatchItem {
  id: string
  node: (size: number) => ReactNode
  /** "Catch the apples!" */
  ask: Line
  tr: string
}

/**
 * Catcher: things fall from the sky, move the tray (finger, mouse or arrow keys) and catch only
 * the thing the teacher says. Three rounds, five catches each. Slow and friendly.
 */
export function Catch({ items, onDone, done: doneText = 'Great catching! · Harika yakaladın!' }: { items: CatchItem[]; onDone: () => void; done?: string }) {
  const targets = useMemo(() => shuffle(items.map((s) => s.id)).slice(0, 3), [items])
  const item = (id: string) => items.find((x) => x.id === id)!
  const [round, setRound] = useState(0)
  const target = targets[round]
  const [got, setGot] = useState(0)
  const [drops, setDrops] = useState<Drop[]>([])
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null)
  const basket = useRef(50) // % from the left
  const live = useRef<Drop[]>([])
  const [bx, setBx] = useState(50)
  const area = useRef<HTMLDivElement>(null)
  const done = round >= targets.length
  const roundDone = got >= GOAL

  useEffect(() => {
    if (done) return
    setGot(0)
    live.current = []
    setDrops([])
    const t = setTimeout(() => play('en', item(target).ask.en), 200)
    return () => clearTimeout(t)
  }, [round, target, done])

  // the game loop: new shapes from the top, everything falls, the basket catches
  useEffect(() => {
    if (done || roundDone) return
    let raf = 0
    let last = performance.now()
    let spawn = 0
    let id = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      spawn -= dt
      // the falling shapes live in a ref: side effects (sounds, tickets) happen once per catch
      let next = live.current.map((d) => ({ ...d, y: d.y + d.speed * dt }))
      if (spawn <= 0) {
        spawn = 1.15
        const sh = Math.random() < 0.45 ? target : shuffle(items.map((x) => x.id).filter((x) => x !== target))[0]
        next.push({ id: ++id + now, s: sh, x: 8 + Math.random() * 84, y: -10, speed: 17 + Math.random() * 6 })
      }
      const keep: Drop[] = []
      for (const d of next) {
        if (d.y >= 80 && d.y < 92 && Math.abs(d.x - basket.current) < 11) {
          if (d.s === target) {
            right({ quiet: true })
            sfx('pop')
            setGot((g) => g + 1)
            setFlash('good')
          } else {
            wrong()
            setFlash('bad')
          }
          setTimeout(() => setFlash(null), 300)
          continue
        }
        if (d.y < 110) keep.push(d)
      }
      next = keep
      live.current = next
      setDrops(next)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') move(basket.current - 6)
      if (e.key === 'ArrowRight') move(basket.current + 6)
    }
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', key)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, roundDone, done])

  useEffect(() => {
    if (roundDone && !done) {
      live.current = []
      setDrops([])
      sfx('applause')
    }
  }, [roundDone, done])

  function move(x: number) {
    basket.current = Math.max(10, Math.min(90, x))
    setBx(basket.current)
  }
  const follow = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect()
    move(((e.clientX - r.left) / r.width) * 100)
  }
  const tr = target ? item(target).tr : ''
  return (
    <>
      <div className="body catch-body">
        <div className="hide-ask">
          {!done && (
            <>
              <button className="btn btn-sun round" aria-label="Listen" onClick={() => play('en', item(target).ask.en)}>
                <Volume2 size={28} />
              </button>
              <span className="q-text">{item(target).ask.en}</span>
              {item(target).node(54)}
              <span className="catch-count" data-testid="catch-count">
                {Math.min(got, GOAL)} / {GOAL}
              </span>
            </>
          )}
          {done && <span className="q-text">{doneText}</span>}
        </div>
        <div className={'catch-area' + (flash ? ' ' + flash : '')} ref={area} onPointerMove={follow} onPointerDown={follow} style={{ touchAction: 'none' }}>
          {drops.map((d) => (
            <span key={d.id} className="falling" style={{ left: d.x + '%', top: d.y + '%' }}>
              {item(d.s).node(64)}
            </span>
          ))}
          {roundDone && !done && (
            <div className="catch-win">
              <span className="q-text">{GOAL} / {GOAL} ★</span>
              <span className="cap-tr">{tr}: tamam!</span>
            </div>
          )}
          <span className="basket" style={{ left: bx + '%' }}>
            <span className="basket-rim" />
          </span>
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {targets.map((t, k) => (
              <span key={t} className={'dot' + (k < round || (k === round && roundDone) ? ' done' : k === round ? ' now' : '')} />
            ))}
          </span>
        }
        ready={roundDone || done}
        next={() => (done || round + 1 >= targets.length ? onDone() : setRound(round + 1))}
        nextLabel={round + 1 < targets.length ? 'Next' : 'Finish'}
      />
    </>
  )
}
