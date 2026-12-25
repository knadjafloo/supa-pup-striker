export type ShortVowel = 'a' | 'i' | 'o' | 'u' | 'e' | 'digraph';

export interface PhonicsWord {
  id: string;
  word: string;
  phonemes: string[];
  vowel: ShortVowel;
  level: number; // 1..7 UFLI progression
  emoji: string;
  clue: string;
  distractors: string[]; // Visually/phonetically close words for real decoding
}

export interface HeggertyDrill {
  id: string;
  type: 'blend' | 'segment' | 'initial' | 'final' | 'substitute';
  level: number;
  prompt: string;
  spokenPrompt: string;
  phonemes?: string[];
  baseWord?: string;
  swapFrom?: string;
  swapTo?: string;
  answer: string;
  answerEmoji: string;
  options: Array<{ label: string; emoji?: string }>;
  teachingTip: string;
}

export const UFLI_LEVELS = [
  { level: 1, id: 'short-a', title: 'Short a Kickoff', vowel: 'a' as ShortVowel, badge: '⚽', desc: 'cat, hat, bag, fan, dad' },
  { level: 2, id: 'short-i', title: 'Short i Dribble', vowel: 'i' as ShortVowel, badge: '🐕', desc: 'big, pig, sit, win, kid' },
  { level: 3, id: 'short-o', title: 'Short o Pass', vowel: 'o' as ShortVowel, badge: '🥅', desc: 'dog, hop, top, box, hot' },
  { level: 4, id: 'short-u', title: 'Short u Sprint', vowel: 'u' as ShortVowel, badge: '☀️', desc: 'pup, run, sun, mud, cup' },
  { level: 5, id: 'short-e', title: 'Short e Volley', vowel: 'e' as ShortVowel, badge: '🕸️', desc: 'red, net, pet, ten, jet' },
  { level: 6, id: 'mixed-cvc', title: 'Vowel Mix Match', vowel: 'a' as ShortVowel, badge: '🏆', desc: 'Tricky short vowel swaps!' },
  { level: 7, id: 'digraphs', title: 'Pro Digraphs & Soccer', vowel: 'digraph' as ShortVowel, badge: '🦸', desc: 'sh, ch, th, ck & kick!' },
];

export const PHONICS_WORDS: PhonicsWord[] = [
  // Level 1: Short a
  { id: 'cat', word: 'cat', phonemes: ['c', 'a', 't'], vowel: 'a', level: 1, emoji: '🐱', clue: 'A furry pet that says meow!', distractors: ['cot', 'cut', 'cap'] },
  { id: 'hat', word: 'hat', phonemes: ['h', 'a', 't'], vowel: 'a', level: 1, emoji: '🧢', clue: 'Supa Pup wears this on his head!', distractors: ['hit', 'hot', 'ham'] },
  { id: 'bat', word: 'bat', phonemes: ['b', 'a', 't'], vowel: 'a', level: 1, emoji: '🦇', clue: 'It flies in the night sky!', distractors: ['bag', 'bit', 'but'] },
  { id: 'map', word: 'map', phonemes: ['m', 'a', 'p'], vowel: 'a', level: 1, emoji: '🗺️', clue: 'Helps us find the treasure!', distractors: ['mat', 'mop', 'man'] },
  { id: 'bag', word: 'bag', phonemes: ['b', 'a', 'g'], vowel: 'a', level: 1, emoji: '🎒', clue: 'Carry your soccer cleats in this!', distractors: ['big', 'bug', 'bat'] },
  { id: 'fan', word: 'fan', phonemes: ['f', 'a', 'n'], vowel: 'a', level: 1, emoji: '🌬️', clue: 'Blows cool air — or cheers at soccer!', distractors: ['fin', 'fun', 'fat'] },
  { id: 'van', word: 'van', phonemes: ['v', 'a', 'n'], vowel: 'a', level: 1, emoji: '🚐', clue: 'A big ride to the soccer game!', distractors: ['pan', 'man', 'vet'] },
  { id: 'jam', word: 'jam', phonemes: ['j', 'a', 'm'], vowel: 'a', level: 1, emoji: '🍓', clue: 'Yummy sweet fruit on toast!', distractors: ['jet', 'jog', 'ham'] },
  { id: 'pan', word: 'pan', phonemes: ['p', 'a', 'n'], vowel: 'a', level: 1, emoji: '🍳', clue: 'You cook pancakes in this!', distractors: ['pen', 'pin', 'pat'] },
  { id: 'dad', word: 'dad', phonemes: ['d', 'a', 'd'], vowel: 'a', level: 1, emoji: '👨', clue: 'He plays soccer with you!', distractors: ['did', 'dot', 'bad'] },
  { id: 'mat', word: 'mat', phonemes: ['m', 'a', 't'], vowel: 'a', level: 1, emoji: '🧘', clue: 'Wipe your muddy cleats on this!', distractors: ['map', 'met', 'mad'] },
  { id: 'cap', word: 'cap', phonemes: ['c', 'a', 'p'], vowel: 'a', level: 1, emoji: '🧢', clue: 'A cool team hat!', distractors: ['cup', 'cop', 'cat'] },

  // Level 2: Short i
  { id: 'pig', word: 'pig', phonemes: ['p', 'i', 'g'], vowel: 'i', level: 2, emoji: '🐷', clue: 'A pink farm animal that says oink!', distractors: ['peg', 'pug', 'pin'] },
  { id: 'dig', word: 'dig', phonemes: ['d', 'i', 'g'], vowel: 'i', level: 2, emoji: '⛏️', clue: 'Dogs love to do this in the dirt!', distractors: ['dog', 'dug', 'dip'] },
  { id: 'big', word: 'big', phonemes: ['b', 'i', 'g'], vowel: 'i', level: 2, emoji: '🐘', clue: 'Not small — super huge!', distractors: ['bag', 'bug', 'bit'] },
  { id: 'win', word: 'win', phonemes: ['w', 'i', 'n'], vowel: 'i', level: 2, emoji: '🏆', clue: 'Score more goals to do this!', distractors: ['wet', 'wig', 'fin'] },
  { id: 'sit', word: 'sit', phonemes: ['s', 'i', 't'], vowel: 'i', level: 2, emoji: '🪑', clue: 'Good dog! Do this on the bench!', distractors: ['sat', 'set', 'six'] },
  { id: 'zip', word: 'zip', phonemes: ['z', 'i', 'p'], vowel: 'i', level: 2, emoji: '🤐', clue: 'Close up your jacket fast!', distractors: ['zap', 'dip', 'tip'] },
  { id: 'six', word: 'six', phonemes: ['s', 'i', 'x'], vowel: 'i', level: 2, emoji: '6️⃣', clue: 'Iliya is this many years old!', distractors: ['sit', 'fox', 'mix'] },
  { id: 'kid', word: 'kid', phonemes: ['k', 'i', 'd'], vowel: 'i', level: 2, emoji: '🧒', clue: 'A super cool Grade 1 soccer star!', distractors: ['kit', 'lid', 'dad'] },
  { id: 'fin', word: 'fin', phonemes: ['f', 'i', 'n'], vowel: 'i', level: 2, emoji: '🦈', clue: 'A shark swims with this!', distractors: ['fan', 'fun', 'fit'] },
  { id: 'lip', word: 'lip', phonemes: ['l', 'i', 'p'], vowel: 'i', level: 2, emoji: '👄', clue: 'Part of your smiling mouth!', distractors: ['lap', 'lid', 'tip'] },
  { id: 'hit', word: 'hit', phonemes: ['h', 'i', 't'], vowel: 'i', level: 2, emoji: '💥', clue: 'Pow! The ball can do this to the post!', distractors: ['hat', 'hot', 'hut'] },
  { id: 'pin', word: 'pin', phonemes: ['p', 'i', 'n'], vowel: 'i', level: 2, emoji: '📌', clue: 'A tiny sharp tack on a board!', distractors: ['pan', 'pen', 'pig'] },

  // Level 3: Short o
  { id: 'dog', word: 'dog', phonemes: ['d', 'o', 'g'], vowel: 'o', level: 3, emoji: '🐶', clue: 'Supa Pup is a super hero one!', distractors: ['dig', 'dug', 'dot'] },
  { id: 'hop', word: 'hop', phonemes: ['h', 'o', 'p'], vowel: 'o', level: 3, emoji: '🐸', clue: 'Jump up and down like a frog!', distractors: ['hot', 'hip', 'top'] },
  { id: 'top', word: 'top', phonemes: ['t', 'o', 'p'], vowel: 'o', level: 3, emoji: '🔝', clue: 'Letters start here — not the bottom!', distractors: ['tap', 'tip', 'pot'] },
  { id: 'fox', word: 'fox', phonemes: ['f', 'o', 'x'], vowel: 'o', level: 3, emoji: '🦊', clue: 'A clever orange forest animal!', distractors: ['box', 'fix', 'fog'] },
  { id: 'box', word: 'box', phonemes: ['b', 'o', 'x'], vowel: 'o', level: 3, emoji: '📦', clue: 'A cardboard fort for a sneaky cat!', distractors: ['fox', 'bus', 'bug'] },
  { id: 'hot', word: 'hot', phonemes: ['h', 'o', 't'], vowel: 'o', level: 3, emoji: '🔥', clue: 'Warm like a sunny vacation beach!', distractors: ['hat', 'hit', 'hut'] },
  { id: 'pot', word: 'pot', phonemes: ['p', 'o', 't'], vowel: 'o', level: 3, emoji: '🍲', clue: 'Cook yummy soup in this!', distractors: ['pat', 'pet', 'pit'] },
  { id: 'mop', word: 'mop', phonemes: ['m', 'o', 'p'], vowel: 'o', level: 3, emoji: '🧹', clue: 'Cleans up muddy paw prints!', distractors: ['map', 'mom', 'hop'] },
  { id: 'cop', word: 'cop', phonemes: ['c', 'o', 'p'], vowel: 'o', level: 3, emoji: '👮', clue: 'A brave comic-book hero officer!', distractors: ['cap', 'cup', 'cot'] },
  { id: 'log', word: 'log', phonemes: ['l', 'o', 'g'], vowel: 'o', level: 3, emoji: '🪵', clue: 'A big fallen tree trunk!', distractors: ['dog', 'leg', 'jog'] },
  { id: 'dot', word: 'dot', phonemes: ['d', 'o', 't'], vowel: 'o', level: 3, emoji: '⚫', clue: 'Down and ___ makes the letter i!', distractors: ['dog', 'dad', 'hot'] },
  { id: 'jog', word: 'jog', phonemes: ['j', 'o', 'g'], vowel: 'o', level: 3, emoji: '🏃', clue: 'A steady warm-up run around the field!', distractors: ['jam', 'jug', 'dog'] },

  // Level 4: Short u
  { id: 'pup', word: 'pup', phonemes: ['p', 'u', 'p'], vowel: 'u', level: 4, emoji: '🐕', clue: 'A playful young hero dog!', distractors: ['pop', 'cup', 'pig'] },
  { id: 'sun', word: 'sun', phonemes: ['s', 'u', 'n'], vowel: 'u', level: 4, emoji: '☀️', clue: 'Shines bright on vacation!', distractors: ['sat', 'sit', 'run'] },
  { id: 'run', word: 'run', phonemes: ['r', 'u', 'n'], vowel: 'u', level: 4, emoji: '💨', clue: 'Sprint fast down the soccer field!', distractors: ['ran', 'rug', 'sun'] },
  { id: 'bug', word: 'bug', phonemes: ['b', 'u', 'g'], vowel: 'u', level: 4, emoji: '🐞', clue: 'A tiny spotted beetle in the grass!', distractors: ['bag', 'big', 'bus'] },
  { id: 'cup', word: 'cup', phonemes: ['c', 'u', 'p'], vowel: 'u', level: 4, emoji: '🥤', clue: 'Take a drink — or win the World ___!', distractors: ['cap', 'cop', 'cut'] },
  { id: 'bus', word: 'bus', phonemes: ['b', 'u', 's'], vowel: 'u', level: 4, emoji: '🚌', clue: 'Takes the whole team to the match!', distractors: ['bug', 'bun', 'box'] },
  { id: 'mud', word: 'mud', phonemes: ['m', 'u', 'd'], vowel: 'u', level: 4, emoji: '🟤', clue: 'Squishy wet dirt after rain!', distractors: ['mad', 'mug', 'mom'] },
  { id: 'hug', word: 'hug', phonemes: ['h', 'u', 'g'], vowel: 'u', level: 4, emoji: '🤗', clue: 'A big warm team celebration squeeze!', distractors: ['hut', 'mug', 'rug'] },
  { id: 'mug', word: 'mug', phonemes: ['m', 'u', 'g'], vowel: 'u', level: 4, emoji: '☕', clue: 'Holds warm hot chocolate!', distractors: ['mud', 'bug', 'rug'] },
  { id: 'nut', word: 'nut', phonemes: ['n', 'u', 't'], vowel: 'u', level: 4, emoji: '🌰', clue: 'Squirrels love to hide this!', distractors: ['net', 'not', 'cut'] },
  { id: 'tub', word: 'tub', phonemes: ['t', 'u', 'b'], vowel: 'u', level: 4, emoji: '🛁', clue: 'Time for a bubble bath after muddy soccer!', distractors: ['top', 'tug', 'cub'] },
  { id: 'fun', word: 'fun', phonemes: ['f', 'u', 'n'], vowel: 'u', level: 4, emoji: '🎉', clue: 'Playing soccer and reading comics is this!', distractors: ['fan', 'fin', 'run'] },

  // Level 5: Short e
  { id: 'net', word: 'net', phonemes: ['n', 'e', 't'], vowel: 'e', level: 5, emoji: '🥅', clue: 'Kick the soccer ball right into this!', distractors: ['nut', 'not', 'pet'] },
  { id: 'red', word: 'red', phonemes: ['r', 'e', 'd'], vowel: 'e', level: 5, emoji: '🔴', clue: 'The color of Supa Pup’s hero cape!', distractors: ['bed', 'run', 'rod'] },
  { id: 'pet', word: 'pet', phonemes: ['p', 'e', 't'], vowel: 'e', level: 5, emoji: '🐾', clue: 'A friendly animal friend at home!', distractors: ['pat', 'pit', 'pot'] },
  { id: 'jet', word: 'jet', phonemes: ['j', 'e', 't'], vowel: 'e', level: 5, emoji: '✈️', clue: 'Flies fast in the sky on vacation!', distractors: ['jam', 'jog', 'net'] },
  { id: 'ten', word: 'ten', phonemes: ['t', 'e', 'n'], vowel: 'e', level: 5, emoji: '🔟', clue: 'Count all your fingers: ___!', distractors: ['tin', 'tan', 'hen'] },
  { id: 'bed', word: 'bed', phonemes: ['b', 'e', 'd'], vowel: 'e', level: 5, emoji: '🛏️', clue: 'Cozy spot for bedtime stories!', distractors: ['bad', 'bud', 'red'] },
  { id: 'hen', word: 'hen', phonemes: ['h', 'e', 'n'], vowel: 'e', level: 5, emoji: '🐔', clue: 'A clucking farm bird!', distractors: ['hat', 'pen', 'men'] },
  { id: 'pen', word: 'pen', phonemes: ['p', 'e', 'n'], vowel: 'e', level: 5, emoji: '🖊️', clue: 'Draw awesome comic books with this!', distractors: ['pan', 'pin', 'pet'] },
  { id: 'web', word: 'web', phonemes: ['w', 'e', 'b'], vowel: 'e', level: 5, emoji: '🕸️', clue: 'A clever spider spins this!', distractors: ['wet', 'win', 'wed'] },
  { id: 'wet', word: 'wet', phonemes: ['w', 'e', 't'], vowel: 'e', level: 5, emoji: '💦', clue: 'Splashed by a giant rain puddle!', distractors: ['web', 'win', 'net'] },
  { id: 'leg', word: 'leg', phonemes: ['l', 'e', 'g'], vowel: 'e', level: 5, emoji: '🦵', clue: 'Swing it strong to kick the soccer ball!', distractors: ['log', 'lip', 'peg'] },
  { id: 'gem', word: 'gem', phonemes: ['g', 'e', 'm'], vowel: 'e', level: 5, emoji: '💎', clue: 'A shiny sparkling comic treasure!', distractors: ['gum', 'jam', 'get'] },

  // Level 6: Mixed CVC Minimal-Pair Challenges
  { id: 'pat', word: 'pat', phonemes: ['p', 'a', 't'], vowel: 'a', level: 6, emoji: '👋', clue: 'Give Supa Pup a gentle ___ on the head!', distractors: ['pet', 'pit', 'pot'] },
  { id: 'pit', word: 'pit', phonemes: ['p', 'i', 't'], vowel: 'i', level: 6, emoji: '🍑', clue: 'The hard seed inside a peach!', distractors: ['pat', 'pet', 'pot'] },
  { id: 'cut', word: 'cut', phonemes: ['c', 'u', 't'], vowel: 'u', level: 6, emoji: '✂️', clue: 'Use scissors to ___ paper!', distractors: ['cat', 'cot', 'cup'] },
  { id: 'tap', word: 'tap', phonemes: ['t', 'a', 'p'], vowel: 'a', level: 6, emoji: '🚰', clue: 'A light touch on the ball — or water ___!', distractors: ['top', 'tip', 'tan'] },
  { id: 'tip', word: 'tip', phonemes: ['t', 'i', 'p'], vowel: 'i', level: 6, emoji: '✏️', clue: 'The sharp pointy end of a pencil!', distractors: ['tap', 'top', 'tin'] },
  { id: 'jug', word: 'jug', phonemes: ['j', 'u', 'g'], vowel: 'u', level: 6, emoji: '🫗', clue: 'Pours cold water for the soccer team!', distractors: ['jog', 'jam', 'jet'] },
  { id: 'fit', word: 'fit', phonemes: ['f', 'i', 't'], vowel: 'i', level: 6, emoji: '💪', clue: 'Running and playing keeps you strong and ___!', distractors: ['fat', 'fin', 'fun'] },
  { id: 'men', word: 'men', phonemes: ['m', 'e', 'n'], vowel: 'e', level: 6, emoji: '👥', clue: 'More than one grown-up man!', distractors: ['man', 'mat', 'mud'] },

  // Level 7: UFLI Digraphs (sh, ch, th, ck) & Soccer Blends
  { id: 'kick', word: 'kick', phonemes: ['k', 'i', 'ck'], vowel: 'digraph', level: 7, emoji: '⚽', clue: 'Boot the soccer ball into the goal!', distractors: ['kid', 'kit', 'sick'] },
  { id: 'duck', word: 'duck', phonemes: ['d', 'u', 'ck'], vowel: 'digraph', level: 7, emoji: '🦆', clue: 'Quack quack in the pond!', distractors: ['dig', 'dog', 'luck'] },
  { id: 'sock', word: 'sock', phonemes: ['s', 'o', 'ck'], vowel: 'digraph', level: 7, emoji: '🧦', clue: 'Goes under your shin guard!', distractors: ['rock', 'lock', 'sick'] },
  { id: 'ship', word: 'ship', phonemes: ['sh', 'i', 'p'], vowel: 'digraph', level: 7, emoji: '🚢', clue: 'Sails across the big blue ocean!', distractors: ['shop', 'chip', 'slip'] },
  { id: 'fish', word: 'fish', phonemes: ['f', 'i', 'sh'], vowel: 'digraph', level: 7, emoji: '🐠', clue: 'Swims in the sea on vacation!', distractors: ['dish', 'wish', 'fin'] },
  { id: 'shop', word: 'shop', phonemes: ['sh', 'o', 'p'], vowel: 'digraph', level: 7, emoji: '🏪', clue: 'Buy a comic book at this store!', distractors: ['ship', 'chop', 'stop'] },
  { id: 'chat', word: 'chat', phonemes: ['ch', 'a', 't'], vowel: 'digraph', level: 7, emoji: '💬', clue: 'Talk with your buddies after practice!', distractors: ['cat', 'hat', 'chop'] },
  { id: 'chop', word: 'chop', phonemes: ['ch', 'o', 'p'], vowel: 'digraph', level: 7, emoji: '🪓', clue: 'Slice veggies for a snack!', distractors: ['shop', 'cop', 'chip'] },
  { id: 'bath', word: 'bath', phonemes: ['b', 'a', 'th'], vowel: 'digraph', level: 7, emoji: '🛁', clue: 'Wash off the soccer mud!', distractors: ['path', 'math', 'bat'] },
  { id: 'path', word: 'path', phonemes: ['p', 'a', 'th'], vowel: 'digraph', level: 7, emoji: '🥾', clue: 'A trail through the park!', distractors: ['bath', 'math', 'pat'] },
  { id: 'pass', word: 'pass', phonemes: ['p', 'a', 'ss'], vowel: 'digraph', level: 7, emoji: '👟', clue: 'Kick the ball right to your teammate!', distractors: ['path', 'pack', 'pan'] },
  { id: 'stop', word: 'stop', phonemes: ['s', 't', 'o', 'p'], vowel: 'digraph', level: 7, emoji: '🛑', clue: 'The goalie makes a super ___!', distractors: ['shop', 'step', 'top'] },
];

export const HEGGERTY_DRILLS: HeggertyDrill[] = [
  // Blending drills (Coach says segmented sounds -> Iliya blends word)
  {
    id: 'h-blend-1',
    type: 'blend',
    level: 1,
    prompt: 'Listen to the 3 sounds! Blend them together:',
    spokenPrompt: 'Blend these sounds together.',
    phonemes: ['d', 'o', 'g'],
    answer: 'dog',
    answerEmoji: '🐶',
    options: [
      { label: 'dog', emoji: '🐶' },
      { label: 'dig', emoji: '⛏️' },
      { label: 'dot', emoji: '⚫' },
    ],
    teachingTip: 'Slide the sounds together smoothly: /d/ — /o/ — /g/ → dog!',
  },
  {
    id: 'h-blend-2',
    type: 'blend',
    level: 1,
    prompt: 'Put these 3 sounds together like a soccer pass!',
    spokenPrompt: 'Put these three sounds together.',
    phonemes: ['p', 'u', 'p'],
    answer: 'pup',
    answerEmoji: '🐕',
    options: [
      { label: 'pup', emoji: '🐕' },
      { label: 'pig', emoji: '🐷' },
      { label: 'pot', emoji: '🍲' },
    ],
    teachingTip: '/p/ — /u/ — /p/ makes pup! Supa Pup!',
  },
  {
    id: 'h-blend-3',
    type: 'blend',
    level: 1,
    prompt: 'Catch all 3 sounds and blend the word!',
    spokenPrompt: 'Catch all three sounds and blend the word.',
    phonemes: ['n', 'e', 't'],
    answer: 'net',
    answerEmoji: '🥅',
    options: [
      { label: 'net', emoji: '🥅' },
      { label: 'nut', emoji: '🌰' },
      { label: 'nap', emoji: '😴' },
    ],
    teachingTip: '/n/ — /e/ — /t/ makes net! Goal!',
  },
  {
    id: 'h-blend-4',
    type: 'blend',
    level: 1,
    prompt: 'Blend the 3 sounds to find the hidden word!',
    spokenPrompt: 'Blend the three sounds to find the hidden word.',
    phonemes: ['s', 'u', 'n'],
    answer: 'sun',
    answerEmoji: '☀️',
    options: [
      { label: 'sun', emoji: '☀️' },
      { label: 'sit', emoji: '🪑' },
      { label: 'six', emoji: '6️⃣' },
    ],
    teachingTip: 'Stretch the middle /u/ sound: /s/ — /uuu/ — /n/ → sun!',
  },
  {
    id: 'h-blend-5',
    type: 'blend',
    level: 2,
    prompt: 'Listen close to the middle vowel!',
    spokenPrompt: 'Listen close to the middle sound and blend.',
    phonemes: ['b', 'i', 'g'],
    answer: 'big',
    answerEmoji: '🐘',
    options: [
      { label: 'bag', emoji: '🎒' },
      { label: 'big', emoji: '🐘' },
      { label: 'bug', emoji: '🐞' },
    ],
    teachingTip: 'Hear the /i/ like igloo in the middle: /b/ — /i/ — /g/ → big!',
  },
  {
    id: 'h-blend-6',
    type: 'blend',
    level: 2,
    prompt: 'Blend these 3 sounds fast!',
    spokenPrompt: 'Blend these three sounds fast.',
    phonemes: ['k', 'i', 'ck'],
    answer: 'kick',
    answerEmoji: '⚽',
    options: [
      { label: 'kick', emoji: '⚽' },
      { label: 'kid', emoji: '🧒' },
      { label: 'cop', emoji: '👮' },
    ],
    teachingTip: '/k/ — /i/ — /k/ → kick! Great soccer ears!',
  },

  // Initial Sound Isolation
  {
    id: 'h-init-1',
    type: 'initial',
    level: 1,
    prompt: 'What is the FIRST sound you hear in "soccer"? ⚽',
    spokenPrompt: 'What is the first sound you hear in soccer?',
    answer: 's',
    answerEmoji: '⚽',
    options: [{ label: 's' }, { label: 'm' }, { label: 't' }],
    teachingTip: 'Stretch the start: sssss-occer! That is /s/!',
  },
  {
    id: 'h-init-2',
    type: 'initial',
    level: 1,
    prompt: 'What is the FIRST sound you hear in "mud"? 🟤',
    spokenPrompt: 'What is the first sound you hear in mud?',
    answer: 'm',
    answerEmoji: '🟤',
    options: [{ label: 'n' }, { label: 'm' }, { label: 'b' }],
    teachingTip: 'Press your lips together: mmmm-ud! That is /m/!',
  },
  {
    id: 'h-init-3',
    type: 'initial',
    level: 1,
    prompt: 'What is the FIRST sound you hear in "fox"? 🦊',
    spokenPrompt: 'What is the first sound you hear in fox?',
    answer: 'f',
    answerEmoji: '🦊',
    options: [{ label: 'f' }, { label: 'v' }, { label: 'p' }],
    teachingTip: 'Feel the air: ffff-ox! That is /f/!',
  },

  // Final Sound Isolation
  {
    id: 'h-final-1',
    type: 'final',
    level: 2,
    prompt: 'What is the LAST sound you hear in "hat"? 🧢',
    spokenPrompt: 'What is the very last sound you hear in hat?',
    answer: 't',
    answerEmoji: '🧢',
    options: [{ label: 't' }, { label: 'p' }, { label: 'g' }],
    teachingTip: 'Punch the ending sound: ha—/t/! It ends with /t/!',
  },
  {
    id: 'h-final-2',
    type: 'final',
    level: 2,
    prompt: 'What is the LAST sound you hear in "dog"? 🐶',
    spokenPrompt: 'What is the very last sound you hear in dog?',
    answer: 'g',
    answerEmoji: '🐶',
    options: [{ label: 'd' }, { label: 'g' }, { label: 'm' }],
    teachingTip: 'Listen at the end: do—/g/! It ends with /g/!',
  },
  {
    id: 'h-final-3',
    type: 'final',
    level: 2,
    prompt: 'What is the LAST sound you hear in "cup"? 🥤',
    spokenPrompt: 'What is the very last sound you hear in cup?',
    answer: 'p',
    answerEmoji: '🥤',
    options: [{ label: 'b' }, { label: 'p' }, { label: 'n' }],
    teachingTip: 'Pop the ending sound: cu—/p/! It ends with /p/!',
  },

  // Phoneme Substitution (Heggerty superstar skill!)
  {
    id: 'h-sub-1',
    type: 'substitute',
    level: 2,
    prompt: 'Start with "cat" 🐱. Change /c/ to /h/. What is the new word?',
    spokenPrompt: 'Start with cat. Change the first sound to h. What is the new word?',
    baseWord: 'cat',
    swapFrom: 'c',
    swapTo: 'h',
    answer: 'hat',
    answerEmoji: '🧢',
    options: [
      { label: 'hat', emoji: '🧢' },
      { label: 'hot', emoji: '🔥' },
      { label: 'bat', emoji: '🦇' },
    ],
    teachingTip: 'Keep "-at", put /h/ in front: /h/ + /at/ = hat!',
  },
  {
    id: 'h-sub-2',
    type: 'substitute',
    level: 2,
    prompt: 'Start with "run" 💨. Change /r/ to /s/. What is the new word?',
    spokenPrompt: 'Start with run. Change the first sound to s. What is the new word?',
    baseWord: 'run',
    swapFrom: 'r',
    swapTo: 's',
    answer: 'sun',
    answerEmoji: '☀️',
    options: [
      { label: 'sun', emoji: '☀️' },
      { label: 'fun', emoji: '🎉' },
      { label: 'sit', emoji: '🪑' },
    ],
    teachingTip: 'Keep "-un", put /s/ in front: /s/ + /un/ = sun!',
  },
  {
    id: 'h-sub-3',
    type: 'substitute',
    level: 3,
    prompt: 'Start with "dog" 🐶. Change /d/ to /l/. What is the new word?',
    spokenPrompt: 'Start with dog. Change the first sound to l. What is the new word?',
    baseWord: 'dog',
    swapFrom: 'd',
    swapTo: 'l',
    answer: 'log',
    answerEmoji: '🪵',
    options: [
      { label: 'log', emoji: '🪵' },
      { label: 'leg', emoji: '🦵' },
      { label: 'jog', emoji: '🏃' },
    ],
    teachingTip: 'Keep "-og", put /l/ in front: /l/ + /og/ = log!',
  },
  {
    id: 'h-sub-4',
    type: 'substitute',
    level: 3,
    prompt: 'Start with "pet" 🐾. Change /p/ to /n/. What is the new word?',
    spokenPrompt: 'Start with pet. Change the first sound to n. What is the new word?',
    baseWord: 'pet',
    swapFrom: 'p',
    swapTo: 'n',
    answer: 'net',
    answerEmoji: '🥅',
    options: [
      { label: 'net', emoji: '🥅' },
      { label: 'jet', emoji: '✈️' },
      { label: 'nut', emoji: '🌰' },
    ],
    teachingTip: 'Keep "-et", put /n/ in front: /n/ + /et/ = net!',
  },
];
