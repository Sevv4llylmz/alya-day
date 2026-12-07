import { GAPS, GT, ME, ME_GAPS, TT, TWINS, TWO_WAYS, YOU, type Line } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { shuffle } from '../components/ui'
import { Balloons } from './games/Balloons'
import { Write, wordItems } from './games/Write'
import { Pic, gapRound } from './common'
import type { StepDef } from './Section'

/** the twin words side by side; the letters that differ are what she must look at */
const twinCards = () =>
  TWINS.map((t) => ({
    key: t.id,
    front: (
      <span className="twin-row">
        {t.words.map((w) => (
          <span key={w.w} className="twin-word">
            {w.w}
          </span>
        ))}
      </span>
    ),
    back: (
      <>
        <span className="twin-row">
          {t.words.map((w) => (
            <span key={w.w} className="twin-word tr">
              <small>{w.w}</small>
              {w.tr}
            </span>
          ))}
        </span>
        <span className="card-sentence tr-s">{t.hint}</span>
      </>
    ),
    say: t.words.map((w) => ({ voice: 'en' as const, text: w.w })),
    sayBack: [...t.words.map((w) => ({ voice: 'tr' as const, text: w.tr })), { voice: 'tr' as const, text: t.hint }],
  }))

const meCards = () =>
  [...ME, ...YOU].map((m) => ({
    key: m.w,
    front: (
      <>
        <Pic k={m.pic} cls="card-pic" />
        <span className="big-word">{m.w}</span>
        <span className="card-sentence">{m.ex.en}</span>
      </>
    ),
    back: (
      <>
        <span className="card-sentence tr-s">{m.rule}</span>
        <span className="card-sentence tr-s">{m.ex.tr}</span>
      </>
    ),
    say: [
      { voice: 'en' as const, text: m.w },
      { voice: 'alya' as const, text: m.ex.en },
    ],
    sayBack: [{ voice: 'tr' as const, text: m.rule }],
  }))

/** one word, two meanings: hear a sentence, pick its picture */
function twoRounds(): Round[] {
  const side = (s: { line: Line; pic: string; icon?: string }) => (s.pic ? <Pic k={s.pic} cls="opt-pic" /> : <span className="opt-pic emoji-pic">{s.icon}</span>)
  // both sentences of a word, one after the other: the same word, two different pictures
  return shuffle(TWO_WAYS)
    .slice(0, 5)
    .flatMap((t) =>
      shuffle([t.a, t.b]).map((s, k) => {
        const other = s === t.a ? t.b : t.a
        return {
          key: t.w + k,
          ask: { voice: 'en', text: s.line.en },
          caption: (
            <span className="q-text">
              {s.line.en.split(new RegExp(`(\\b${t.w}\\b)`, 'i')).map((part, j) => (j % 2 ? <b key={j} className="fill">{part}</b> : part))}
            </span>
          ),
          captionDone: <Solved tr={s.line.tr}>{s.line.en}</Solved>,
          options: [
            { id: 'me', body: side(s) },
            { id: 'other', body: side(other) },
          ],
          answer: 'me',
          say: { voice: 'en', text: s.line.en },
          layout: 'pics',
        } as Round
      }),
    )
}

const twinWords = TWINS.flatMap((t) => t.words).filter((w) => w.w.length > 3)
export const twinSteps: StepDef[] = [
  { name: 'Twin words', line: TT.twins, render: (done) => <Deck wide onDone={done} cards={twinCards()} /> },
  { name: 'Magnifier', line: TT.magnifier, render: (done) => <Quiz rounds={shuffle(GAPS).slice(0, 10).map((g) => gapRound(g))} onDone={done} /> },
  { name: 'I, me, my, mine', line: TT.me, render: (done) => <Deck onDone={done} cards={meCards()} /> },
  { name: 'Me or mine?', line: TT.meGame, render: (done) => <Quiz rounds={shuffle(ME_GAPS).map((g) => gapRound(g))} onDone={done} /> },
  { name: 'Two meanings', line: TT.two, render: (done) => <Quiz rounds={twoRounds()} onDone={done} /> },
  { name: 'Balloons', line: GT.balloons, render: (done) => <Balloons words={twinWords} onDone={done} /> },
  { name: 'Write', line: GT.write, render: (done) => <Write items={wordItems(twinWords)} onDone={done} /> },
]
