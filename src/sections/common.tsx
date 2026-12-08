import { useState } from 'react'
import { gapText, type Gap, type Line, type Voice } from '../content'
import type { FlipCard } from '../components/Deck'
import { Solved, type Round } from '../components/Quiz'
import { img } from '../components/ui'
import { play } from '../audio'

/** a long question with its own pink TR button: the Turkish appears under it and is read aloud */
export function AskTr({ line }: { line: Line }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="q-text ask-tr">
      <span>
        {line.en}{' '}
        <button
          className="tr-mini"
          aria-label="Türkçesi"
          onClick={(e) => {
            e.stopPropagation()
            setOpen(true)
            play('tr', line.tr)
          }}
        >
          TR
        </button>
      </span>
      {open && <small>{line.tr}</small>}
    </span>
  )
}

/** a picture from public/assets; if it is missing (not drawn yet) the emoji stands in */
export function Pic({ k, cls = 'big-pic', icon }: { k?: string; cls?: string; icon?: string }) {
  // remember WHICH picture failed: React may reuse this component for the next picture
  const [bad, setBad] = useState<string | null>(null)
  if (!k || bad === k) return icon ? <span className={cls + ' emoji-pic'}>{icon}</span> : null
  return <img className={cls} src={img(k)} alt="" draggable={false} onError={() => setBad(k)} />
}

/** the sentence with a gap: "I've got ___ apple." */
export const GapText = ({ pre, post, fill }: { pre: string; post: string; fill?: string }) => (
  <span className="q-text">
    {pre} {fill ? <span className="fill">{fill}</span> : <span className="blank">___</span>} {post}
  </span>
)

/** a quiz round from a gap sentence */
export const gapRound = (g: Gap, extra: Partial<Round> = {}): Round => ({
  key: g.key,
  visual: g.pic ? <Pic k={g.pic} /> : undefined,
  caption: <GapText pre={g.pre} post={g.post} />,
  captionDone: <Solved tr={g.tr}>{gapText(g)}</Solved>,
  options: g.options.map((o) => ({ id: o, body: <span className="opt-text">{o}</span> })),
  answer: g.answer,
  say: { voice: 'en', text: gapText(g) },
  ...extra,
})

/** a flash card: picture and English on the front, Turkish on the back */
export const picCard = (key: string, pic: string | undefined, en: string, tr: string, opts: { voice?: Voice; icon?: string; big?: boolean } = {}): FlipCard => ({
  key,
  front: (
    <>
      <Pic k={pic} cls="card-pic" icon={opts.icon} />
      <span className={opts.big === false ? 'card-sentence' : 'big-word'}>{en}</span>
    </>
  ),
  back: <span className={opts.big === false ? 'card-sentence tr-s' : 'big-tr'}>{tr}</span>,
  say: [{ voice: opts.voice ?? 'en', text: en }],
  sayBack: [{ voice: 'tr', text: tr }],
})
/** a sentence card */
export const lineCard = (key: string, pic: string | undefined, l: Line, voice: Voice = 'en', icon?: string) => picCard(key, pic, l.en, l.tr, { voice, icon, big: false })
