export type SightWordDeck = 'dolch-prek' | 'dolch-k' | 'dolch-1st' | 'fry-100' | 'iliya-custom';

export interface HeartPart {
  text: string;
  heart?: boolean; // Tricky irregular part to learn "by heart" (UFLI Heart Word method)
  hint?: string;
}

export interface SightWordItem {
  word: string;
  deck: SightWordDeck;
  parts: HeartPart[];
  sentence: string;
  emoji: string;
  heartNote?: string;
}

// Helper to create regular decodable word parts automatically when no heart part is needed
function regularParts(word: string): HeartPart[] {
  return word.split('').map((ch) => ({ text: ch }));
}

// Official Dolch Pre-K (40 words from sightwords.com 4-up PDF)
export const DOLCH_PREK: SightWordItem[] = [
  { word: 'a', deck: 'dolch-prek', parts: [{ text: 'a', heart: true, hint: 'says "uh"' }], sentence: 'Supa Pup has a soccer ball!', emoji: '⚽', heartNote: 'Here "a" says a quiet "uh" sound.' },
  { word: 'and', deck: 'dolch-prek', parts: regularParts('and'), sentence: 'Iliya and Supa Pup run fast!', emoji: '🏃' },
  { word: 'away', deck: 'dolch-prek', parts: [{ text: 'a', heart: true }, { text: 'w' }, { text: 'ay', heart: true }], sentence: 'Kick the ball far away!', emoji: '🚀', heartNote: '"ay" says long /A/!' },
  { word: 'big', deck: 'dolch-prek', parts: regularParts('big'), sentence: 'That was a big goal!', emoji: '🥅' },
  { word: 'blue', deck: 'dolch-prek', parts: [{ text: 'b' }, { text: 'l' }, { text: 'ue', heart: true }], sentence: 'My jersey is bright blue.', emoji: '💙', heartNote: '"ue" teams up to say /oo/!' },
  { word: 'can', deck: 'dolch-prek', parts: regularParts('can'), sentence: 'I can read this word!', emoji: '💪' },
  { word: 'come', deck: 'dolch-prek', parts: [{ text: 'c' }, { text: 'o', heart: true }, { text: 'm' }, { text: 'e', heart: true }], sentence: 'Come play soccer with us!', emoji: '👋', heartNote: '"o" says /u/ and the "e" is silent!' },
  { word: 'down', deck: 'dolch-prek', parts: [{ text: 'd' }, { text: 'ow', heart: true }, { text: 'n' }], sentence: 'Run down the green field!', emoji: '⬇️', heartNote: '"ow" says /ou/ like ouch!' },
  { word: 'find', deck: 'dolch-prek', parts: [{ text: 'f' }, { text: 'i', heart: true }, { text: 'n' }, { text: 'd' }], sentence: 'Help Supa Pup find the ball!', emoji: '🔎', heartNote: '"i" says its name /I/!' },
  { word: 'for', deck: 'dolch-prek', parts: [{ text: 'f' }, { text: 'or', heart: true }], sentence: 'This trophy is for you!', emoji: '🏆', heartNote: '"or" works together!' },
  { word: 'funny', deck: 'dolch-prek', parts: [{ text: 'f' }, { text: 'u' }, { text: 'nn' }, { text: 'y', heart: true }], sentence: 'Dog Man comics are so funny!', emoji: '😂', heartNote: 'The "y" at the end says /ee/!' },
  { word: 'go', deck: 'dolch-prek', parts: [{ text: 'g' }, { text: 'o', heart: true }], sentence: 'Ready, set, go!', emoji: '🏁', heartNote: 'Open syllable: "o" says its name!' },
  { word: 'help', deck: 'dolch-prek', parts: regularParts('help'), sentence: 'Supa Pup loves to help friends.', emoji: '🤝' },
  { word: 'here', deck: 'dolch-prek', parts: [{ text: 'h' }, { text: 'ere', heart: true }], sentence: 'Pass the ball right here!', emoji: '👇', heartNote: '"ere" says /eer/!' },
  { word: 'I', deck: 'dolch-prek', parts: [{ text: 'I', heart: true }], sentence: 'I like soccer and comics!', emoji: '🙋', heartNote: 'Always a BIG capital I!' },
  { word: 'in', deck: 'dolch-prek', parts: regularParts('in'), sentence: 'The ball went in the net!', emoji: '🥅' },
  { word: 'is', deck: 'dolch-prek', parts: [{ text: 'i' }, { text: 's', heart: true }], sentence: 'Supa Pup is super fast!', emoji: '⚡', heartNote: 'The "s" buzzes like /z/!' },
  { word: 'it', deck: 'dolch-prek', parts: regularParts('it'), sentence: 'Kick it into the goal!', emoji: '⚽' },
  { word: 'jump', deck: 'dolch-prek', parts: regularParts('jump'), sentence: 'Jump up high to celebrate!', emoji: '🦘' },
  { word: 'little', deck: 'dolch-prek', parts: [{ text: 'l' }, { text: 'i' }, { text: 'tt' }, { text: 'le', heart: true }], sentence: 'A little pup can kick far!', emoji: '🐶', heartNote: '"le" at the end says /ul/!' },
  { word: 'look', deck: 'dolch-prek', parts: [{ text: 'l' }, { text: 'oo', heart: true }, { text: 'k' }], sentence: 'Look at that awesome comic!', emoji: '👀', heartNote: '"oo" says the short /oo/ sound!' },
  { word: 'make', deck: 'dolch-prek', parts: [{ text: 'm' }, { text: 'a', heart: true }, { text: 'k' }, { text: 'e', heart: true }], sentence: 'Let us make a funny comic!', emoji: '🎨', heartNote: 'Magic "e" makes "a" say its name!' },
  { word: 'me', deck: 'dolch-prek', parts: [{ text: 'm' }, { text: 'e', heart: true }], sentence: 'Pass the ball to me!', emoji: '🙌', heartNote: '"e" says its long name /E/!' },
  { word: 'my', deck: 'dolch-prek', parts: [{ text: 'm' }, { text: 'y', heart: true }], sentence: 'My team won the game!', emoji: '🥇', heartNote: '"y" pretends to be /I/!' },
  { word: 'not', deck: 'dolch-prek', parts: regularParts('not'), sentence: 'Do not give up — keep trying!', emoji: '💪' },
  { word: 'one', deck: 'dolch-prek', parts: [{ text: 'one', heart: true }], sentence: 'One more goal to win!', emoji: '1️⃣', heartNote: 'Whole word by heart — sounds like "wun"!' },
  { word: 'play', deck: 'dolch-prek', parts: [{ text: 'p' }, { text: 'l' }, { text: 'ay', heart: true }], sentence: 'Let us go play outside!', emoji: '⚽', heartNote: '"ay" says long /A/!' },
  { word: 'red', deck: 'dolch-prek', parts: regularParts('red'), sentence: 'Supa Pup wears a red cape.', emoji: '🔴' },
  { word: 'run', deck: 'dolch-prek', parts: regularParts('run'), sentence: 'Run fast down the wing!', emoji: '💨' },
  { word: 'said', deck: 'dolch-prek', parts: [{ text: 's' }, { text: 'ai', heart: true }, { text: 'd' }], sentence: 'Supa Pup said, "Great job!"', emoji: '💬', heartNote: '"s" and "d" are regular; "ai" is the heart part saying /e/!' },
  { word: 'see', deck: 'dolch-prek', parts: [{ text: 's' }, { text: 'ee', heart: true }], sentence: 'I see the open goal!', emoji: '👁️', heartNote: 'Double "ee" says /E/!' },
  { word: 'the', deck: 'dolch-prek', parts: [{ text: 'th' }, { text: 'e', heart: true }], sentence: 'Kick the ball into the net!', emoji: '⭐', heartNote: '"th" is a team, and "e" says "uh"!' },
  { word: 'three', deck: 'dolch-prek', parts: [{ text: 'th' }, { text: 'r' }, { text: 'ee', heart: true }], sentence: 'Iliya scored three goals!', emoji: '3️⃣', heartNote: '"ee" says /E/!' },
  { word: 'to', deck: 'dolch-prek', parts: [{ text: 't' }, { text: 'o', heart: true }], sentence: 'Time to go on vacation!', emoji: '✈️', heartNote: 'Here "o" says /oo/!' },
  { word: 'two', deck: 'dolch-prek', parts: [{ text: 't' }, { text: 'wo', heart: true }], sentence: 'Two pups race for the ball!', emoji: '2️⃣', heartNote: 'The "w" is silent and "o" says /oo/!' },
  { word: 'up', deck: 'dolch-prek', parts: regularParts('up'), sentence: 'Kick the ball way up high!', emoji: '⬆️' },
  { word: 'we', deck: 'dolch-prek', parts: [{ text: 'w' }, { text: 'e', heart: true }], sentence: 'We are a great reading team!', emoji: '🤝', heartNote: '"e" says its name /E/!' },
  { word: 'where', deck: 'dolch-prek', parts: [{ text: 'wh' }, { text: 'ere', heart: true }], sentence: 'Where did the soccer ball go?', emoji: '❓', heartNote: '"ere" says /air/!' },
  { word: 'yellow', deck: 'dolch-prek', parts: [{ text: 'y' }, { text: 'e' }, { text: 'll' }, { text: 'ow', heart: true }], sentence: 'A bright yellow star for you!', emoji: '🌟', heartNote: '"ow" at the end says /O/!' },
  { word: 'you', deck: 'dolch-prek', parts: [{ text: 'y' }, { text: 'ou', heart: true }], sentence: 'You are a reading striker!', emoji: '🌟', heartNote: '"ou" says /oo/!' },
];

// Official Dolch Kindergarten (52 words from sightwords.com 4-up PDF)
export const DOLCH_K: SightWordItem[] = [
  { word: 'all', deck: 'dolch-k', parts: [{ text: 'a', heart: true }, { text: 'll' }], sentence: 'We cheered with all our friends!', emoji: '🎉', heartNote: '"a" says /aw/ before ll!' },
  { word: 'am', deck: 'dolch-k', parts: regularParts('am'), sentence: 'I am a super reader!', emoji: '🦸' },
  { word: 'are', deck: 'dolch-k', parts: [{ text: 'ar', heart: true }, { text: 'e', heart: true }], sentence: 'You are awesome at soccer!', emoji: '⚽', heartNote: 'Sounds just like the letter R!' },
  { word: 'at', deck: 'dolch-k', parts: regularParts('at'), sentence: 'Look at that flying soccer ball!', emoji: '👀' },
  { word: 'ate', deck: 'dolch-k', parts: [{ text: 'a', heart: true }, { text: 't' }, { text: 'e', heart: true }], sentence: 'Supa Pup ate a yummy snack.', emoji: '🍎', heartNote: 'Magic "e" makes "a" say /A/!' },
  { word: 'be', deck: 'dolch-k', parts: [{ text: 'b' }, { text: 'e', heart: true }], sentence: 'I want to be a goalie today!', emoji: '🧤', heartNote: '"e" says /E/!' },
  { word: 'black', deck: 'dolch-k', parts: [{ text: 'b' }, { text: 'l' }, { text: 'a' }, { text: 'ck' }], sentence: 'Soccer balls have black spots.', emoji: '⚫' },
  { word: 'brown', deck: 'dolch-k', parts: [{ text: 'b' }, { text: 'r' }, { text: 'ow', heart: true }, { text: 'n' }], sentence: 'The puppy has floppy brown ears.', emoji: '🐶', heartNote: '"ow" says /ou/!' },
  { word: 'but', deck: 'dolch-k', parts: regularParts('but'), sentence: 'It was tricky, but I did it!', emoji: '💪' },
  { word: 'came', deck: 'dolch-k', parts: [{ text: 'c' }, { text: 'a', heart: true }, { text: 'm' }, { text: 'e', heart: true }], sentence: 'Supa Pup came to save the day!', emoji: '🦸', heartNote: 'Magic "e" makes "a" say /A/!' },
  { word: 'did', deck: 'dolch-k', parts: regularParts('did'), sentence: 'You did a great job!', emoji: '🌟' },
  { word: 'do', deck: 'dolch-k', parts: [{ text: 'd' }, { text: 'o', heart: true }], sentence: 'What fun trick can you do?', emoji: '🤸', heartNote: '"o" says /oo/!' },
  { word: 'eat', deck: 'dolch-k', parts: [{ text: 'ea', heart: true }, { text: 't' }], sentence: 'Let us eat ice cream on vacation!', emoji: '🍦', heartNote: '"ea" says /E/!' },
  { word: 'four', deck: 'dolch-k', parts: [{ text: 'f' }, { text: 'our', heart: true }], sentence: 'Four passes and then a shot!', emoji: '4️⃣', heartNote: '"our" says /or/!' },
  { word: 'get', deck: 'dolch-k', parts: regularParts('get'), sentence: 'Go get that soccer ball!', emoji: '⚽' },
  { word: 'good', deck: 'dolch-k', parts: [{ text: 'g' }, { text: 'oo', heart: true }, { text: 'd' }], sentence: 'Good kick, Iliya!', emoji: '👍', heartNote: '"oo" makes the short /oo/ sound!' },
  { word: 'have', deck: 'dolch-k', parts: [{ text: 'h' }, { text: 'a' }, { text: 'v' }, { text: 'e', heart: true }], sentence: 'I have a new comic book!', emoji: '📚', heartNote: 'Silent "e" at the end — "a" stays short!' },
  { word: 'he', deck: 'dolch-k', parts: [{ text: 'h' }, { text: 'e', heart: true }], sentence: 'He kicked a rocket goal!', emoji: '🚀', heartNote: '"e" says /E/!' },
  { word: 'into', deck: 'dolch-k', parts: [{ text: 'i' }, { text: 'n' }, { text: 't' }, { text: 'o', heart: true }], sentence: 'Shoot the ball into the net!', emoji: '🥅' },
  { word: 'like', deck: 'dolch-k', parts: [{ text: 'l' }, { text: 'i', heart: true }, { text: 'k' }, { text: 'e', heart: true }], sentence: 'I like Dog Man and soccer!', emoji: '❤️', heartNote: 'Magic "e" makes "i" say /I/!' },
  { word: 'must', deck: 'dolch-k', parts: regularParts('must'), sentence: 'We must stretch out every sound!', emoji: '🗣️' },
  { word: 'new', deck: 'dolch-k', parts: [{ text: 'n' }, { text: 'ew', heart: true }], sentence: 'I unlocked a new sticker!', emoji: '✨', heartNote: '"ew" says /oo/!' },
  { word: 'no', deck: 'dolch-k', parts: [{ text: 'n' }, { text: 'o', heart: true }], sentence: 'No floaters — sit on the baseline!', emoji: '✏️', heartNote: '"o" says /O/!' },
  { word: 'now', deck: 'dolch-k', parts: [{ text: 'n' }, { text: 'ow', heart: true }], sentence: 'It is time to read now!', emoji: '⏰', heartNote: '"ow" says /ou/!' },
  { word: 'on', deck: 'dolch-k', parts: regularParts('on'), sentence: 'Put your cleats on!', emoji: '👟' },
  { word: 'our', deck: 'dolch-k', parts: [{ text: 'our', heart: true }], sentence: 'Our team works together!', emoji: '🤝', heartNote: 'Learn "our" by heart!' },
  { word: 'out', deck: 'dolch-k', parts: [{ text: 'ou', heart: true }, { text: 't' }], sentence: 'Sound out every tricky word!', emoji: '🔊', heartNote: '"ou" says /ou/!' },
  { word: 'please', deck: 'dolch-k', parts: [{ text: 'p' }, { text: 'l' }, { text: 'ea', heart: true }, { text: 's', heart: true }, { text: 'e', heart: true }], sentence: 'Pass me the ball, please!', emoji: '🙏', heartNote: '"ea" says /E/, "se" says /z/!' },
  { word: 'pretty', deck: 'dolch-k', parts: [{ text: 'p' }, { text: 'r' }, { text: 'e', heart: true }, { text: 'tt' }, { text: 'y', heart: true }], sentence: 'That is a pretty cool comic!', emoji: '🌈', heartNote: '"e" says /i/ here!' },
  { word: 'ran', deck: 'dolch-k', parts: regularParts('ran'), sentence: 'Supa Pup ran across the pitch!', emoji: '🏃' },
  { word: 'ride', deck: 'dolch-k', parts: [{ text: 'r' }, { text: 'i', heart: true }, { text: 'd' }, { text: 'e', heart: true }], sentence: 'Let us ride the plane on vacation!', emoji: '✈️', heartNote: 'Magic "e" makes "i" say /I/!' },
  { word: 'saw', deck: 'dolch-k', parts: [{ text: 's' }, { text: 'aw', heart: true }], sentence: 'I saw a funny puppy!', emoji: '👀', heartNote: '"aw" says /aw/!' },
  { word: 'say', deck: 'dolch-k', parts: [{ text: 's' }, { text: 'ay', heart: true }], sentence: 'Say your self-talk out loud!', emoji: '🗣️', heartNote: '"ay" says /A/!' },
  { word: 'she', deck: 'dolch-k', parts: [{ text: 'sh' }, { text: 'e', heart: true }], sentence: 'She made an amazing save!', emoji: '🧤', heartNote: '"e" says /E/!' },
  { word: 'so', deck: 'dolch-k', parts: [{ text: 's' }, { text: 'o', heart: true }], sentence: 'Reading comics is so much fun!', emoji: '😄', heartNote: '"o" says /O/!' },
  { word: 'soon', deck: 'dolch-k', parts: [{ text: 's' }, { text: 'oo', heart: true }, { text: 'n' }], sentence: 'Our big game starts soon!', emoji: '⏱️', heartNote: '"oo" says /oo/!' },
  { word: 'that', deck: 'dolch-k', parts: [{ text: 'th' }, { text: 'a' }, { text: 't' }], sentence: 'Look at that giant trophy!', emoji: '🏆' },
  { word: 'there', deck: 'dolch-k', parts: [{ text: 'th' }, { text: 'ere', heart: true }], sentence: 'Kick it right over there!', emoji: '👉', heartNote: '"ere" says /air/!' },
  { word: 'they', deck: 'dolch-k', parts: [{ text: 'th' }, { text: 'ey', heart: true }], sentence: 'They scored a winning goal!', emoji: '🙌', heartNote: '"ey" says /A/!' },
  { word: 'this', deck: 'dolch-k', parts: [{ text: 'th' }, { text: 'i' }, { text: 's' }], sentence: 'I love this superhero comic!', emoji: '🦸' },
  { word: 'too', deck: 'dolch-k', parts: [{ text: 't' }, { text: 'oo', heart: true }], sentence: 'Can Supa Pup play too?', emoji: '🐕', heartNote: 'Double "oo" means "also"!' },
  { word: 'under', deck: 'dolch-k', parts: [{ text: 'u' }, { text: 'n' }, { text: 'd' }, { text: 'er', heart: true }], sentence: 'Digger letters go under the line!', emoji: '⬇️', heartNote: '"er" says /er/!' },
  { word: 'want', deck: 'dolch-k', parts: [{ text: 'w' }, { text: 'a', heart: true }, { text: 'n' }, { text: 't' }], sentence: 'I want to read one more page!', emoji: '📖', heartNote: '"a" says /o/ after w!' },
  { word: 'was', deck: 'dolch-k', parts: [{ text: 'w' }, { text: 'a', heart: true }, { text: 's', heart: true }], sentence: 'That match was super exciting!', emoji: '⚡', heartNote: '"a" says /u/ and "s" says /z/!' },
  { word: 'well', deck: 'dolch-k', parts: [{ text: 'w' }, { text: 'e' }, { text: 'll' }], sentence: 'You printed that letter so well!', emoji: '✍️' },
  { word: 'went', deck: 'dolch-k', parts: regularParts('went'), sentence: 'We went on a sunny trip!', emoji: '🌴' },
  { word: 'what', deck: 'dolch-k', parts: [{ text: 'wh' }, { text: 'a', heart: true }, { text: 't' }], sentence: 'What happens next in the comic?', emoji: '🤔', heartNote: '"a" says /u/!' },
  { word: 'white', deck: 'dolch-k', parts: [{ text: 'wh' }, { text: 'i', heart: true }, { text: 't' }, { text: 'e', heart: true }], sentence: 'A black and white soccer ball!', emoji: '⚽', heartNote: 'Magic "e" makes "i" say /I/!' },
  { word: 'who', deck: 'dolch-k', parts: [{ text: 'wh', heart: true }, { text: 'o', heart: true }], sentence: 'Who will kick the penalty shot?', emoji: '🕵️', heartNote: 'Sounds like "hoo"!' },
  { word: 'will', deck: 'dolch-k', parts: [{ text: 'w' }, { text: 'i' }, { text: 'll' }], sentence: 'I will practice every day!', emoji: '📅' },
  { word: 'with', deck: 'dolch-k', parts: [{ text: 'w' }, { text: 'i' }, { text: 'th' }], sentence: 'Read a story with Mom or Dad!', emoji: '📖' },
  { word: 'yes', deck: 'dolch-k', parts: regularParts('yes'), sentence: 'Yes! You scored a goal!', emoji: '🎉' },
];

// Official Dolch 1st Grade (41 words from sightwords.com 4-up PDF)
export const DOLCH_1ST: SightWordItem[] = [
  { word: 'after', deck: 'dolch-1st', parts: [{ text: 'a' }, { text: 'f' }, { text: 't' }, { text: 'er', heart: true }], sentence: 'Let us swim after reading!', emoji: '🏊' },
  { word: 'again', deck: 'dolch-1st', parts: [{ text: 'a', heart: true }, { text: 'g' }, { text: 'ai', heart: true }, { text: 'n' }], sentence: 'Let us kick the ball again!', emoji: '🔁', heartNote: '"ai" says /e/ here!' },
  { word: 'an', deck: 'dolch-1st', parts: regularParts('an'), sentence: 'I drew an awesome robot!', emoji: '🤖' },
  { word: 'any', deck: 'dolch-1st', parts: [{ text: 'a', heart: true }, { text: 'n' }, { text: 'y', heart: true }], sentence: 'Pick any sticker you love!', emoji: '⭐', heartNote: '"a" says /e/!' },
  { word: 'as', deck: 'dolch-1st', parts: [{ text: 'a' }, { text: 's', heart: true }], sentence: 'Run as fast as Supa Pup!', emoji: '💨', heartNote: '"s" says /z/!' },
  { word: 'ask', deck: 'dolch-1st', parts: regularParts('ask'), sentence: 'Good readers ask questions!', emoji: '❓' },
  { word: 'by', deck: 'dolch-1st', parts: [{ text: 'b' }, { text: 'y', heart: true }], sentence: 'Stand by the soccer goal!', emoji: '🥅', heartNote: '"y" says /I/!' },
  { word: 'could', deck: 'dolch-1st', parts: [{ text: 'c' }, { text: 'oul', heart: true }, { text: 'd' }], sentence: 'You could write your own comic!', emoji: '✏️', heartNote: 'The "l" is silent — "oul" says /oo/!' },
  { word: 'every', deck: 'dolch-1st', parts: [{ text: 'e' }, { text: 'v' }, { text: 'er', heart: true }, { text: 'y', heart: true }], sentence: 'We practice every day!', emoji: '🗓️' },
  { word: 'fly', deck: 'dolch-1st', parts: [{ text: 'f' }, { text: 'l' }, { text: 'y', heart: true }], sentence: 'Watch the super hero pup fly!', emoji: '🦸', heartNote: '"y" says /I/!' },
  { word: 'from', deck: 'dolch-1st', parts: [{ text: 'f' }, { text: 'r' }, { text: 'o', heart: true }, { text: 'm' }], sentence: 'A postcard from our vacation!', emoji: '🏝️', heartNote: '"o" says /u/!' },
  { word: 'give', deck: 'dolch-1st', parts: [{ text: 'g' }, { text: 'i' }, { text: 'v' }, { text: 'e', heart: true }], sentence: 'Give your coach a high five!', emoji: '🖐️', heartNote: 'Silent "e" — "i" stays short!' },
  { word: 'going', deck: 'dolch-1st', parts: [{ text: 'g' }, { text: 'o', heart: true }, { text: 'i' }, { text: 'ng' }], sentence: 'We are going on a fun trip!', emoji: '🧳' },
  { word: 'had', deck: 'dolch-1st', parts: regularParts('had'), sentence: 'We had so much fun today!', emoji: '😄' },
  { word: 'has', deck: 'dolch-1st', parts: [{ text: 'h' }, { text: 'a' }, { text: 's', heart: true }], sentence: 'Supa Pup has a golden trophy!', emoji: '🏆', heartNote: '"s" says /z/!' },
  { word: 'her', deck: 'dolch-1st', parts: [{ text: 'h' }, { text: 'er', heart: true }], sentence: 'Pass the ball to her!', emoji: '⚽' },
  { word: 'him', deck: 'dolch-1st', parts: regularParts('him'), sentence: 'Cheer loud for him!', emoji: '📣' },
  { word: 'his', deck: 'dolch-1st', parts: [{ text: 'h' }, { text: 'i' }, { text: 's', heart: true }], sentence: 'He put on his soccer cleats.', emoji: '👟', heartNote: '"s" says /z/!' },
  { word: 'how', deck: 'dolch-1st', parts: [{ text: 'h' }, { text: 'ow', heart: true }], sentence: 'Look how neat my printing is!', emoji: '✍️', heartNote: '"ow" says /ou/!' },
  { word: 'just', deck: 'dolch-1st', parts: regularParts('just'), sentence: 'He just scored in the top corner!', emoji: '🎯' },
  { word: 'know', deck: 'dolch-1st', parts: [{ text: 'kn', heart: true }, { text: 'ow', heart: true }], sentence: 'I know all my letter sounds!', emoji: '🧠', heartNote: 'Silent "k" and "ow" says /O/!' },
  { word: 'let', deck: 'dolch-1st', parts: regularParts('let'), sentence: 'Let the games begin!', emoji: '📣' },
  { word: 'live', deck: 'dolch-1st', parts: [{ text: 'l' }, { text: 'i' }, { text: 'v' }, { text: 'e', heart: true }], sentence: 'Where do comic heroes live?', emoji: '🏠' },
  { word: 'may', deck: 'dolch-1st', parts: [{ text: 'm' }, { text: 'ay', heart: true }], sentence: 'May I read the next page?', emoji: '📖' },
  { word: 'of', deck: 'dolch-1st', parts: [{ text: 'o', heart: true }, { text: 'f', heart: true }], sentence: 'A pack of cool stickers!', emoji: '🌟', heartNote: 'Sounds like "uv"!' },
  { word: 'old', deck: 'dolch-1st', parts: [{ text: 'o', heart: true }, { text: 'l' }, { text: 'd' }], sentence: 'I am six years old!', emoji: '🎂', heartNote: '"o" says its long name /O/!' },
  { word: 'once', deck: 'dolch-1st', parts: [{ text: 'once', heart: true }], sentence: 'Once upon a soccer game...', emoji: '📚', heartNote: 'Sounds like "wuns"!' },
  { word: 'open', deck: 'dolch-1st', parts: [{ text: 'o', heart: true }, { text: 'p' }, { text: 'e' }, { text: 'n' }], sentence: 'Open up your sticker locker!', emoji: '🎁' },
  { word: 'over', deck: 'dolch-1st', parts: [{ text: 'o', heart: true }, { text: 'v' }, { text: 'er', heart: true }], sentence: 'The ball flew over the goalie!', emoji: '🚀' },
  { word: 'put', deck: 'dolch-1st', parts: [{ text: 'p' }, { text: 'u', heart: true }, { text: 't' }], sentence: 'Put a finger space between words!', emoji: '👆', heartNote: '"u" says short /oo/!' },
  { word: 'round', deck: 'dolch-1st', parts: [{ text: 'r' }, { text: 'ou', heart: true }, { text: 'n' }, { text: 'd' }], sentence: 'The soccer ball is round!', emoji: '⚽' },
  { word: 'some', deck: 'dolch-1st', parts: [{ text: 's' }, { text: 'o', heart: true }, { text: 'm' }, { text: 'e', heart: true }], sentence: 'Let us read some funny pages!', emoji: '😄', heartNote: '"o" says /u/ and silent "e"!' },
  { word: 'stop', deck: 'dolch-1st', parts: regularParts('stop'), sentence: 'Put a period to stop your sentence!', emoji: '🛑' },
  { word: 'take', deck: 'dolch-1st', parts: [{ text: 't' }, { text: 'a', heart: true }, { text: 'k' }, { text: 'e', heart: true }], sentence: 'Take a deep breath and try again!', emoji: '🌬️' },
  { word: 'thank', deck: 'dolch-1st', parts: [{ text: 'th' }, { text: 'a' }, { text: 'nk' }], sentence: 'Thank you for passing the ball!', emoji: '🙏' },
  { word: 'them', deck: 'dolch-1st', parts: [{ text: 'th' }, { text: 'e' }, { text: 'm' }], sentence: 'Read all of them out loud!', emoji: '🗣️' },
  { word: 'then', deck: 'dolch-1st', parts: [{ text: 'th' }, { text: 'e' }, { text: 'n' }], sentence: 'First we read, then we play!', emoji: '➡️' },
  { word: 'think', deck: 'dolch-1st', parts: [{ text: 'th' }, { text: 'i' }, { text: 'nk' }], sentence: 'I think Supa Pup will win!', emoji: '💡' },
  { word: 'walk', deck: 'dolch-1st', parts: [{ text: 'w' }, { text: 'al', heart: true }, { text: 'k' }], sentence: 'Take a sunny walk on vacation!', emoji: '🚶', heartNote: 'The "l" is silent!' },
  { word: 'were', deck: 'dolch-1st', parts: [{ text: 'w' }, { text: 'ere', heart: true }], sentence: 'We were laughing so hard!', emoji: '😂', heartNote: '"ere" says /er/!' },
  { word: 'when', deck: 'dolch-1st', parts: [{ text: 'wh' }, { text: 'e' }, { text: 'n' }], sentence: 'When does soccer practice start?', emoji: '⌚' },
];

// Additional High-Frequency Fry 1st 100 words (not already in Dolch Pre-K/K/1st)
export const FRY_100_EXTRA: SightWordItem[] = [
  { word: 'about', deck: 'fry-100', parts: [{ text: 'a', heart: true }, { text: 'b' }, { text: 'ou', heart: true }, { text: 't' }], sentence: 'Tell me about your story!', emoji: '📖' },
  { word: 'been', deck: 'fry-100', parts: [{ text: 'b' }, { text: 'ee', heart: true }, { text: 'n' }], sentence: 'You have been working so hard!', emoji: '🌟', heartNote: '"ee" says /i/ here!' },
  { word: 'called', deck: 'fry-100', parts: [{ text: 'c' }, { text: 'a', heart: true }, { text: 'll' }, { text: 'ed', heart: true }], sentence: 'The coach called a timeout!', emoji: '📣' },
  { word: 'day', deck: 'fry-100', parts: [{ text: 'd' }, { text: 'ay', heart: true }], sentence: 'What a sunny vacation day!', emoji: '☀️' },
  { word: 'each', deck: 'fry-100', parts: [{ text: 'ea', heart: true }, { text: 'ch' }], sentence: 'Stretch out each letter sound!', emoji: '🔤' },
  { word: 'first', deck: 'fry-100', parts: [{ text: 'f' }, { text: 'ir', heart: true }, { text: 's' }, { text: 't' }], sentence: 'We finished in first place!', emoji: '🥇' },
  { word: 'if', deck: 'fry-100', parts: regularParts('if'), sentence: 'If you try, you will get better!', emoji: '💪' },
  { word: 'long', deck: 'fry-100', parts: [{ text: 'l' }, { text: 'o' }, { text: 'ng' }], sentence: 'That was a super long kick!', emoji: '⚽' },
  { word: 'made', deck: 'fry-100', parts: [{ text: 'm' }, { text: 'a', heart: true }, { text: 'd' }, { text: 'e', heart: true }], sentence: 'Iliya made a funny comic!', emoji: '🎨' },
  { word: 'many', deck: 'fry-100', parts: [{ text: 'm' }, { text: 'a', heart: true }, { text: 'n' }, { text: 'y', heart: true }], sentence: 'How many goals did we score?', emoji: '🔢', heartNote: '"a" says /e/!' },
  { word: 'more', deck: 'fry-100', parts: [{ text: 'm' }, { text: 'ore', heart: true }], sentence: 'Let us read one more story!', emoji: '📚' },
  { word: 'number', deck: 'fry-100', parts: [{ text: 'n' }, { text: 'u' }, { text: 'm' }, { text: 'b' }, { text: 'er', heart: true }], sentence: 'What number is on your jersey?', emoji: '🔟' },
  { word: 'or', deck: 'fry-100', parts: [{ text: 'or', heart: true }], sentence: 'Do you want reading or printing first?', emoji: '🤷' },
  { word: 'other', deck: 'fry-100', parts: [{ text: 'o', heart: true }, { text: 'th' }, { text: 'er', heart: true }], sentence: 'Pass to the other side!', emoji: '↔️' },
  { word: 'part', deck: 'fry-100', parts: [{ text: 'p' }, { text: 'ar', heart: true }, { text: 't' }], sentence: 'Find the tricky heart part!', emoji: '❤️' },
  { word: 'people', deck: 'fry-100', parts: [{ text: 'p' }, { text: 'eo', heart: true }, { text: 'p' }, { text: 'le', heart: true }], sentence: 'Lots of people cheered!', emoji: '🏟️', heartNote: '"eo" says /E/!' },
  { word: 'than', deck: 'fry-100', parts: [{ text: 'th' }, { text: 'a' }, { text: 'n' }], sentence: 'Supa Pup is faster than a jet!', emoji: '✈️' },
  { word: 'their', deck: 'fry-100', parts: [{ text: 'th' }, { text: 'eir', heart: true }], sentence: 'They put on their jerseys!', emoji: '👕', heartNote: '"eir" says /air/!' },
  { word: 'these', deck: 'fry-100', parts: [{ text: 'th' }, { text: 'e', heart: true }, { text: 's', heart: true }, { text: 'e', heart: true }], sentence: 'Look at these cool stickers!', emoji: '✨' },
  { word: 'time', deck: 'fry-100', parts: [{ text: 't' }, { text: 'i', heart: true }, { text: 'm' }, { text: 'e', heart: true }], sentence: 'It is game time!', emoji: '⏱️' },
  { word: 'use', deck: 'fry-100', parts: [{ text: 'u', heart: true }, { text: 's', heart: true }, { text: 'e', heart: true }], sentence: 'Use finger spaces when you write!', emoji: '👆' },
  { word: 'water', deck: 'fry-100', parts: [{ text: 'w' }, { text: 'a', heart: true }, { text: 't' }, { text: 'er', heart: true }], sentence: 'Drink water after soccer!', emoji: '💧' },
  { word: 'way', deck: 'fry-100', parts: [{ text: 'w' }, { text: 'ay', heart: true }], sentence: 'Way to go, Iliya!', emoji: '🎉' },
  { word: 'which', deck: 'fry-100', parts: [{ text: 'wh' }, { text: 'i' }, { text: 'ch' }], sentence: 'Which comic do you like best?', emoji: '🤔' },
  { word: 'words', deck: 'fry-100', parts: [{ text: 'w' }, { text: 'or', heart: true }, { text: 'd' }, { text: 's' }], sentence: 'You can read so many words!', emoji: '🔤' },
  { word: 'would', deck: 'fry-100', parts: [{ text: 'w' }, { text: 'oul', heart: true }, { text: 'd' }], sentence: 'Would you like to kick next?', emoji: '⚽', heartNote: 'Silent "l" just like "could"!' },
  { word: 'write', deck: 'fry-100', parts: [{ text: 'wr', heart: true }, { text: 'i', heart: true }, { text: 't' }, { text: 'e', heart: true }], sentence: 'Write your own superhero story!', emoji: '✍️', heartNote: 'Silent "w" and magic "e"!' },
  { word: 'your', deck: 'fry-100', parts: [{ text: 'y' }, { text: 'our', heart: true }], sentence: 'Circle your very best letter!', emoji: '⭕' },
];

export const ALL_SIGHT_WORDS: SightWordItem[] = [
  ...DOLCH_PREK,
  ...DOLCH_K,
  ...DOLCH_1ST,
  ...FRY_100_EXTRA,
];

export const SIGHT_WORD_DECKS: Array<{ id: SightWordDeck; label: string; subtitle: string; badge: string }> = [
  { id: 'dolch-prek', label: 'Dolch Pre-K', subtitle: '40 Starter Words (a, the, said, you...)', badge: '🌱' },
  { id: 'dolch-k', label: 'Dolch Kindergarten', subtitle: '52 Core Words (like, they, was, what...)', badge: '⚽' },
  { id: 'dolch-1st', label: 'Dolch 1st Grade', subtitle: '41 Grade 1 Words (could, from, when...)', badge: '🏆' },
  { id: 'fry-100', label: 'Fry 1st 100 Bonus', subtitle: '28 Extra High-Frequency Words', badge: '🚀' },
  { id: 'iliya-custom', label: "Iliya's Custom Words", subtitle: 'Words added by Mom/Dad or Ms. Smith', badge: '⭐' },
];

export function buildCustomSightWord(word: string): SightWordItem {
  const clean = word.trim();
  return {
    word: clean,
    deck: 'iliya-custom',
    parts: regularParts(clean),
    sentence: `Iliya can read and write "${clean}"!`,
    emoji: '⭐',
  };
}
