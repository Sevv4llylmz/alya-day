/**
 * Info cards: one face, English and Turkish together, laid out as a little chart
 * (no long sentences, every point on its own line, the important letters in colour).
 */
import { ArrowDown, ArrowRight, Check, X } from 'lucide-react'
import { play } from '../audio'
import { GOT_CHART, HAVE_TIP, PRONOUNS, type MeCard, type Twin, type Voice } from '../content'
import type { FlipCard } from '../components/Deck'
import { Pic } from './common'

type Say = { voice: Voice; text: string }
const cap = (w: string) => (w === 'I' ? 'I' : w[0].toUpperCase() + w.slice(1))
/** a part of the card she can tap to hear just that part */
const Tap = ({ say, cls, children }: { say: Say[]; cls?: string; children: React.ReactNode }) => (
  <span
    className={'tap ' + (cls ?? '')}
    onClick={async (e) => {
      e.stopPropagation()
      for (const s of say) if (!(await play(s.voice, s.text))) return
    }}
  >
    {children}
  </span>
)

/** "T[ue]sday": the letters in brackets are coloured and underlined */
export const Marked = ({ mark }: { mark: string }) => (
  <>
    {mark.split(/(\[[^\]]+\])/).map((p, i) =>
      p.startsWith('[') ? (
        <span key={i} className="diff">
          {p.slice(1, -1)}
        </span>
      ) : (
        p
      ),
    )}
  </>
)

/** I, you, we, they → have · he, she, it → has */
export function haveChart(): FlipCard {
  const group = (verb: 'have' | 'has') => {
    const ps = PRONOUNS.filter((p) => p.verb === verb)
    return (
      <span className={'chart-group g-' + verb}>
        <span className="chart-list">
          {ps.map((p) => (
            <Tap key={p.w} cls="chart-row" say={[{ voice: 'en', text: `${cap(p.w)} ${verb}.` }]}>
              <Pic k={p.pic} cls="chart-pic" />
              <b>{p.w}</b>
              <small>{p.tr}</small>
            </Tap>
          ))}
        </span>
        <ArrowRight className="chart-arrow" size={54} strokeWidth={3} />
        <span className={'chart-verb be-' + verb}>{verb}</span>
      </span>
    )
  }
  return {
    key: 'have-chart',
    front: (
      <span className="chart">
        {group('have')}
        {group('has')}
        <span className="chart-tip">
          <span className="be-has-chip">he is → he has</span>
          <span>{HAVE_TIP.tr}</span>
        </span>
      </span>
    ),
    say: PRONOUNS.map((p) => ({ voice: 'en' as const, text: `${cap(p.w)} ${p.verb}.` })),
  }
}

/** I've got ✓ bende var · I haven't got ✗ bende yok */
export function gotChart(): FlipCard {
  const row = (ok: boolean) => (
    <Tap cls={'got-row ' + (ok ? 'ok' : 'not')} say={[{ voice: 'alya', text: ok ? GOT_CHART.got : GOT_CHART.havent }, { voice: 'tr', text: ok ? GOT_CHART.yes : GOT_CHART.no }]}>
      <Pic k={ok ? 'alya/got' : 'alya/havent'} cls="got-pic" />
      <span className="got-mark">{ok ? <Check size={40} strokeWidth={4} /> : <X size={40} strokeWidth={4} />}</span>
      <b>{ok ? GOT_CHART.got : GOT_CHART.havent}</b>
      <ArrowRight size={36} strokeWidth={3} />
      <span className="got-tr">{ok ? GOT_CHART.yes : GOT_CHART.no}</span>
    </Tap>
  )
  return {
    key: 'got-chart',
    front: (
      <span className="chart got-chart">
        {row(true)}
        {row(false)}
      </span>
    ),
    say: [
      { voice: 'alya', text: GOT_CHART.got },
      { voice: 'tr', text: GOT_CHART.yes },
      { voice: 'alya', text: GOT_CHART.havent },
      { voice: 'tr', text: GOT_CHART.no },
    ],
  }
}

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
/** twin words: big words side by side, the different letters in colour, the Turkish under an arrow */
export function twinCard(t: Twin): FlipCard {
  return {
    key: t.id,
    front: (
      <span className="twin-card">
        <span className={'twin-cols n' + t.cols.length}>
          {t.cols.map((c) => (
            <Tap key={c.w} cls="twin-col" say={[{ voice: 'en', text: c.w }, { voice: 'tr', text: c.tr }]}>
              <span className={'twin-icon' + (/^\d+$/.test(c.icon) ? ' num' : '')}>{c.icon}</span>
              <span className="twin-big">
                <Marked mark={c.mark} />
              </span>
              <ArrowDown className="twin-arrow" size={26} strokeWidth={3} />
              <span className="twin-tr">{c.tr}</span>
              {c.ex && <span className="twin-ex">{c.ex}</span>}
            </Tap>
          ))}
        </span>
        {t.week && (
          <span className="week">
            {WEEK.map((d, i) => (
              <span key={d} className={'wd' + (i === 1 || i === 3 ? ' on' : '')}>
                <small>{i + 1}</small>
                {d}
              </span>
            ))}
          </span>
        )}
        <span className="twin-notes">
          {t.notes.map((n) => (
            <span key={n}>💡 {n}</span>
          ))}
        </span>
      </span>
    ),
    say: [...t.cols.flatMap((c) => [{ voice: 'en' as const, text: c.w }, { voice: 'tr' as const, text: c.tr }, ...(c.ex ? [{ voice: 'en' as const, text: c.ex }] : [])]), ...t.notes.map((n) => ({ voice: 'tr' as const, text: n }))],
  }
}

/** I · me · my · mine side by side with their Turkish */
export function meOverview(list: MeCard[], key: string): FlipCard {
  return {
    key,
    front: (
      <span className="me-over">
        {list.map((m) => (
          <Tap key={m.w} cls="me-col" say={[{ voice: 'en', text: m.w }, { voice: 'tr', text: m.tr }]}>
            <b>{m.w}</b>
            <ArrowDown size={24} strokeWidth={3} />
            <span>{m.tr}</span>
          </Tap>
        ))}
      </span>
    ),
    say: list.flatMap((m) => [
      { voice: 'en' as const, text: m.w },
      { voice: 'tr' as const, text: m.tr },
    ]),
  }
}

/** one word: what it means, when to use it, and one example with the word in colour */
export function meCard(m: MeCard): FlipCard {
  const parts = m.ex.en.split(new RegExp(`(\\b${m.w}\\b)`, 'i'))
  return {
    key: m.w,
    front: (
      <span className="me-card">
        <Pic k={m.pic} cls="me-pic" />
        <span className="me-text">
          <span className="me-head">
            <b>{m.w}</b>
            <ArrowRight size={34} strokeWidth={3} />
            <span>{m.tr}</span>
          </span>
          <span className="me-when">
            <small>Ne zaman?</small>
            {m.when}
          </span>
          <Tap cls="me-ex" say={[{ voice: 'alya', text: m.ex.en }, { voice: 'tr', text: m.ex.tr }]}>
            <span className="me-en">{parts.map((p, i) => (i % 2 ? <span key={i} className="diff">{p}</span> : p))}</span>
            <span className="me-tr">{m.ex.tr}</span>
          </Tap>
        </span>
      </span>
    ),
    say: [
      { voice: 'en', text: m.w },
      { voice: 'tr', text: m.tr },
      { voice: 'tr', text: m.when },
      { voice: 'alya', text: m.ex.en },
      { voice: 'tr', text: m.ex.tr },
    ],
  }
}
