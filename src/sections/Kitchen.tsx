import { ANY_Q, FRIDGES, GT, KITCHEN_BLANKS, KITCHEN_SENTENCES, KT, NO_WE, SAY_WHAT, STORY, YES_WE, anyOf, foodById } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { img, shuffle } from '../components/ui'
import { Train } from './games/Train'
import { Write, blankItems } from './games/Write'
import { AskTr, Pic, lineCard } from './common'
import type { StepDef } from './Section'

/** the open fridge with food on its shelves */
export function Fridge({ has, small = false }: { has: string[]; small?: boolean }) {
  return (
    <div className={'fridge' + (small ? ' small' : '')}>
      <img className="fridge-img" src={img('kit/fridge')} alt="" draggable={false} />
      <div className="fridge-shelves">
        {has.map((id) => (
          <img key={id} src={img(foodById(id).pic)} alt={id} draggable={false} />
        ))}
      </div>
    </div>
  )
}

function fridgeCards() {
  const f = FRIDGES[0]
  return f.ask.map((id) => {
    const yes = f.has.includes(id)
    const a = yes ? YES_WE : NO_WE
    return {
      key: 'f-' + id,
      front: (
        <>
          <Fridge has={f.has} small />
          <span className="card-sentence">
            {ANY_Q[id].en}
            <br />
            <b className={yes ? 'yes' : 'no'}>{a.en}</b>
          </span>
        </>
      ),
      back: (
        <span className="card-sentence tr-s">
          {ANY_Q[id].tr}
          <br />
          {a.tr}
        </span>
      ),
      say: [
        { voice: 'en' as const, text: ANY_Q[id].en },
        { voice: 'alya' as const, text: a.en },
      ],
      sayBack: [
        { voice: 'tr' as const, text: ANY_Q[id].tr },
        { voice: 'tr' as const, text: a.tr },
      ],
    }
  })
}
function fridgeRounds(): Round[] {
  return FRIDGES.flatMap((f, n) =>
    shuffle(f.ask).map((id) => {
      const yes = f.has.includes(id)
      const a = yes ? YES_WE : NO_WE
      return {
        key: n + '-' + id,
        ask: { voice: 'en', text: ANY_Q[id].en },
        visual: <Fridge has={f.has} />,
        caption: (
          <span className="q-text">
            Have we got any {anyOf(id)}? <Pic k={foodById(id).pic} cls="inline-food" />
          </span>
        ),
        captionDone: (
          <Solved tr={a.tr}>
            {a.en}
          </Solved>
        ),
        options: [YES_WE, NO_WE].map((x) => ({ id: x.en, body: <span className="opt-text">{x.en}</span> })),
        answer: a.en,
        say: { voice: 'alya', text: a.en },
      } as Round
    }),
  )
}
const sayRounds = (): Round[] =>
  SAY_WHAT.map((s, k) => ({
    key: 'say' + k,
    ask: { voice: 'en', text: s.ask.en },
    visual: <Pic k={s.pic} />,
    caption: <AskTr key={s.ask.en} line={s.ask} />,
    captionDone: <Solved tr={s.tr}>{s.answer}</Solved>,
    options: s.options.map((o) => ({ id: o, body: <span className="opt-text small">{o}</span> })),
    answer: s.answer,
    say: { voice: 'alya', text: s.answer },
  }))

export const kitchenSteps: StepDef[] = [
  { name: 'Fridge', line: KT.fridge, render: (done) => <Deck wide onDone={done} cards={fridgeCards()} /> },
  { name: 'Yes or no?', line: KT.ask, render: (done) => <Quiz rounds={fridgeRounds()} onDone={done} /> },
  { name: 'Pizza story', line: KT.story, render: (done) => <Deck wide onDone={done} cards={STORY.map((s, k) => lineCard('s' + k, s.pic, s.line, s.who === 'cook' ? 'en' : 'alya'))} /> },
  { name: 'What do you say?', line: KT.say, render: (done) => <Quiz rounds={sayRounds()} onDone={done} /> },
  { name: 'Train', line: GT.train, render: (done) => <Train sentences={KITCHEN_SENTENCES} onDone={done} /> },
  { name: 'Write', line: GT.writeBlank, render: (done) => <Write items={blankItems(KITCHEN_BLANKS)} onDone={done} /> },
]
