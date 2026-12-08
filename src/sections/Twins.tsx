import { GAPS, GT, ME, ME_GAPS, TT, TWINS, TWO_WAYS, YOU, type TwoSide } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { shuffle } from '../components/ui'
import { Balloons } from './games/Balloons'
import { Write, wordItems } from './games/Write'
import { Pic, gapRound } from './common'
import { meCard, meOverview, twinCard } from './info'
import type { StepDef } from './Section'

/**
 * One word, two meanings: she hears the sentence and sees it with the word in colour,
 * then picks what the word MEANS here; every choice has its own picture and Turkish meaning.
 */
export function twoRounds(): Round[] {
  const choice = (s: TwoSide) => (
    <span className="mean-opt">
      <Pic k={s.pic || undefined} cls="mean-pic" icon={s.icon} />
      <span className="mean-word">{s.mean}</span>
    </span>
  )
  return shuffle(TWO_WAYS)
    .slice(0, 5)
    .flatMap((t) =>
      shuffle([t.a, t.b]).map((s, k) => {
        const other = s === t.a ? t.b : t.a
        return {
          key: t.w + k,
          ask: { voice: 'en', text: s.line.en },
          caption: (
            <span className="q-text two-q">
              <span>
                {s.line.en.split(new RegExp(`(\b${t.w}\b)`, 'i')).map((part, j) => (j % 2 ? <b key={j} className="fill">{part}</b> : part))}
              </span>
              <small>
                “{t.w}” burada ne demek?
              </small>
            </span>
          ),
          captionDone: <Solved tr={s.line.tr}>{s.line.en}</Solved>,
          options: shuffle([
            { id: 'me', body: choice(s) },
            { id: 'other', body: choice(other) },
          ]),
          answer: 'me',
          say: { voice: 'tr', text: s.mean },
          layout: 'pics',
        } as Round
      }),
    )
}

const twinWords = TWINS.flatMap((t) => t.words).filter((w) => w.w.length > 3)
const meCards = () => [meOverview(ME, 'me-all'), ...ME.map(meCard), meOverview(YOU, 'you-all'), ...YOU.map(meCard)]
export const twinSteps: StepDef[] = [
  { name: 'Twin words', line: TT.twins, render: (done) => <Deck wide onDone={done} cards={TWINS.map(twinCard)} /> },
  { name: 'Magnifier', line: TT.magnifier, render: (done) => <Quiz rounds={shuffle(GAPS).slice(0, 10).map((g) => gapRound(g))} onDone={done} /> },
  { name: 'I, me, my, mine', line: TT.me, render: (done) => <Deck wide onDone={done} cards={meCards()} /> },
  { name: 'Me or mine?', line: TT.meGame, render: (done) => <Quiz rounds={shuffle(ME_GAPS).map((g) => gapRound(g))} onDone={done} /> },
  { name: 'Two meanings', line: TT.two, render: (done) => <Quiz rounds={twoRounds()} onDone={done} /> },
  { name: 'Balloons', line: GT.balloons, render: (done) => <Balloons words={twinWords} onDone={done} /> },
  { name: 'Write', line: GT.write, render: (done) => <Write items={wordItems(twinWords)} onDone={done} /> },
]
