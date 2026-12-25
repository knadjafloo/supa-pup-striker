export interface ComicPanel {
  sceneEmoji: string;
  bgClass: string;
  soundEffect: string;
  pictureClue: string;
  text: string;
}

export interface DecodableComic {
  id: string;
  title: string;
  level: number;
  targetFocus: string;
  coverEmoji: string;
  panels: ComicPanel[];
  comprehension: {
    question: string;
    options: Array<{ label: string; emoji: string; correct: boolean }>;
  };
  // BC Grade 1 Speaking & Listening connection prompt
  connectionPrompt: string;
}

export const DECODABLE_COMICS: DecodableComic[] = [
  {
    id: 'comic-1',
    title: 'Pup Can Run!',
    level: 1,
    targetFocus: 'Short a & u + Dolch Pre-K',
    coverEmoji: '🐕',
    panels: [
      {
        sceneEmoji: '🐕 🧢',
        bgClass: 'from-sky-200 to-emerald-200',
        soundEffect: 'WOOF!',
        pictureClue: 'Look at the pup wearing a red cap!',
        text: 'I see a big pup. The pup has a red hat.',
      },
      {
        sceneEmoji: '🐕 💨 ⚽',
        bgClass: 'from-yellow-200 to-lime-200',
        soundEffect: 'ZOOM!',
        pictureClue: 'The pup is sprinting fast with a soccer ball!',
        text: 'The pup can run fast! Run, pup, run!',
      },
      {
        sceneEmoji: '🐱 🎩 ⚽',
        bgClass: 'from-orange-200 to-amber-200',
        soundEffect: 'BONK!',
        pictureClue: 'Oh no! A silly cat sat right in the way!',
        text: 'A bad cat sat on the mat. Stop, cat!',
      },
      {
        sceneEmoji: '⚽ 🥅 🏆',
        bgClass: 'from-emerald-200 to-cyan-200',
        soundEffect: 'GOAL!!',
        pictureClue: 'The ball zoomed right into the net!',
        text: 'The pup can hit it in! We win! Fun!',
      },
    ],
    comprehension: {
      question: 'Who sat on the mat in the story?',
      options: [
        { label: 'A silly cat', emoji: '🐱', correct: true },
        { label: 'A big fox', emoji: '🦊', correct: false },
        { label: 'A red hen', emoji: '🐔', correct: false },
      ],
    },
    connectionPrompt: 'Talk with Mom or Dad: What funny thing would YOUR superhero dog do on a soccer field?',
  },
  {
    id: 'comic-2',
    title: 'Supa Pup in the Mud',
    level: 2,
    targetFocus: 'Short i, o, u + Sight Words',
    coverEmoji: '🟤',
    panels: [
      {
        sceneEmoji: '🌧️ 🐶 ⚽',
        bgClass: 'from-slate-200 to-sky-200',
        soundEffect: 'SPLISH!',
        pictureClue: 'It rained on the soccer field and made wet mud!',
        text: 'It is wet. The dog ran in the big mud.',
      },
      {
        sceneEmoji: '🐶 🟤 🐷',
        bgClass: 'from-amber-200 to-orange-200',
        soundEffect: 'SQUISH!',
        pictureClue: 'A muddy pig wants to play soccer too!',
        text: 'A big pig is in the mud! Dig, pig, dig!',
      },
      {
        sceneEmoji: '🐶 ⚽ 🥅',
        bgClass: 'from-lime-200 to-emerald-200',
        soundEffect: 'POW!',
        pictureClue: 'The dog and pig pass and score!',
        text: 'The dog and the pig can win the cup!',
      },
      {
        sceneEmoji: '🛁 🫧 🐶',
        bgClass: 'from-cyan-200 to-blue-200',
        soundEffect: 'BUBBLE!',
        pictureClue: 'Time to wash off all the mud in the tub!',
        text: 'Mom said, "Get in the hot tub, pup!"',
      },
    ],
    comprehension: {
      question: 'Why did Mom say "Get in the hot tub"?',
      options: [
        { label: 'The pup was covered in mud!', emoji: '🟤', correct: true },
        { label: 'The pup lost his hat.', emoji: '🧢', correct: false },
        { label: 'It was time for bed.', emoji: '🛏️', correct: false },
      ],
    },
    connectionPrompt: 'Make a Connection: Have you ever played outside when it was muddy or rainy? What happened?',
  },
  {
    id: 'comic-3',
    title: 'The Red Net Cop',
    level: 3,
    targetFocus: 'Short e & o + Dolch K',
    coverEmoji: '🥅',
    panels: [
      {
        sceneEmoji: '👮 🐕 🧤',
        bgClass: 'from-blue-200 to-indigo-200',
        soundEffect: 'HERO!',
        pictureClue: 'Hero Pup is the goalie in front of the red net!',
        text: 'The dog cop is at the red net. He can hop!',
      },
      {
        sceneEmoji: '🦊 ⚽ 💨',
        bgClass: 'from-orange-200 to-red-200',
        soundEffect: 'WHOOSH!',
        pictureClue: 'A sneaky fox shoots the ball hard!',
        text: 'A fox had a big kick at the top of the net!',
      },
      {
        sceneEmoji: '🐕 🧤 💥',
        bgClass: 'from-yellow-200 to-amber-200',
        soundEffect: 'ZAP!',
        pictureClue: 'The dog jumps high and blocks the shot!',
        text: 'No, fox! The dog cop can get it! Pop!',
      },
      {
        sceneEmoji: '🐕 🦊 🤝',
        bgClass: 'from-emerald-200 to-teal-200',
        soundEffect: 'HIGH 5!',
        pictureClue: 'The fox and dog are good sports!',
        text: 'The fox said, "You are a good cop! Let us play!"',
      },
    ],
    comprehension: {
      question: 'Who tried to kick the ball into the red net?',
      options: [
        { label: 'A sneaky fox', emoji: '🦊', correct: true },
        { label: 'A little bug', emoji: '🐞', correct: false },
        { label: 'A pink pig', emoji: '🐷', correct: false },
      ],
    },
    connectionPrompt: 'Ask a Question: What question would you ask the Hero Dog Cop after that big save?',
  },
  {
    id: 'comic-4',
    title: 'Ten Men and a Big Jet',
    level: 4,
    targetFocus: 'Mixed Short Vowels + Vacation!',
    coverEmoji: '✈️',
    panels: [
      {
        sceneEmoji: '✈️ 🧳 🐕',
        bgClass: 'from-sky-200 to-blue-200',
        soundEffect: 'VROOM!',
        pictureClue: 'A giant jet is taking everyone on a fun trip!',
        text: 'Ten men and a pup get on a big red jet.',
      },
      {
        sceneEmoji: '🎒 ⚽ 🧢',
        bgClass: 'from-amber-200 to-yellow-200',
        soundEffect: 'ZIP!',
        pictureClue: 'Check the travel bag — did we pack the soccer ball?',
        text: 'Zip up my bag! I have my cap and a map.',
      },
      {
        sceneEmoji: '☀️ 🏖️ ⚽',
        bgClass: 'from-yellow-200 to-orange-200',
        soundEffect: 'YAY!',
        pictureClue: 'It is hot and sunny at the beach!',
        text: 'Look at the hot sun! We can run and play!',
      },
      {
        sceneEmoji: '🥤 🐶 🌟',
        bgClass: 'from-teal-200 to-emerald-200',
        soundEffect: 'SLURP!',
        pictureClue: 'A cool drink after a fun beach game!',
        text: 'We like this trip! Pass me a cold cup!',
      },
    ],
    comprehension: {
      question: 'What did the pup pack in his bag?',
      options: [
        { label: 'His cap and a map', emoji: '🗺️', correct: true },
        { label: 'A pet hen', emoji: '🐔', correct: false },
        { label: 'A wet mop', emoji: '🧹', correct: false },
      ],
    },
    connectionPrompt: 'Vacation Connection: What are 2 things you are excited to pack or do on OUR vacation?',
  },
  {
    id: 'comic-5',
    title: 'The Fish Shop Kick',
    level: 5,
    targetFocus: 'Digraphs (sh, ch, th, ck) + Dolch 1st',
    coverEmoji: '🐠',
    panels: [
      {
        sceneEmoji: '🏪 🐠 🐕',
        bgClass: 'from-cyan-200 to-teal-200',
        soundEffect: 'DING!',
        pictureClue: 'Supa Pup walks past a bright fish shop!',
        text: 'Supa Pup went to the big fish shop with his dad.',
      },
      {
        sceneEmoji: '🦆 🧦 ⚽',
        bgClass: 'from-yellow-200 to-lime-200',
        soundEffect: 'QUACK!',
        pictureClue: 'A funny duck in a sock wants to kick the ball!',
        text: 'Look at that duck! That duck has one red sock!',
      },
      {
        sceneEmoji: '🐕 ⚽ 🦆',
        bgClass: 'from-emerald-200 to-green-200',
        soundEffect: 'THWACK!',
        pictureClue: 'They pass the ball back and forth on the path!',
        text: 'Kick it on the path! Pass, stop, and kick!',
      },
      {
        sceneEmoji: '💬 🐶 🦆',
        bgClass: 'from-purple-200 to-pink-200',
        soundEffect: 'HAHA!',
        pictureClue: 'Two happy teammates chatting after the match!',
        text: 'They had a fun chat. "Thank you, duck!"',
      },
    ],
    comprehension: {
      question: 'What silly thing was the duck wearing?',
      options: [
        { label: 'One red sock!', emoji: '🧦', correct: true },
        { label: 'A yellow jet', emoji: '✈️', correct: false },
        { label: 'A black box', emoji: '📦', correct: false },
      ],
    },
    connectionPrompt: 'Creative Thinking: If a duck joined your soccer team, what position should it play?',
  },
];

export const SENTENCE_FRAMES = [
  { id: 'f1', label: 'I like ___ .', starter: 'I like', suggestions: ['Dogman', 'soccer', 'my pup', 'red hats', 'to run'] },
  { id: 'f2', label: 'Supa Pup can ___ .', starter: 'Supa Pup can', suggestions: ['kick', 'run fast', 'hop', 'win the cup', 'dig'] },
  { id: 'f3', label: 'I see a ___ .', starter: 'I see a', suggestions: ['big dog', 'red net', 'fast jet', 'hot sun', 'funny cat'] },
  { id: 'f4', label: 'We went to ___ .', starter: 'We went to', suggestions: ['the shop', 'play soccer', 'the big ship', 'the park'] },
  { id: 'f5', label: 'My own sentence!', starter: '', suggestions: ['The', 'I', 'Supa Pup', 'Dogman', 'can', 'like', 'kick', 'win'] },
];

export const COMIC_STAMPS = [
  { emoji: '🐶', label: 'Supa Pup' },
  { emoji: '⚽', label: 'Soccer Ball' },
  { emoji: '🥅', label: 'Goal Net' },
  { emoji: '🏆', label: 'Trophy' },
  { emoji: '🐱', label: 'Sneaky Cat' },
  { emoji: '🤖', label: 'Robot' },
  { emoji: '✈️', label: 'Vacation Jet' },
  { emoji: '☀️', label: 'Sun' },
  { emoji: '💥', label: 'POW!' },
  { emoji: '🦸', label: 'Hero Cape' },
  { emoji: '🦖', label: 'Dino' },
  { emoji: '🏖️', label: 'Beach' },
];
