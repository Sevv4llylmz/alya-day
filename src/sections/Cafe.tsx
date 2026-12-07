import { ALL_FOOD, CAFE, FOODS, GOT, GT, HAVES, HAVE_RULE, LUNCHES, foodById, withArt, type Lunch } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import { Balloons } from './games/Balloons'
import { Memory } from './games/Memory'
import { Write, wordItems } from './games/Write'
import { Pic, lineCard, picCard } from './common'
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
const haveRounds = (): Round[] =>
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
  { name: 'Food', line: CAFE.foods, render: (done) => <Deck onDone={done} cards={ALL_FOOD.map((f) => picCard(f.id, f.pic, f.w, f.tr))} /> },
  { name: 'Curtains', line: CAFE.memory, render: (done) => <Memory items={FOODS.map((f) => ({ id: f.id, pic: f.pic, word: f.w }))} onDone={done} /> },
  {
    name: "I've got",
    line: CAFE.got,
    render: (done) => <Deck wide onDone={done} cards={[lineCard('g1', 'alya/got', GOT.got, 'alya'), lineCard('g2', 'alya/havent', GOT.havent, 'alya'), lineCard('g3', 'alya/tray', GOT.rule1), lineCard('g4', 'alya/havent', GOT.rule2)]} />,
  },
  { name: 'Lunch trays', line: CAFE.got, render: (done) => <Quiz rounds={lunchRounds()} onDone={done} /> },
  {
    name: 'Have, has',
    line: CAFE.haveCards,
    render: (done) => <Deck wide onDone={done} cards={[lineCard('rule', 'scene/we', HAVE_RULE), ...HAVES.map((h) => lineCard(h.who + h.thing, h.pic, h.line))]} />,
  },
  { name: 'Have or has?', line: CAFE.have, render: (done) => <Quiz rounds={haveRounds()} onDone={done} /> },
  { name: 'Balloons', line: GT.balloons, render: (done) => <Balloons words={FOODS} onDone={done} /> },
  { name: 'Write', line: GT.write, render: (done) => <Write items={wordItems(ALL_FOOD)} onDone={done} /> },
]
