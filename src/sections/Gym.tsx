import { CATCH_FOOD, FOODS, GAPS, GYM, GYM_SENTENCES, GYM_WRITE, ME_GAPS, MOVES } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import { Catch } from './games/Catch'
import { Juggle } from './games/Juggle'
import { Train } from './games/Train'
import { Write, wordItems } from './games/Write'
import { Pic, gapRound, lineCard } from './common'
import type { StepDef } from './Section'

/** the balance beam: Alya walks one step further with every right answer */
function Beam({ step, total }: { step: number; total: number }) {
  return (
    <div className="beam-scene">
      <img className="beam-alya" src={img('gym/beam')} alt="" draggable={false} style={{ left: 4 + (step / total) * 62 + '%' }} />
      <img className="beam-img" src={img('gear/beam')} alt="" draggable={false} />
      <span className="beam-flag">🏁</span>
    </div>
  )
}

const doRounds = (): Round[] =>
  shuffle(MOVES).map((m) => ({
    key: 'mv-' + m.id,
    ask: { voice: 'en', text: m.line.en },
    options: [m, ...shuffle(MOVES.filter((x) => x.id !== m.id)).slice(0, 3)].map((x) => ({ id: x.id, body: <Pic k={x.pic} cls="opt-pic" /> })),
    answer: m.id,
    say: { voice: 'en', text: m.line.en },
    layout: 'pics',
  }))

function beamRounds(): Round[] {
  const list = [...shuffle(GAPS).slice(0, 4), ...shuffle(ME_GAPS).slice(0, 3)]
  return shuffle(list).map((g, k, a) => gapRound(g, { key: 'beam-' + g.key, visual: <Beam step={k} total={a.length} /> }))
}

const catchItems = FOODS.filter((f) => f.id !== 'sandwich').map((f) => ({
  id: f.id,
  node: (size: number) => <img src={img(f.pic)} alt={f.id} style={{ width: size * 1.25 }} draggable={false} />,
  ask: CATCH_FOOD[f.id],
  tr: f.tr,
}))

export const gymSteps: StepDef[] = [
  { name: 'Coach says', line: GYM.coach, render: (done) => <Deck onDone={done} cards={MOVES.map((m) => lineCard(m.id, m.pic, m.line))} /> },
  { name: 'Do it!', line: GYM.do, render: (done) => <Quiz rounds={doRounds()} onDone={done} /> },
  { name: 'Balance beam', line: GYM.beam, render: (done) => <Quiz rounds={beamRounds()} onDone={done} /> },
  { name: 'Trampoline', line: GYM.trampoline, render: (done) => <Juggle onDone={done} /> },
  { name: 'Ribbon', line: GYM.ribbon, render: (done) => <Catch items={catchItems} onDone={done} /> },
  { name: 'Rings', line: GYM.rings, render: (done) => <Train sentences={GYM_SENTENCES} onDone={done} count={5} /> },
  { name: 'Judges', line: GYM.final, render: (done) => <Write items={wordItems(GYM_WRITE)} onDone={done} /> },
]
