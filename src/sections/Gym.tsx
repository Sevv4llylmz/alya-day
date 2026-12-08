import { GAPS, GYM, GYM_WRITE, ME_GAPS, MOVES } from '../content'
import { Deck } from '../components/Deck'
import type { Round } from '../components/Quiz'
import { shuffle } from '../components/ui'
import { Juggle } from './games/Juggle'
import { Write, wordItems } from './games/Write'
import { Pic, gapRound, lineCard } from './common'
import { haveRounds } from './Cafe'
import { answerRounds } from './Questions'
import { twoRounds } from './Twins'
import { Awards, Judged, Stage } from './Competition'
import type { StepDef } from './Section'

/*
 * The final: a gymnastics competition. A warm-up with the coach, then five judged events on the mat,
 * two judged games (trampoline, writing) and the medal ceremony with the total score.
 */
const floorRounds = (): Round[] =>
  shuffle(MOVES)
    .slice(0, 6)
    .map((m) => ({
      key: 'mv-' + m.id,
      ask: { voice: 'en', text: m.line.en },
      options: [m, ...shuffle(MOVES.filter((x) => x.id !== m.id)).slice(0, 3)].map((x) => ({ id: x.id, body: <Pic k={x.pic} cls="opt-pic" /> })),
      answer: m.id,
      say: { voice: 'en', text: m.line.en },
      layout: 'pics',
    }))
const moveOf = (r: Round) => MOVES.find((m) => m.id === r.answer)?.pic ?? 'gym/star'
const beamRounds = () => shuffle([...shuffle(GAPS).slice(0, 4), ...shuffle(ME_GAPS).slice(0, 2)]).map((g) => gapRound(g))
const same = (k: string) => ({ idle: k, move: () => k })

export const gymSteps: StepDef[] = [
  { name: 'Warm up', line: GYM.warm, render: (done) => <Deck onDone={done} cards={MOVES.map((m) => lineCard(m.id, m.pic, m.line))} /> },
  { name: 'Floor', line: GYM.floor, render: (done) => <Stage event="floor" title="Floor · Yer" rounds={floorRounds()} pose={{ idle: 'gym/stand', move: moveOf }} onDone={done} /> },
  { name: 'Beam', line: GYM.beam, render: (done) => <Stage event="beam" title="Beam · Denge" rounds={beamRounds()} pose={same('gym/beam')} onDone={done} /> },
  { name: 'Trampoline', line: GYM.trampoline, render: (done) => <Judged event="trampoline"><Juggle onDone={done} /></Judged> },
  { name: 'Rings', line: GYM.rings, render: (done) => <Stage event="rings" title="Rings · Halka" rounds={haveRounds().slice(0, 6)} pose={same('gym/rings')} onDone={done} /> },
  { name: 'Ribbon', line: GYM.ribbon, render: (done) => <Stage event="ribbon" title="Ribbon · Kurdele" rounds={answerRounds().slice(0, 6)} pose={same('gym/ribbon')} onDone={done} /> },
  { name: 'Hoop', line: GYM.hoop, render: (done) => <Stage event="hoop" title="Hoop · Çember" rounds={twoRounds().slice(0, 6)} pose={same('gym/hoop')} onDone={done} /> },
  { name: 'Judges', line: GYM.write, render: (done) => <Judged event="write"><Write items={wordItems(GYM_WRITE)} onDone={done} /></Judged> },
  { name: 'Medal', line: GYM.awards, render: (done) => <Awards onDone={done} /> },
]
