import { BOOK_TASKS, COMMANDS, DAYS, GT, NEXT_Q, SCHOOL_DAYS, ST, SUBJECTS, TALK, TIMETABLE, nextIs } from '../content'
import { Deck } from '../components/Deck'
import { Quiz, Solved, type Round } from '../components/Quiz'
import { pick, shuffle } from '../components/ui'
import { Balloons } from './games/Balloons'
import { Write, wordItems } from './games/Write'
import type { FlipCard } from '../components/Deck'
import { Pic, lineCard, picCard } from './common'
import type { StepDef } from './Section'

const subj = (id: string) => SUBJECTS.find((s) => s.id === id)!

/** a little timetable on the board: the day, the first lesson (done) and a "?" for the next one */
function Timetable({ day, first, next }: { day: string; first: string; next: string }) {
  return (
    <div className="timetable">
      <div className="tt-day">{day}</div>
      <div className="tt-row done">
        <span>1</span>
        <Pic k={'subject/' + first} cls="tt-icon" icon={subj(first).icon} />
        <b>{subj(first).w}</b> ✓
      </div>
      <div className="tt-row next">
        <span>2</span>
        {/* the picture of the next lesson is the clue; its name is the question */}
        <Pic k={'subject/' + next} cls="tt-icon big" icon={subj(next).icon} />
        <b>?</b>
      </div>
    </div>
  )
}

const doRounds = (): Round[] =>
  shuffle(COMMANDS).map((c) => ({
    key: 'do-' + c.id,
    ask: { voice: 'en', text: c.line.en },
    options: [c, ...shuffle(COMMANDS.filter((x) => x.id !== c.id)).slice(0, 3)].map((x) => ({ id: x.id, body: <Pic k={x.pic} cls="opt-pic" /> })),
    answer: c.id,
    say: { voice: 'en', text: c.line.en },
    layout: 'pics',
  }))

const timetableRounds = (): Round[] =>
  shuffle(SCHOOL_DAYS)
    .slice(0, 4)
    .map((d) => {
      const [a, b] = TIMETABLE[d.w]
      return {
        key: 'tt-' + d.w,
        ask: { voice: 'en', text: NEXT_Q.en },
        visual: <Timetable day={d.w} first={a} next={b} />,
        caption: <span className="q-text">{NEXT_Q.en}</span>,
        captionDone: <Solved tr={nextIs[b].tr}>{nextIs[b].en}</Solved>,
        options: SUBJECTS.filter((s) => s.id !== a).map((s) => ({ id: s.id, body: <span className="opt-text">{s.icon} {s.w}</span>, tr: s.tr })),
        answer: b,
        say: { voice: 'alya', text: nextIs[b].en },
      } as Round
    })

/** friends ask: is the picture a yes or a no? and: which question fits the picture? */
function friendRounds(): Round[] {
  const asks = TALK.filter((t) => t.id !== 'play')
  const yesNo: Round[] = shuffle(asks).flatMap((t) => {
    const other = pick(asks.filter((x) => x.id !== t.id && !(t.id === 'better' && x.id === 'ok') && !(t.id === 'ok' && x.id === 'better')))
    return [
      { pic: t.pic, q: t.q, a: t.yes, wrongA: t.no, k: t.id + 'y' },
      { pic: other.pic, q: t.q, a: t.no, wrongA: t.yes, k: t.id + 'n' },
    ].map((r) => ({
      key: r.k,
      ask: { voice: 'en', text: r.q.en },
      visual: <Pic k={r.pic} />,
      caption: <span className="q-text">{r.q.en}</span>,
      captionDone: <Solved tr={r.a.tr}>{r.a.en}</Solved>,
      options: [r.a, r.wrongA].map((x) => ({ id: x.en, body: <span className="opt-text">{x.en}</span> })),
      answer: r.a.en,
      say: { voice: 'alya', text: r.a.en },
    })) as Round[]
  })
  const which: Round[] = TALK.map((t) => ({
    key: 'which-' + t.id,
    ask: { voice: 'en', text: t.scene.en },
    visual: <Pic k={t.pic} />,
    caption: (
      <span className="q-text scene-q">
        {t.scene.en}
        <small>{t.scene.tr}</small>
      </span>
    ),
    captionDone: <Solved tr={t.q.tr}>{t.q.en}</Solved>,
    options: TALK.map((x) => ({ id: x.id, body: <span className="opt-text small">{x.q.en}</span> })),
    answer: t.id,
    say: { voice: t.id === 'play' ? 'alya' : 'en', text: t.q.en },
  }))
  return [...yesNo.slice(0, 6), ...shuffle(which)]
}

/** a friend's question with its two answers, English in front and Turkish on the back */
const talkCard = (t: (typeof TALK)[number]): FlipCard => {
  const qVoice = t.id === 'play' ? 'alya' : 'en'
  return {
    key: 'talk-' + t.id,
    front: (
      <>
        <Pic k={t.pic} cls="card-pic" />
        <span className="card-sentence talk-q">{t.q.en}</span>
        <span className="talk-ans">
          <span className="yes">{t.yes.en}</span>
          <span className="no">{t.no.en}</span>
        </span>
      </>
    ),
    back: (
      <>
        <span className="card-sentence tr-s talk-q">{t.q.tr}</span>
        <span className="talk-ans tr">
          <span className="yes">{t.yes.tr}</span>
          <span className="no">{t.no.tr}</span>
        </span>
      </>
    ),
    say: [
      { voice: qVoice, text: t.q.en },
      { voice: 'alya', text: t.yes.en },
      { voice: 'alya', text: t.no.en },
    ],
    sayBack: [
      { voice: 'tr', text: t.q.tr },
      { voice: 'tr', text: t.yes.tr },
      { voice: 'tr', text: t.no.tr },
    ],
  }
}

const lessonWords = [...SUBJECTS, ...DAYS.map((d) => ({ ...d, id: '', icon: '📅' }))]
export const schoolSteps: StepDef[] = [
  { name: 'Teacher says', line: ST.cmds, render: (done) => <Deck onDone={done} cards={COMMANDS.map((c) => lineCard(c.id, c.pic, c.line))} /> },
  { name: 'Listen and do', line: ST.do, render: (done) => <Quiz rounds={doRounds()} onDone={done} /> },
  { name: 'Teacher talk', line: ST.tasks, render: (done) => <Deck onDone={done} cards={BOOK_TASKS.map((b, k) => picCard('b' + k, b.pic, b.en, b.tr, { big: false }))} /> },
  { name: 'Lessons, days', line: ST.lessons, render: (done) => <Deck onDone={done} cards={lessonWords.map((w) => picCard(w.w, w.id ? 'subject/' + w.id : undefined, w.w, w.tr, { icon: w.icon }))} /> },
  { name: 'Timetable', line: ST.timetable, render: (done) => <Quiz rounds={timetableRounds()} onDone={done} /> },
  { name: 'Friends talk', line: ST.talk, render: (done) => <Deck onDone={done} cards={TALK.map(talkCard)} /> },
  { name: 'Friends', line: ST.friends, render: (done) => <Quiz rounds={friendRounds()} onDone={done} /> },
  { name: 'Balloons', line: GT.balloons, render: (done) => <Balloons words={lessonWords} onDone={done} /> },
  { name: 'Write', line: GT.write, render: (done) => <Write items={wordItems(lessonWords)} onDone={done} /> },
]
