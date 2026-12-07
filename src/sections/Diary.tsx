import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Volume2 } from 'lucide-react'
import { DIARY_BLANKS, DIARY_CARDS, DIARY_END, DIARY_INTRO, DIARY_PAGES, DT, GT, diaryText, type DiaryLine } from '../content'
import { play } from '../audio'
import { right as won, wrong as missed } from '../game'
import { Deck } from '../components/Deck'
import { Choice, Foot, shuffle, type Mark } from '../components/ui'
import { Train } from './games/Train'
import { Write, blankItems } from './games/Write'
import { Pic, lineCard } from './common'
import type { StepDef } from './Section'

/**
 * The diary page: on the left the open notebook, on the right a picture and the sentence with a gap.
 * Every right answer is written into the notebook in Alya's handwriting and read aloud by her.
 */
function DiaryPage({ page, onDone }: { page: DiaryLine[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [ok, setOk] = useState(false)
  const d = page[i]
  const finished = i >= page.length
  const opts = useMemo(() => (d ? shuffle(d.options) : []), [d])
  useEffect(() => {
    const t = setTimeout(() => play('alya', DIARY_INTRO.en), 250)
    return () => clearTimeout(t)
  }, [])
  function choose(o: string) {
    if (ok || finished) return
    if (o === d.answer) {
      setOk(true)
      won()
      play('alya', diaryText(d))
      setTimeout(() => {
        setOk(false)
        setWrong([])
        if (i + 1 >= page.length) setTimeout(() => play('alya', DIARY_END.en), 2600)
        setI(i + 1)
      }, 1900)
    } else {
      missed()
      setWrong((w) => [...w, o])
    }
  }
  const mark = (o: string): Mark => (ok ? (o === d.answer ? 'right' : 'dim') : wrong.includes(o) ? 'wrong' : wrong.length >= 2 && o === d.answer ? 'show' : 'idle')
  const written = page.slice(0, ok ? i + 1 : i)
  const book = useRef<HTMLDivElement>(null)
  // the newest line is always in sight (on a phone the notebook is short)
  useEffect(() => {
    book.current?.scrollTo({ top: book.current.scrollHeight, behavior: 'auto' })
  }, [written.length, finished])
  return (
    <>
      <div className="body diary-body">
        <div className="diary-book" data-testid="diary" ref={book}>
          <div className="diary-lines">
            <p className="hand">{DIARY_INTRO.en}</p>
            {written.map((x, k) => (
              <p key={x.key} className={'hand' + (k === written.length - 1 && ok ? ' writing' : '')}>
                {diaryText(x)}
              </p>
            ))}
            {finished && (
              <>
                <p className="hand writing">{DIARY_END.en}</p>
                <p className="hand sign">Alya ♡</p>
              </>
            )}
          </div>
        </div>
        <div className="diary-side">
          {!finished ? (
            <>
              <div className="diary-pic">
                <Pic k={d.pic} cls="big-pic" icon={d.icon} />
                {d.pic && d.icon && d.icon.length <= 2 && <span className="diary-badge">{d.icon}</span>}
              </div>
              <div className="caption">
                <span className="q-text">
                  {d.pre} {ok ? <span className="fill">{d.answer}</span> : <span className="blank">___</span>}
                  {d.post}
                </span>
                {ok && <span className="cap-tr">{d.tr}</span>}
              </div>
              <div className="options words">
                {opts.map((o) => (
                  <Choice key={o} mark={mark(o)} onClick={() => choose(o)}>
                    <span className="opt-text">{o}</span>
                    {mark(o) === 'right' && (
                      <span className="tick-mark">
                        <Check size={26} strokeWidth={4} />
                      </span>
                    )}
                  </Choice>
                ))}
              </div>
            </>
          ) : (
            <div className="diary-done">
              <Pic k="diary/hug" cls="big-pic" />
              <span className="q-text">{DT.done.en}</span>
              <button className="btn btn-sun round" aria-label="Listen" onClick={async () => {
                  for (const t of [DIARY_INTRO.en, ...page.map(diaryText), DIARY_END.en]) if (!(await play('alya', t))) return
                }}>
                <Volume2 size={28} />
              </button>
            </div>
          )}
        </div>
      </div>
      <Foot
        left={
          <span className="dots">
            {page.map((x, k) => (
              <span key={x.key} className={'dot' + (k < i || (k === i && ok) ? ' done' : k === i ? ' now' : '')} />
            ))}
          </span>
        }
        ready={finished}
        next={onDone}
      />
    </>
  )
}

const DIARY_TRAIN = DIARY_PAGES.flat().map((d) => ({ en: diaryText(d), tr: d.tr, pic: d.pic ?? 'diary/write' }))
export const diarySteps: StepDef[] = [
  { name: 'My diary', line: DT.cards, render: (done) => <Deck wide onDone={done} cards={DIARY_CARDS.map((l, k) => lineCard('d' + k, ['diary/show', 'diary/write', 'alya/happy', 'diary/think', 'alya/got', 'alya/havent', 'diary/hug', 'diary/hug'][k], l, 'alya'))} /> },
  { name: 'Tuesday page', line: DT.page, render: (done) => <DiaryPage page={DIARY_PAGES[0]} onDone={done} /> },
  { name: 'Thursday page', line: DT.page2, render: (done) => <DiaryPage page={DIARY_PAGES[1]} onDone={done} /> },
  { name: 'Train', line: GT.train, render: (done) => <Train sentences={DIARY_TRAIN} onDone={done} count={5} /> },
  { name: 'Write', line: GT.writeBlank, render: (done) => <Write items={blankItems(DIARY_BLANKS)} onDone={done} /> },
]
