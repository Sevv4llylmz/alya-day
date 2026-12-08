import { ALL_FOOD, CAFE, FOODS, GOT, GT, HAVES, LUNCHES, WANT, foodById, withArt, type HaveCard, type Lunch } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import { Balloons } from './games/Balloons'
import { Memory } from './games/Memory'
import { Write, wordItems } from './games/Write'
import { Pic, lineCard, picCard } from './common'
import { gotChart, haveChart } from './info'
import type { FlipCard } from '../components/Deck'
import type { StepDef } from './Section'

/** a lunch tray seen from above with two foods, and the missing food crossed out beside it */
export function Tray({ lunch, showNot = true }: { lunch: Lunch; showNot?: boolean }) {
  return (
    <div className="tray-scene">
      <div className="tray">
        <img className="tray-img" src={img('kit/tray')} alt="" draggable={false} />
        {lunch.got.map((id, k) => (
          <img key={id} className={'tray-food f' + k} src={img(foodById(id).pic)} alt={id} draggable={false} />
        ))}
      </div>
      {showNot && (
        <div className="not-food">
          <img src={img(foodById(lunch.not).pic)} alt={lunch.not} draggable={false} />
          <span className="cross" />
        </div>
      )}
    </div>
  )
}

function lunchRounds(): Round[] {
  const list = shuffle(LUNCHES).slice(0, 4)
  return list.flatMap((lu, k) => {
    const others = FOODS.filter((f) => !lu.got.includes(f.id) && f.id !== lu.not)
    const [o1, o2] = shuffle(others)
    const gotWrong = [`I've got ${withArt(o1)} and ${withArt(foodById(lu.got[1]))}.`, `I've got ${withArt(foodById(lu.got[0]))} and ${withArt(o2)}.`]
    const notWrong = lu.got.map((id) => `I haven't got ${withArt(foodById(id))}.`)
    return [
      {
        key: 'got' + k,
        visual: <Tray lunch={lu} showNot={false} />,
        caption: <span className="q-text">What have you got? · Sende ne var?</span>,
        captionDone: <Solved tr={lu.line.tr}>{lu.line.en}</Solved>,
        options: [lu.line.en, ...gotWrong].map((t) => ({ id: t, body: <span className="opt-text small">{t}</span> })),
        answer: lu.line.en,
        say: { voice: 'alya', text: lu.line.en },
      },
      {
        key: 'not' + k,
        visual: <Tray lunch={lu} />,
        caption: <span className="q-text">What haven't you got? · Neyin yok?</span>,
        captionDone: <Solved tr={lu.notLine.tr}>{lu.notLine.en}</Solved>,
        options: [lu.notLine.en, ...notWrong].map((t) => ({ id: t, body: <span className="opt-text small">{t}</span> })),
        answer: lu.notLine.en,
        say: { voice: 'alya', text: lu.notLine.en },
      },
    ] as Round[]
  })
}
/** an example card: the person in bold, have / has in its colour */
const haveCard = (h: HaveCard): FlipCard => ({
  key: h.who + h.thing,
  front: (
    <>
      <Pic k={h.pic} cls="card-pic" />
      <span className="card-sentence have-s">
        <b>{h.who}</b> <span className={'verb-chip be-' + h.verb}>{h.verb}</span> {h.thing}.
      </span>
    </>
  ),
  back: <span className="card-sentence tr-s">{h.line.tr}</span>,
  say: [{ voice: 'en', text: h.line.en }],
  sayBack: [{ voice: 'tr', text: h.line.tr }],
})
/** want: a new word, with two short sentences */
const wantCard: FlipCard = {
  key: 'want',
  front: (
    <>
      <Pic k="alya/please" cls="card-pic" />
      <span className="big-word">want</span>
      <span className="card-sentence">
        {WANT.ex.en}
        <br />
        {WANT.ex2.en}
      </span>
    </>
  ),
  back: (
    <>
      <span className="big-tr">istemek</span>
      <span className="card-sentence tr-s">
        {WANT.ex.tr}
        <br />
        {WANT.ex2.tr}
      </span>
    </>
  ),
  say: [
    { voice: 'en', text: WANT.w },
    { voice: 'alya', text: WANT.ex.en },
    { voice: 'alya', text: WANT.ex2.en },
  ],
  sayBack: [
    { voice: 'tr', text: WANT.tr },
    { voice: 'tr', text: WANT.ex.tr },
    { voice: 'tr', text: WANT.ex2.tr },
  ],
}
export const haveRounds = (): Round[] =>
  shuffle(HAVES)
    .slice(0, 7)
    .map((h) => ({
      key: 'have-' + h.who + h.thing,
      visual: <Pic k={h.pic} />,
      caption: (
        <span className="q-text">
          {h.who} <span className="blank">___</span> {h.thing}.
        </span>
      ),
      captionDone: <Solved tr={h.line.tr}>{h.line.en}</Solved>,
      options: ['have', 'has'].map((v) => ({ id: v, body: <span className={'opt-text be-' + v}>{v}</span> })),
      answer: h.verb,
      say: { voice: 'en', text: h.line.en },
    }))

export const cafeSteps: StepDef[] = [
  { name: 'Food', line: CAFE.foods, render: (done) => <Deck onDone={done} cards={[...ALL_FOOD.map((f) => picCard(f.id, f.pic, f.w, f.tr)), wantCard]} /> },
  { name: 'Curtains', line: CAFE.memory, render: (done) => <Memory items={FOODS.map((f) => ({ id: f.id, pic: f.pic, word: f.w }))} onDone={done} /> },
  {
    name: "I've got",
    line: CAFE.got,
    render: (done) => <Deck wide onDone={done} cards={[gotChart(), lineCard('g1', 'alya/got', GOT.got, 'alya'), lineCard('g2', 'alya/havent', GOT.havent, 'alya')]} />,
  },
  { name: 'Lunch trays', line: CAFE.got, render: (done) => <Quiz rounds={lunchRounds()} onDone={done} /> },
  {
    name: 'Have, has',
    line: CAFE.haveCards,
    render: (done) => <Deck wide onDone={done} cards={[haveChart(), ...HAVES.map(haveCard)]} />,
  },
  { name: 'Have or has?', line: CAFE.have, render: (done) => <Quiz rounds={haveRounds()} onDone={done} /> },
  { name: 'Balloons', line: GT.balloons, render: (done) => <Balloons words={FOODS} onDone={done} /> },
  { name: 'Write', line: GT.write, render: (done) => <Write items={wordItems([...ALL_FOOD, WANT])} onDone={done} /> },
]
