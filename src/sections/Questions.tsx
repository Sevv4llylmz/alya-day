import { DOOR_ANSWERS, GT, QA, QT, QWORDS, Q_SENTENCES, qById, type QWord } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { shuffle } from '../components/ui'
import { Balloons } from './games/Balloons'
import { Train } from './games/Train'
import { Write, wordItems } from './games/Write'
import type { StepDef } from './Section'

/** every question word is a coloured door with its own picture */
export const Door = ({ q, small = false }: { q: QWord; small?: boolean }) => (
  <span className={'door' + (small ? ' small' : '')} style={{ ['--c' as string]: q.colour }}>
    <span className="door-icon">{q.icon}</span>
    <span className="door-word">{q.w}?</span>
  </span>
)

const cards = () =>
  QWORDS.map((q) => ({
    key: q.id,
    front: (
      <>
        <Door q={q} />
        <span className="card-sentence">
          {q.q.en}
          <br />
          <i>{q.a.en}</i>
        </span>
      </>
    ),
    // the back is only the translation of the front: the word, the question, the answer
    back: (
      <>
        <span className="big-tr">{q.tr[0].toLocaleUpperCase('tr') + q.tr.slice(1)}?</span>
        <span className="card-sentence tr-s">
          {q.q.tr}
          <br />
          <i>{q.a.tr}</i>
        </span>
      </>
    ),
    say: [
      { voice: 'en' as const, text: q.w },
      { voice: 'en' as const, text: q.q.en },
      { voice: 'alya' as const, text: q.a.en },
    ],
    sayBack: [
      { voice: 'tr' as const, text: q.tr },
      { voice: 'tr' as const, text: q.q.tr },
      { voice: 'tr' as const, text: q.a.tr },
    ],
  }))

function doorRounds(): Round[] {
  return shuffle(DOOR_ANSWERS)
    .slice(0, 9)
    .map((d, k) => {
      const right = qById(d.q)
      // the right door and three others; How many / How old / How are you are never all together
      const others = shuffle(QWORDS.filter((x) => x.id !== d.q)).slice(0, 3)
      return {
        key: 'door' + k,
        ask: { voice: 'alya', text: d.a.en },
        caption: (
          <span className="q-text">
            “{d.a.en}” · Hangi sorunun cevabı?
          </span>
        ),
        captionDone: (
          <Solved tr={right.q.tr}>
            {right.w}? → {d.a.en}
          </Solved>
        ),
        options: [right, ...others].map((x) => ({ id: x.id, body: <Door q={x} small />, tr: x.tr })),
        answer: d.q,
        say: { voice: 'en', text: right.w },
        layout: 'pics',
      } as Round
    })
}
export const answerRounds = (): Round[] =>
  shuffle(QA).map((x, k) => ({
    key: 'qa' + k,
    ask: { voice: 'en', text: x.q.en },
    caption: <span className="q-text">{x.q.en}</span>,
    captionDone: <Solved tr={x.tr}>{x.answer}</Solved>,
    options: [x.answer, ...x.wrong].map((o) => ({ id: o, body: <span className="opt-text small">{o}</span> })),
    answer: x.answer,
    say: { voice: 'alya', text: x.answer },
  }))

const qWords = QWORDS.map((q) => ({ w: q.w, tr: q.tr }))
export const questionSteps: StepDef[] = [
  { name: 'Question doors', line: QT.cards, render: (done) => <Deck wide onDone={done} cards={cards()} /> },
  { name: 'Open the door', line: QT.doors, render: (done) => <Quiz rounds={doorRounds()} onDone={done} /> },
  { name: 'Answers', line: QT.post, render: (done) => <Quiz rounds={answerRounds()} onDone={done} /> },
  { name: 'Train', line: QT.train, render: (done) => <Train sentences={Q_SENTENCES} onDone={done} /> },
  { name: 'Balloons', line: GT.balloons, render: (done) => <Balloons words={qWords} onDone={done} /> },
  { name: 'Write', line: GT.write, render: (done) => <Write items={wordItems(qWords)} onDone={done} /> },
]
