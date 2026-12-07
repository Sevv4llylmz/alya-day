/**
 * Everything the game says and shows. After a change run `npm run voices` (records the new lines).
 * Voices: en = teacher, slow = teacher slowly (dictation), alya = child, tr = Turkish.
 */
export type Voice = 'en' | 'slow' | 'alya' | 'alyaslow' | 'tr'
export interface Line {
  en: string
  tr: string
}
const registry = new Map<string, { voice: Voice; text: string }>()
export const reg = (voice: Voice, text: string) => (registry.set(`${voice}|${text}`, { voice, text }), text)
export const allLines = () => [...registry.values()]
/** teacher line: English, then Turkish */
export const L = (en: string, tr: string): Line => (reg('en', en), reg('tr', tr), { en, tr })
/** said by Alya (child voice) */
export const A = (en: string, tr: string): Line => (reg('alya', en), reg('tr', tr), { en, tr })
/** a single word: normal, slow (for writing) and its Turkish */
export interface Word {
  w: string
  tr: string
}
export const word = (w: string, tr: string): Word => (reg('en', w), reg('slow', w), reg('tr', tr), { w, tr })
const cap = (s: string) => s[0].toLocaleUpperCase('tr') + s.slice(1)

export const PRAISE = ['Great!', 'Super!', 'Well done!', 'Yes!', 'Perfect!'].map((p) => reg('en', p))

// ------------------------------------------------------------------ the town
export type SectionId = 'cafe' | 'kitchen' | 'school' | 'questions' | 'twins' | 'diary' | 'gym'
export const SECTIONS: { id: SectionId; n: number; en: string; tr: string; bg: string }[] = [
  { id: 'cafe', n: 1, en: 'Lunchtime Café', tr: 'Öğle Yemeği Kafesi', bg: 'kafe' },
  { id: 'kitchen', n: 2, en: "Alya's Kitchen", tr: 'Alya’nın Mutfağı', bg: 'mutfak' },
  { id: 'school', n: 3, en: 'School Day', tr: 'Okul Günü', bg: 'sinif' },
  { id: 'questions', n: 4, en: 'Question Street', tr: 'Soru Sokağı', bg: 'soru-sokagi' },
  { id: 'twins', n: 5, en: 'Twin Words', tr: 'İkiz Kelimeler', bg: 'dedektif' },
  { id: 'diary', n: 6, en: 'Dear Diary', tr: 'Sevgili Günlük', bg: 'gunluk-oda' },
  { id: 'gym', n: 7, en: 'Gym Show', tr: 'Jimnastik Gösterisi', bg: 'spor-salonu' },
]
export const T = {
  hello: L("Hello, Alya! Let's start your day!", 'Merhaba Alya! Hadi gününe başlayalım!'),
  map: L('Choose a place on the map.', 'Haritadan bir yer seç.'),
  sectionDone: L('You did it! You won a star!', 'Başardın! Bir yıldız kazandın!'),
  gymDone: L('Bravo! You are the Gym Star!', 'Bravo! Jimnastik yıldızı sensin!'),
  tryAgain: L('Try again!', 'Tekrar dene!'),
}

// the little games, the same in every place
export const GT = {
  balloons: L('Listen. Pop the letters in the right order!', 'Kelimeyi dinle. Harf balonlarını doğru sırayla patlat!'),
  memory: L('Open two curtains. Find the pairs!', 'İki perde aç. Resimle kelimeyi eşleştir!'),
  train: L('Make the sentence. Fill the train!', 'Kelimeleri vagonlara koy ve cümleyi kur. Doğru olursa tren hareket eder!'),
  write: L('Listen and write the word.', 'Kelimeyi dinle ve kutulara yaz. Sonra Check düğmesine bas ve doğrusuyla karşılaştır.'),
  writeBlank: L('Listen and write the missing word.', 'Cümleyi dinle. Eksik kelimeyi kutulara yaz, sonra Check düğmesine bas.'),
}

// ------------------------------------------------------------------ 1 Lunchtime Café: food, I've got, have / has
export interface Food extends Word {
  id: string
  pic: string
  /** a / an / some, for sentences */
  art: string
}
const F = (id: string, w: string, tr: string, art: string, pic = 'food/' + id): Food => ({ id, pic, art, ...word(w, tr) })
export const FOODS: Food[] = [
  F('banana', 'banana', 'muz', 'a'),
  F('cake', 'cake', 'pasta, kek', 'a'),
  F('sandwich', 'cheese sandwich', 'peynirli sandviç', 'a'),
  F('apple', 'apple', 'elma', 'an'),
  F('pizza', 'pizza', 'pizza', ''),
  F('sausage', 'sausage', 'sosis', 'a'),
  F('chicken', 'chicken', 'tavuk', ''),
  F('steak', 'steak', 'biftek', 'a'),
  F('peas', 'peas', 'bezelye', ''),
  F('carrots', 'carrots', 'havuç', ''),
]
export const DRINKS: Food[] = [F('milk', 'milk', 'süt', '', 'obj/milk'), F('juice', 'orange juice', 'portakal suyu', '', 'obj/juice'), F('cheese', 'cheese', 'peynir', '', 'obj/cheese')]
export const ALL_FOOD = [...FOODS, ...DRINKS]
export const foodById = (id: string) => ALL_FOOD.find((f) => f.id === id)!
/** "a banana", "an apple", "pizza" */
export const withArt = (f: Food) => (f.art ? f.art + ' ' : '') + f.w

/** lunch trays: what Alya has got and what she hasn't got */
export interface Lunch {
  got: [string, string]
  not: string
  line: Line
  notLine: Line
}
const lunchTr: Record<string, string> = { banana: 'bir muzum', cake: 'bir pastam', sandwich: 'bir peynirli sandviçim', apple: 'bir elmam', pizza: 'pizzam', sausage: 'bir sosisim', chicken: 'tavuğum', steak: 'bir bifteğim', peas: 'bezelyem', carrots: 'havucum' }
const Lu = (a: string, b: string, not: string): Lunch => ({
  got: [a, b],
  not,
  line: A(`I've got ${withArt(foodById(a))} and ${withArt(foodById(b))}.`, `${cap(lunchTr[a])} ve ${lunchTr[b]} var.`),
  notLine: A(`I haven't got ${withArt(foodById(not))}.`, `${cap(lunchTr[not])} yok.`),
})
export const LUNCHES: Lunch[] = [
  Lu('sandwich', 'apple', 'banana'),
  Lu('sandwich', 'banana', 'apple'),
  Lu('pizza', 'banana', 'apple'),
  Lu('pizza', 'apple', 'banana'),
  Lu('chicken', 'carrots', 'cake'),
  Lu('sausage', 'peas', 'pizza'),
  Lu('steak', 'carrots', 'chicken'),
  Lu('cake', 'apple', 'sausage'),
]
export const GOT = {
  got: A("I've got a sandwich and an apple.", 'Bir sandviçim ve bir elmam var.'),
  havent: A("I haven't got a banana.", 'Muzum yok.'),
  rule1: L("I've got means: I have it.", 'I’ve got: bende var, sahibim demek.'),
  rule2: L("I haven't got means: I don't have it.", 'I haven’t got: bende yok demek.'),
}

/** have / has: built on the rule she knows (he, she, it → is → has) */
export interface HaveCard {
  pic: string
  who: string
  verb: 'have' | 'has'
  thing: string
  line: Line
}
const H = (pic: string, who: string, verb: 'have' | 'has', thing: string, tr: string): HaveCard => ({ pic, who, verb, thing, line: L(`${who} ${verb} ${thing}.`, tr) })
export const HAVES: HaveCard[] = [
  H('alya/got', 'I', 'have', 'a sandwich', 'Benim bir sandviçim var.'),
  H('friend/mia-apple', 'Mia', 'has', 'an apple', 'Mia’nın bir elması var.'),
  H('friend/leo-sandwich', 'Leo', 'has', 'a sandwich', 'Leo’nun bir sandviçi var.'),
  H('friend/mia-banana', 'She', 'has', 'a banana', 'Onun bir muzu var.'),
  H('friend/leo-pizza', 'He', 'has', 'pizza', 'Onun pizzası var.'),
  H('cat/sit', 'The cat', 'has', 'a ball', 'Kedinin bir topu var.'),
  H('scene/we', 'We', 'have', 'lunch', 'Biz öğle yemeği yiyoruz.'),
  H('scene/they', 'They', 'have', 'a ball', 'Onların bir topu var.'),
  H('alya/you', 'You', 'have', 'pink glasses', 'Senin pembe gözlüğün var.'),
]
export const HAVE_RULE = L('I, you, we, they have. He, she, it has.', 'I, you, we, they ile have. He, she, it ile has. Tıpkı is gibi: he is, he has!')

export const CAFE = {
  foods: L('Lunchtime! Look and listen. Tap the card.', 'Öğle yemeği zamanı! Yemeklere bak ve dinle. Karta dokunursan Türkçesi çıkar.'),
  memory: L('Open two curtains. Find the food and its name!', 'İki perde aç. Yemeği ve adını eşleştir!'),
  catch: L('Move the tray. Catch the right food!', 'Tepsiyi kaydır. Sadece söylenen yemeği yakala!'),
  got: L("Look at the tray. I've got … I haven't got …", 'Tepsiye bak. I’ve got: bende var. I haven’t got: bende yok.'),
  have: L('I have, she has. Look and choose!', 'Have mi has mı? He, she, it ile has. Diğerleri ile have.'),
  haveCards: L('Look at the friends. Have or has?', 'Arkadaşlara bak. Kimde ne var? Have ve has nerede kullanılıyor?'),
}
export const CATCH_FOOD = Object.fromEntries(FOODS.map((f) => [f.id, L(`Catch the ${f.id === 'sandwich' ? 'sandwiches' : f.id === 'peas' || f.id === 'carrots' ? f.id : f.id + 's'}!`, `${cap(f.tr)} yakala!`)])) as Record<string, Line>

// ------------------------------------------------------------------ 2 Alya's Kitchen: Have we got any…?
export interface FridgeQ {
  id: string
  q: Line
  yes: boolean
}
const fridgeTr: Record<string, string> = { milk: 'sütümüz', juice: 'portakal suyumuz', cheese: 'peynirimiz', cake: 'pastamız', carrots: 'havucumuz', apple: 'elmamız', banana: 'muzumuz', pizza: 'pizzamız', chicken: 'tavuğumuz', peas: 'bezelyemiz', sausage: 'sosisimiz' }
const anyWord: Record<string, string> = { apple: 'apples', banana: 'bananas', sausage: 'sausages', cake: 'cake', juice: 'orange juice' }
export const anyOf = (id: string) => anyWord[id] ?? foodById(id).w
export const ANY_Q = Object.fromEntries(Object.keys(fridgeTr).map((id) => [id, L(`Have we got any ${anyOf(id)}?`, `Hiç ${fridgeTr[id]} var mı?`)])) as Record<string, Line>
export const YES_WE = A('Yes, we have.', 'Evet, var.')
export const NO_WE = A("No, we haven't.", 'Hayır, yok.')
/** what is in the fridge this time (two different fridges) */
export const FRIDGES: { has: string[]; ask: string[] }[] = [
  { has: ['milk', 'cheese', 'carrots', 'apple'], ask: ['milk', 'cake', 'cheese', 'banana', 'carrots'] },
  { has: ['juice', 'cake', 'sausage', 'peas', 'banana'], ask: ['juice', 'milk', 'cake', 'apple', 'peas'] },
]
/** the pizza story, our own version of the book's lunch story */
export interface StoryFrame {
  pic: string
  who: 'cook' | 'alya' | 'friend'
  line: Line
}
const S = (pic: string, who: StoryFrame['who'], en: string, tr: string): StoryFrame => ({ pic, who, line: who === 'cook' ? L(en, tr) : A(en, tr) })
export const STORY: StoryFrame[] = [
  S('alya/please', 'alya', 'Pizza, please.', 'Pizza lütfen.'),
  S('cook/sorry', 'cook', "Sorry, we haven't got pizza.", 'Üzgünüm, pizzamız yok.'),
  S('cook/think', 'alya', 'OK. Sausages and peas, please.', 'Tamam. Sosis ve bezelye lütfen.'),
  S('cook/here', 'cook', 'Here you are.', 'Buyurun.'),
  S('alya/got', 'alya', 'Thank you.', 'Teşekkür ederim.'),
  S('cook/pizza', 'cook', 'Look! A new pizza!', 'Bakın! Yeni bir pizza!'),
  S('friend/leo-pizza', 'friend', 'What have you got?', 'Sende ne var?'),
  S('alya/milk', 'alya', "I've got sausages and peas. And milk!", 'Bende sosis ve bezelye var. Bir de süt!'),
]
/** what do you say? */
export const SAY_WHAT: { pic: string; ask: Line; answer: string; options: string[]; tr: string }[] = [
  { pic: 'cook/here', ask: L('The cook gives you the plate. What do you say?', 'Aşçı sana tabağı veriyor. Ne dersin?'), answer: 'Thank you.', options: ['Thank you.', 'Here you are.', 'Pizza, please.'], tr: 'Teşekkür ederim.' },
  { pic: 'alya/please', ask: L('You want pizza. What do you say?', 'Pizza istiyorsun. Ne dersin?'), answer: 'Pizza, please.', options: ['Pizza, please.', 'Thank you.', "No, we haven't."], tr: 'Pizza lütfen.' },
  { pic: 'cook/sorry', ask: L("There's no pizza. What does the cook say?", 'Pizza kalmamış. Aşçı ne der?'), answer: "Sorry, we haven't got pizza.", options: ["Sorry, we haven't got pizza.", 'Here you are.', "I've got pizza."], tr: 'Üzgünüm, pizzamız yok.' },
  { pic: 'friend/leo-pizza', ask: L('Ask Leo about his lunch.', 'Leo’ya öğle yemeğini sor.'), answer: 'What have you got?', options: ['What have you got?', 'Where is it?', 'How old are you?'], tr: 'Sende ne var?' },
  { pic: 'cook/think', ask: L('Ask: is there cheese in the kitchen?', 'Sor: mutfakta peynir var mı?'), answer: 'Have we got any cheese?', options: ['Have we got any cheese?', "I've got cheese.", 'Whose cheese is it?'], tr: 'Hiç peynirimiz var mı?' },
]
SAY_WHAT.forEach((s) => s.options.forEach((o) => reg('alya', o)))
export const KITCHEN_SENTENCES: { en: string; tr: string; pic: string }[] = [
  { en: 'Have we got any milk?', tr: 'Hiç sütümüz var mı?', pic: 'obj/milk' },
  { en: 'Yes, we have.', tr: 'Evet, var.', pic: 'kit/fridge' },
  { en: "No, we haven't.", tr: 'Hayır, yok.', pic: 'kit/cupboard' },
  { en: 'Here you are.', tr: 'Buyurun.', pic: 'cook/here' },
  { en: "Sorry, we haven't got pizza.", tr: 'Üzgünüm, pizzamız yok.', pic: 'cook/sorry' },
  { en: 'What have you got?', tr: 'Sende ne var?', pic: 'friend/leo-pizza' },
]
KITCHEN_SENTENCES.forEach((s) => reg('en', s.en))
/** write the missing word */
export interface Blank {
  pre: string
  w: string
  post: string
  tr: string
  pic: string
}
const B = (pre: string, w: string, post: string, tr: string, pic: string): Blank => (reg('en', `${pre} ${w} ${post}`.replace(/\s+/g, ' ').replace(/\s+([?.!,])/g, '$1').trim()), reg('en', w), reg('slow', w), { pre, w, post, tr, pic })
export const blankText = (b: Blank) => `${b.pre} ${b.w} ${b.post}`.replace(/\s+/g, ' ').replace(/\s+([?.!,])/g, '$1').trim()
export const KITCHEN_BLANKS: Blank[] = [
  B('Have we got any', 'milk', '?', 'Hiç sütümüz var mı?', 'obj/milk'),
  B('Have we got any', 'cheese', '?', 'Hiç peynirimiz var mı?', 'obj/cheese'),
  B('Yes, we', 'have', '.', 'Evet, var.', 'kit/fridge'),
  B('Here you', 'are', '.', 'Buyurun.', 'cook/here'),
  B('Sorry, we haven’t got', 'pizza', '.', 'Üzgünüm, pizzamız yok.', 'cook/sorry'),
  B('Thank', 'you', '.', 'Teşekkür ederim.', 'alya/got'),
]
export const KT = {
  fridge: L('Open the fridge. Have we got any…?', 'Buzdolabına bak. Have we got any…? = Hiç … var mı?'),
  ask: L('Look in the fridge. Yes, we have, or no, we haven’t?', 'Buzdolabına bak. Varsa Yes, we have. Yoksa No, we haven’t.'),
  story: L('Pizza time! Listen to the story.', 'Pizza zamanı! Hikâyeyi dinle. Karta dokunursan Türkçesi çıkar.'),
  say: L('What do you say?', 'Ne dersin? Doğru cümleyi seç.'),
}

// ------------------------------------------------------------------ 3 School Day
export interface Cmd {
  id: string
  pic: string
  line: Line
}
const C = (id: string, en: string, tr: string, pic = 'class/' + id): Cmd => ({ id, pic, line: L(en, tr) })
export const COMMANDS: Cmd[] = [
  C('sit', 'Sit down, please.', 'Otur lütfen.'),
  C('stand', 'Stand up, please.', 'Ayağa kalk lütfen.'),
  C('quiet', 'Be quiet, please.', 'Sessiz ol lütfen.'),
  C('open', 'Open your book.', 'Kitabını aç.'),
  C('write', 'Write your name.', 'Adını yaz.'),
  C('hands', 'Hands up!', 'Eller yukarı! Parmak kaldır!'),
  C('board', 'Look at the board.', 'Tahtaya bak.'),
  C('tidy', 'Tidy up, please.', 'Topla lütfen.'),
  C('listen', 'Listen!', 'Dinle!'),
]
/** the book's own instructions, the ones she reads above every exercise */
export const BOOK_TASKS: { en: string; tr: string; pic: string }[] = [
  { en: 'Listen and say.', tr: 'Dinle ve söyle.', pic: 'class/listen' },
  { en: 'Read and draw lines.', tr: 'Oku ve çizgilerle eşleştir.', pic: 'class/write' },
  { en: 'Tick or cross.', tr: 'Doğruysa tik, yanlışsa çarpı koy.', pic: 'class/write' },
  { en: 'Ask and answer.', tr: 'Sor ve cevap ver.', pic: 'class/hands' },
  { en: 'Find a friend.', tr: 'Bir arkadaş bul.', pic: 'scene/we' },
  { en: 'Listen and sing.', tr: 'Dinle ve şarkı söyle.', pic: 'class/listen' },
]
BOOK_TASKS.forEach((b) => (reg('en', b.en), reg('tr', b.tr)))
export const SUBJECTS: (Word & { id: string; icon: string })[] = [
  { id: 'maths', icon: '🧮', ...word('Maths', 'matematik') },
  { id: 'english', icon: '🔤', ...word('English', 'İngilizce') },
  { id: 'turkish', icon: '📖', ...word('Turkish', 'Türkçe') },
  { id: 'life', icon: '🌱', ...word('Life Studies', 'hayat bilgisi') },
]
export const DAYS: Word[] = [word('Monday', 'pazartesi'), word('Tuesday', 'salı'), word('Wednesday', 'çarşamba'), word('Thursday', 'perşembe'), word('Friday', 'cuma')]
/** a little timetable: two lessons a day */
export const TIMETABLE: Record<string, [string, string]> = {
  Monday: ['turkish', 'maths'],
  Tuesday: ['english', 'life'],
  Wednesday: ['maths', 'turkish'],
  Thursday: ['life', 'english'],
  Friday: ['turkish', 'english'],
}
export const NEXT_Q = L("What's the next lesson?", 'Sıradaki ders ne?')
export const nextIs = Object.fromEntries(SUBJECTS.map((s) => [s.id, A(`It's ${s.w}.`, `${cap(s.tr)}.`)])) as Record<string, Line>
export const favLesson = Object.fromEntries(SUBJECTS.map((s) => [s.id, A(`My favourite lesson is ${s.w}.`, `En sevdiğim ders ${s.tr}.`)])) as Record<string, Line>
export const DAY_Q = L('What day is it today?', 'Bugün günlerden ne?')
export const todayIs = Object.fromEntries(DAYS.map((d) => [d.w, A(`Today is ${d.w}.`, `Bugün ${d.tr}.`)])) as Record<string, Line>
/** the family's sentences: at school with friends */
export interface Talk {
  id: string
  pic: string
  q: Line
  yes: Line
  no: Line
}
export const TALK: Talk[] = [
  { id: 'ill', pic: 'health/ill', q: L('Are you ill?', 'Hasta mısın?'), yes: A('Yes, I am.', 'Evet, hastayım.'), no: A("No, I'm not.", 'Hayır, değilim.') },
  { id: 'better', pic: 'health/better', q: L('Are you better now?', 'İyileştin mi?'), yes: A('Yes, I am. Thank you!', 'Evet, iyileştim. Teşekkürler!'), no: A("No, I'm not.", 'Hayır, iyileşmedim.') },
  { id: 'ok', pic: 'health/ok', q: L('Are you OK?', 'İyi misin?'), yes: A("Yes, I'm OK.", 'Evet, iyiyim.'), no: A("No, I'm not.", 'Hayır, iyi değilim.') },
  { id: 'play', pic: 'health/play', q: A("Let's play a game!", 'Hadi oyun oynayalım!'), yes: A('Yes, OK!', 'Evet, tamam!'), no: A('No, thank you.', 'Hayır, teşekkürler.') },
]
export const ST = {
  cmds: L('Teacher says! Look and listen.', 'Öğretmen ne diyor? Bak ve dinle. Bunları okulda çok duyacaksın.'),
  do: L('Listen. What does Alya do?', 'Dinle. Alya ne yapmalı? Doğru resmi bul.'),
  tasks: L('Read the book: what do you do?', 'Kitaptaki yönergeler. Ne yapacağını anla.'),
  lessons: L('Lessons and days. Tap the cards.', 'Dersler ve günler. Kartlara dokun. Tuesday ve Thursday’e dikkat!'),
  timetable: L("Look at the timetable. What's the next lesson?", 'Ders programına bak. Sıradaki ders hangisi?'),
  friends: L('Your friends ask you. Look and answer!', 'Arkadaşların sana soruyor. Resme bak ve cevap ver!'),
}

// ------------------------------------------------------------------ 4 Question Street
export interface QWord {
  id: string
  w: string
  tr: string
  icon: string
  colour: string
  /** Turkish memory hook */
  hook: string
  q: Line
  a: Line
}
const Q = (id: string, w: string, tr: string, icon: string, colour: string, hook: string, q: [string, string], a: [string, string]): QWord => (reg('en', w), reg('slow', w), reg('tr', tr), reg('tr', hook), { id, w, tr, icon, colour, hook, q: L(...q), a: A(...a) })
export const QWORDS: QWord[] = [
  Q('who', 'Who', 'kim', '👧', '#e0484f', 'Who kişiyi sorar. Cevap bir isimdir.', ['Who is she?', 'O kim?'], ['She is Mia.', 'O Mia.']),
  Q('whose', 'Whose', 'kimin', '🎒', '#f08a3c', 'Whose, who’ya s eklenmiş gibi: kimin? Cevap: mine, yours, Leo’s.', ['Whose bag is it?', 'Bu çanta kimin?'], ["It's mine.", 'Benim.']),
  Q('where', 'Where', 'nerede', '📍', '#2f9e5b', 'Where, here ve there: üçünde de ere var, üçü de yer!', ['Where is the cat?', 'Kedi nerede?'], ["It's under the table.", 'Masanın altında.']),
  Q('when', 'When', 'ne zaman', '⏰', '#3f6fd6', 'When zamanı sorar: sabah mı, akşam mı?', ['When do you play tennis?', 'Ne zaman tenis oynarsın?'], ['In the evening.', 'Akşam.']),
  Q('what', 'What', 'ne', '🎁', '#8a5cc9', 'What bir şeyi sorar. Kutunun içinde ne var?', ["What's this?", 'Bu ne?'], ["It's a cake.", 'Bu bir pasta.']),
  Q('which', 'Which', 'hangisi', '🤲', '#e2569c', 'Which seçtirir: bu mu, şu mu?', ['Which one do you want?', 'Hangisini istiyorsun?'], ['The pink one.', 'Pembe olanı.']),
  Q('howmany', 'How many', 'kaç tane', '✋', '#14a3a0', 'How many sayı sorar: kaç tane?', ['How many apples?', 'Kaç tane elma?'], ['Three apples.', 'Üç elma.']),
  Q('howold', 'How old', 'kaç yaşında', '🎂', '#c98a1c', 'How old yaşı sorar.', ['How old are you?', 'Kaç yaşındasın?'], ["I'm seven.", 'Yedi yaşındayım.']),
  Q('howare', 'How are you', 'nasılsın', '😊', '#d1a400', 'How are you duyguyu sorar: iyi misin, mutlu musun?', ['How are you?', 'Nasılsın?'], ["I'm happy.", 'Mutluyum.']),
]
export const qById = (id: string) => QWORDS.find((q) => q.id === id)!
/** answers that tell which question word was used */
export const DOOR_ANSWERS: { a: Line; q: string }[] = [
  { a: A('Under the table.', 'Masanın altında.'), q: 'where' },
  { a: A('In the kitchen.', 'Mutfakta.'), q: 'where' },
  { a: A('Leo.', 'Leo.'), q: 'who' },
  { a: A('My teacher.', 'Öğretmenim.'), q: 'who' },
  { a: A("It's Mia's.", 'Mia’nın.'), q: 'whose' },
  { a: A("It's mine.", 'Benim.'), q: 'whose' },
  { a: A('In the morning.', 'Sabah.'), q: 'when' },
  { a: A('On Tuesday.', 'Salı günü.'), q: 'when' },
  { a: A("It's a banana.", 'Bu bir muz.'), q: 'what' },
  { a: A('The purple one.', 'Mor olanı.'), q: 'which' },
  { a: A('Five.', 'Beş tane.'), q: 'howmany' },
  { a: A("I'm seven years old.", 'Yedi yaşındayım.'), q: 'howold' },
  { a: A("I'm tired.", 'Yorgunum.'), q: 'howare' },
]
/** question → pick the answer */
export const QA: { q: Line; answer: string; wrong: [string, string]; tr: string }[] = [
  { q: L('Where is my bag?', 'Çantam nerede?'), answer: "It's on the chair.", wrong: ["It's Leo's.", "It's lilac."], tr: 'Sandalyenin üstünde.' },
  { q: L('Who is your teacher?', 'Öğretmenin kim?'), answer: 'Miss Lale.', wrong: ['On Monday.', 'In the classroom.'], tr: 'Lale öğretmen.' },
  { q: L('Whose pencil is it?', 'Bu kalem kimin?'), answer: "It's mine.", wrong: ["It's yellow.", "It's a pencil."], tr: 'Benim.' },
  { q: L('When is English?', 'İngilizce ne zaman?'), answer: 'On Tuesday.', wrong: ['In the bag.', 'My teacher.'], tr: 'Salı günü.' },
  { q: L('What have you got?', 'Sende ne var?'), answer: "I've got an apple.", wrong: ["I'm seven.", 'On Friday.'], tr: 'Bende bir elma var.' },
  { q: L('Which pen do you want?', 'Hangi kalemi istiyorsun?'), answer: 'The blue one.', wrong: ['Two pens.', 'Under the desk.'], tr: 'Mavi olanı.' },
  { q: L('How many carrots are there?', 'Kaç tane havuç var?'), answer: 'Three.', wrong: ["They're orange.", 'In the fridge.'], tr: 'Üç tane.' },
  { q: L('How old are you?', 'Kaç yaşındasın?'), answer: "I'm seven.", wrong: ["I'm fine.", "I'm Alya."], tr: 'Yedi yaşındayım.' },
  { q: L('How are you?', 'Nasılsın?'), answer: "I'm fine, thank you.", wrong: ["I'm seven.", "It's mine."], tr: 'İyiyim, teşekkürler.' },
]
QA.forEach((x) => [x.answer, ...x.wrong].forEach((o) => reg('alya', o)))
export const Q_SENTENCES = QWORDS.map((q) => ({ en: q.q.en, tr: q.q.tr, pic: '' }))
export const QT = {
  cards: L('Question words! Look at the pictures.', 'Soru kelimeleri! Her birinin bir resmi ve rengi var. Resmi hatırla, soruyu hatırla.'),
  doors: L('Listen to the answer. Open the right door!', 'Cevabı dinle. Bu cevabın sorusu hangi kapıda? Doğru kapıyı aç!'),
  post: L('Listen to the question. Find the answer!', 'Soruyu dinle. Doğru cevabı bul ve postala!'),
  train: L('Make the question. Fill the train!', 'Soruyu kur. Soru kelimesi hep en başta!'),
}

// ------------------------------------------------------------------ 5 Twin Words
export interface Twin {
  id: string
  words: Word[]
  hint: string
}
const Tw = (id: string, words: [string, string][], hint: string): Twin => (reg('tr', hint), { id, words: words.map(([w, tr]) => word(w, tr)), hint })
export const TWINS: Twin[] = [
  Tw('a', [['a', 'bir'], ['an', 'bir (a, e, i, o, u önünde)'], ['and', 've']], 'a banana, an apple: an sesli harften önce gelir. and ise ve demek: a banana and an apple.'),
  Tw('days', [['Tuesday', 'salı'], ['Thursday', 'perşembe']], 'Tuesday Tu ile başlar: salı. Thursday Th ile başlar: perşembe. Haftada önce Tu, sonra Th gelir.'),
  Tw('angry', [['hungry', 'aç'], ['angry', 'kızgın']], 'hungry’de h var: hamburger yemek istiyorum! angry kızgın.'),
  Tw('thirty', [['thirsty', 'susamış'], ['thirty', 'otuz']], 'thirsty’de s var: su içmek istiyorum! thirty otuz sayısı.'),
  Tw('kitchen', [['kitchen', 'mutfak'], ['chicken', 'tavuk']], 'kitchen k ile başlar: mutfak. chicken ch ile başlar: tavuk. Tavuk mutfakta pişer!'),
  Tw('four', [['four', 'dört'], ['for', 'için'], ['forty', 'kırk']], 'four dört, for için. forty kırk: forty’de u yok!'),
  Tw('two', [['two', 'iki'], ['too', 'de, da'], ['to', '-e, -a']], 'two iki, too de-da (Me too!), to bir yere doğru.'),
  Tw('this', [['this', 'bu'], ['these', 'bunlar'], ['that', 'şu'], ['those', 'şunlar']], 'Yakında this ve these. Uzakta that ve those. Tek ise this, that; çok ise these, those.'),
]
/** fill the gap with the right twin */
export interface Gap {
  key: string
  pre: string
  post: string
  answer: string
  options: string[]
  tr: string
  pic?: string
}
const G = (key: string, pre: string, answer: string, post: string, options: string[], tr: string, pic?: string): Gap => (reg('en', `${pre} ${answer} ${post}`.replace(/\s+/g, ' ').replace(/\s+([?.!,])/g, '$1').trim()), { key, pre, post, answer, options, tr, pic })
export const gapText = (g: Gap) => `${g.pre} ${g.answer} ${g.post}`.replace(/\s+/g, ' ').replace(/\s+([?.!,])/g, '$1').trim()
export const GAPS: Gap[] = [
  G('a1', "I've got", 'an', 'apple.', ['a', 'an', 'and'], 'Bir elmam var.', 'food/apple'),
  G('a2', "I've got", 'a', 'banana.', ['a', 'an', 'and'], 'Bir muzum var.', 'food/banana'),
  G('a3', 'a sandwich', 'and', 'an apple', ['a', 'an', 'and'], 'bir sandviç ve bir elma', 'alya/got'),
  G('h1', "I'm", 'hungry', '. Pizza, please!', ['hungry', 'angry'], 'Açım. Pizza lütfen!', 'alya/hungry'),
  G('h2', "She's", 'angry', '.', ['hungry', 'angry'], 'O kızgın.', 'teacher/angry'),
  G('t1', "I'm", 'thirsty', '. Milk, please!', ['thirsty', 'thirty'], 'Susadım. Süt lütfen!', 'alya/thirsty'),
  G('t2', 'twenty, ', 'thirty', ', forty', ['thirsty', 'thirty'], 'yirmi, otuz, kırk'),
  G('k1', 'The cook is in the', 'kitchen', '.', ['kitchen', 'chicken'], 'Aşçı mutfakta.', 'cook/pizza'),
  G('k2', "I've got", 'chicken', 'for lunch.', ['kitchen', 'chicken'], 'Öğle yemeğinde tavuğum var.', 'food/chicken'),
  G('f1', 'One point', 'for', 'you!', ['four', 'for', 'forty'], 'Sana bir puan!'),
  G('f2', 'one, two, three,', 'four', '', ['four', 'for', 'forty'], 'bir, iki, üç, dört'),
  G('w1', 'I like tennis. Me', 'too', '!', ['two', 'too', 'to'], 'Tenisi severim. Ben de!'),
  G('w2', "I've got", 'two', 'apples.', ['two', 'too', 'to'], 'İki elmam var.'),
  G('w3', "Let's go", 'to', 'the gym!', ['two', 'too', 'to'], 'Hadi spor salonuna gidelim!', 'gym/v'),
  G('th1', '', 'These', 'are my pencils.', ['This', 'These'], 'Bunlar benim kalemlerim.'),
  G('th2', '', 'This', 'is my bag.', ['This', 'These'], 'Bu benim çantam.'),
]
export const TUE_THU = DAYS.filter((d) => d.w === 'Tuesday' || d.w === 'Thursday')

/** I / me / my / mine and you / your / yours */
export interface MeCard {
  w: string
  rule: string
  ex: Line
  pic: string
}
const M = (w: string, rule: string, en: string, tr: string, pic: string): MeCard => (reg('en', w), reg('tr', rule), { w, rule, ex: A(en, tr), pic })
export const ME: MeCard[] = [
  M('I', 'I cümlenin başında, işi yapan benim: I am Alya.', 'I am Alya.', 'Ben Alya’yım.', 'alya/i'),
  M('me', 'me bana, beni demek: Look at me! Bana bak!', 'Look at me!', 'Bana bak!', 'alya/wave'),
  M('my', 'my yanında bir eşya ister: my bag, my glasses.', 'This is my bag.', 'Bu benim çantam.', 'alya/my-glasses'),
  M('mine', 'mine yalnız durur, yanında eşya yok: It’s mine!', "The bag is mine.", 'Çanta benim.', 'alya/hands'),
]
export const YOU: MeCard[] = [
  M('you', 'you sen: You are my friend.', 'You are my friend.', 'Sen benim arkadaşımsın.', 'alya/you'),
  M('your', 'your yanında bir eşya ister: your bag.', 'Is this your bag?', 'Bu senin çantan mı?', 'alya/you'),
  M('yours', 'yours yalnız durur: It’s yours!', "It's yours.", 'Senin.', 'alya/you'),
]
export const ME_GAPS: Gap[] = [
  G('m1', '', 'I', 'am seven.', ['I', 'me', 'my', 'mine'], 'Ben yedi yaşındayım.', 'alya/i'),
  G('m2', 'Look at', 'me', '!', ['I', 'me', 'my', 'mine'], 'Bana bak!', 'alya/wave'),
  G('m3', 'These are', 'my', 'glasses.', ['I', 'me', 'my', 'mine'], 'Bunlar benim gözlüğüm.', 'alya/my-glasses'),
  G('m4', 'The lilac bag is', 'mine', '.', ['I', 'me', 'my', 'mine'], 'Lila çanta benim.'),
  G('m5', 'Pass', 'me', 'the pen, please.', ['I', 'me', 'my', 'mine'], 'Kalemi bana uzat lütfen.'),
  G('m6', '', 'My', 'favourite colour is lilac.', ['I', 'Me', 'My', 'Mine'], 'En sevdiğim renk lila.'),
  G('y1', 'Is this', 'your', 'apple?', ['you', 'your', 'yours'], 'Bu senin elman mı?', 'food/apple'),
  G('y2', 'The apple is', 'yours', '.', ['you', 'your', 'yours'], 'Elma senin.'),
  G('y3', 'Thank', 'you', '!', ['you', 'your', 'yours'], 'Teşekkür ederim!'),
]
/** one word, two meanings: pick the picture for the sentence */
export interface TwoWay {
  w: string
  a: { line: Line; pic: string; icon?: string }
  b: { line: Line; pic: string; icon?: string }
}
const TwW = (w: string, a: [string, string, string, string?], b: [string, string, string, string?]): TwoWay => ({
  w,
  a: { line: L(a[0], a[1]), pic: a[2], icon: a[3] },
  b: { line: L(b[0], b[1]), pic: b[2], icon: b[3] },
})
export const TWO_WAYS: TwoWay[] = [
  TwW('you', ['You are my friend.', 'Sen benim arkadaşımsın. (sen)', 'alya/you'], ['You are my friends.', 'Siz benim arkadaşlarımsınız. (siz)', 'scene/you-all']),
  TwW('orange', ["I've got an orange.", 'Bir portakalım var. (portakal)', 'obj/orange'], ['The ball is orange.', 'Top turuncu. (turuncu)', 'obj/orange-ball']),
  TwW('glasses', ['My glasses are pink.', 'Gözlüğüm pembe. (gözlük)', 'obj/glasses'], ['Two glasses, please.', 'İki bardak lütfen. (bardak)', 'obj/two-glasses']),
  TwW('ring', ['Look at my ring!', 'Yüzüğüme bak! (yüzük)', 'obj/ring'], ['Hold the rings!', 'Halkaları tut! (halka)', 'gear/rings']),
  TwW('right', ["That's right!", 'Bu doğru! (doğru)', '', '✅'], ['Turn right!', 'Sağa dön! (sağ)', 'move/right']),
  TwW('turn', ["It's your turn.", 'Sıra sende. (sıra)', 'class/hands'], ['Turn around!', 'Arkanı dön! (dön)', 'move/turn']),
  TwW('point', ['One point for you!', 'Sana bir puan! (puan)', '', '⭐'], ['Point to the board.', 'Tahtayı göster. (göster)', 'class/board']),
]
export const TT = {
  twins: L('Twin words look the same. Look carefully!', 'İkiz kelimeler birbirine çok benziyor. Harflere dikkatle bak!'),
  magnifier: L('Use the magnifier. Which word is right?', 'Büyüteci kullan. Boşluğa hangi kelime gelir?'),
  me: L('I, me, my, mine. Look and listen.', 'I, me, my, mine: hepsi “ben” ile ilgili ama farklı yerlerde kullanılır.'),
  meGame: L('I, me, my or mine?', 'I mi, me mi, my mi, mine mı? Kurala bak.'),
  two: L('One word, two meanings! Listen and find the picture.', 'Bir kelime, iki anlam! Cümleyi dinle, doğru resmi bul.'),
}

// ------------------------------------------------------------------ 6 Dear Diary
export interface DiaryLine {
  key: string
  /** "Today is ___." */
  pre: string
  post: string
  answer: string
  options: string[]
  /** the picture that tells the answer */
  pic?: string
  icon?: string
  tr: string
}
const D = (key: string, pre: string, answer: string, post: string, options: string[], tr: string, pic?: string, icon?: string): DiaryLine => {
  // "Today is Tuesday." / "We have Maths and Life Studies."
  if (post && !/^[.!?,]/.test(post)) post = ' ' + post
  reg('alya', `${pre} ${answer}${post}`.trim())
  reg('en', `${pre} ${answer}${post}`.trim()) // the train reads it in the teacher's voice
  reg('tr', tr)
  return { key, pre, post, answer, options, pic, icon, tr }
}
export const diaryText = (d: DiaryLine) => `${d.pre} ${d.answer}${d.post}`.trim()
export const DIARY_INTRO = A('Dear Diary,', 'Sevgili Günlük,')
export const DIARY_END = A('Good night!', 'İyi geceler!')
export const DIARY_PAGES: DiaryLine[][] = [
  [
    D('d1', 'Today is', 'Tuesday', '.', ['Tuesday', 'Thursday'], 'Bugün salı.', '', '📅 Tuesday'),
    D('f1', 'I am', 'happy', '.', ['happy', 'tired', 'hungry'], 'Mutluyum.', 'alya/happy'),
    D('l1', 'My favourite lesson is', 'English', '.', ['English', 'Maths', 'Turkish'], 'En sevdiğim ders İngilizce.', '', '🔤'),
    D('g1', "For lunch, I've got a sandwich and", 'an apple', '.', ['an apple', 'a apple', 'and apple'], 'Öğle yemeğinde bir sandviçim ve bir elmam var.', 'alya/got'),
    D('n1', "I haven't got", 'cake', '.', ['cake', 'pizza'], 'Pastam yok.', 'food/cake', '🚫'),
    D('a1', 'After school, I play', 'tennis', '.', ['tennis', 'volleyball'], 'Okuldan sonra tenis oynarım.', 'after/tennis', '🎾'),
  ],
  [
    D('d2', 'Today is', 'Thursday', '.', ['Tuesday', 'Thursday'], 'Bugün perşembe.', '', '📅 Thursday'),
    D('f2', 'I am', 'tired', '.', ['happy', 'tired', 'angry'], 'Yorgunum.', 'alya/tired'),
    D('l2', 'We have', 'Maths', 'and Life Studies.', ['Maths', 'English', 'Turkish'], 'Matematik ve hayat bilgisi dersimiz var.', '', '🧮'),
    D('g2', "For lunch, I've got", 'pizza', 'and peas.', ['pizza', 'chicken', 'cake'], 'Öğle yemeğinde pizzam ve bezelyem var.', 'food/pizza'),
    D('h2', 'My friend Mia', 'has', 'a banana.', ['has', 'have'], 'Arkadaşım Mia’nın bir muzu var.', 'friend/mia-banana'),
    D('a2', 'After school, I play', 'volleyball', '.', ['tennis', 'volleyball'], 'Okuldan sonra voleybol oynarım.', 'after/volleyball', '🏐'),
  ],
]
export const DIARY_CARDS: Line[] = [
  DIARY_INTRO,
  A('Today is Monday.', 'Bugün pazartesi.'),
  A('I am happy.', 'Mutluyum.'),
  A('My favourite lesson is English.', 'En sevdiğim ders İngilizce.'),
  A("For lunch, I've got a sandwich.", 'Öğle yemeğinde bir sandviçim var.'),
  A("I haven't got cake.", 'Pastam yok.'),
  A('After school, I play tennis.', 'Okuldan sonra tenis oynarım.'),
  DIARY_END,
]
export const DIARY_BLANKS: Blank[] = [
  B('Today is', 'Tuesday', '.', 'Bugün salı.', 'diary/write'),
  B('Today is', 'Thursday', '.', 'Bugün perşembe.', 'diary/write'),
  B('I am', 'happy', '.', 'Mutluyum.', 'alya/happy'),
  B('My favourite lesson is', 'English', '.', 'En sevdiğim ders İngilizce.', 'diary/think'),
  B("I've got an", 'apple', '.', 'Bir elmam var.', 'food/apple'),
  B('After school, I play', 'tennis', '.', 'Okuldan sonra tenis oynarım.', 'diary/hug'),
]
export const DT = {
  cards: L('This is my diary. Listen and read.', 'Bu benim günlüğüm. Günlükte kullanacağın cümleleri dinle ve oku.'),
  page: L('Look at the pictures and write your diary!', 'Resimlere bak ve doğru kelimeyi seç. Her doğru cevap günlüğüne yazılacak!'),
  page2: L('A new day! Write your diary again.', 'Yeni bir gün! Günlüğünü yine yaz.'),
  done: L('Your diary page is ready!', 'Günlük sayfan hazır!'),
}

// ------------------------------------------------------------------ 7 Gym Show (final)
export const MOVES: Cmd[] = [
  C('jump', 'Jump!', 'Zıpla!', 'move/jump'),
  C('turn', 'Turn around!', 'Arkanı dön!', 'move/turn'),
  C('toes', 'Touch your toes!', 'Ayak parmaklarına dokun!', 'move/toes'),
  C('one-leg', 'Stand on one leg!', 'Tek ayak üstünde dur!', 'move/one-leg'),
  C('arms-up', 'Arms up!', 'Kollar yukarı!', 'move/arms-up'),
  C('right', 'Turn right!', 'Sağa dön!', 'move/right'),
  C('sit', 'Sit down!', 'Otur!', 'move/sit'),
  C('run', 'Run!', 'Koş!', 'move/run'),
]
export const GYM = {
  coach: L('Coach says! Look and listen.', 'Koç ne diyor? Hareketlere bak ve dinle.'),
  do: L('Listen to the coach. Find the move!', 'Koçu dinle. Doğru hareketi bul!'),
  beam: L('Walk on the beam! Every right word is one step.', 'Denge aletinde yürü! Her doğru kelime bir adım.'),
  trampoline: L('Jump on the trampoline! Catch the number.', 'Trambolinde zıpla! Söylenen sayıyı yakala.'),
  ribbon: L('Ribbon dance! Catch the right food.', 'Kurdele dansı! Söylenen yemeği yakala.'),
  rings: L('Hold the rings! Make the sentence.', 'Halkalara tutun! Cümleyi kur.'),
  final: L('The judges are watching. Write the word!', 'Jüri izliyor! Kelimeyi dinle ve yaz.'),
}
export const GYM_SENTENCES: { en: string; tr: string; pic: string }[] = [
  { en: "I've got an apple.", tr: 'Bir elmam var.', pic: 'food/apple' },
  { en: 'She has a banana.', tr: 'Onun bir muzu var.', pic: 'friend/mia-banana' },
  { en: 'Have we got any milk?', tr: 'Hiç sütümüz var mı?', pic: 'obj/milk' },
  { en: 'Where is the cat?', tr: 'Kedi nerede?', pic: 'cat/sit' },
  { en: 'Today is Thursday.', tr: 'Bugün perşembe.', pic: 'diary/write' },
  { en: 'This is my bag.', tr: 'Bu benim çantam.', pic: 'alya/my-glasses' },
]
GYM_SENTENCES.forEach((s) => reg('en', s.en))
export const GYM_WRITE: Word[] = [FOODS[3], FOODS[0], DAYS[1], DAYS[3], word('forty', 'kırk'), word('thirty', 'otuz')]

// ------------------------------------------------------------------ numbers 1-100 (trampoline)
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
export function numWord(n: number): string {
  if (n === 100) return 'one hundred'
  if (n < 10) return ONES[n]
  if (n < 20) return TEENS[n - 10]
  return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')
}
for (let n = 1; n <= 100; n++) reg('en', numWord(n))
/** numbers that are easy to mix up with n (13 / 30, 46 / 64 …) */
export function lookAlikes(n: number): number[] {
  const c = new Set<number>()
  const t = Math.floor(n / 10), o = n % 10
  if (n >= 13 && n <= 19) c.add((n - 10) * 10)
  if (o === 0 && t >= 3 && t <= 9) c.add(10 + t)
  if (t >= 1 && o >= 1 && n > 20) c.add(o * 10 + t)
  c.add(n + 10); c.add(n - 10); c.add(n + 1); c.add(n - 1)
  return [...c].filter((x) => x >= 1 && x <= 100 && x !== n)
}
