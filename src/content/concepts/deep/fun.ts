import type { Deep } from '../types';

const d = (explain: string, mistake: string, practice: Deep['practice'], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const FUN_DEEP: Record<string, Deep> = {
  'fun-palace': d(
    'The memory palace, or method of loci, was described by ancient Greek and Roman speakers who used it to remember long speeches. You pick a place you know well, plan a route through it, and place a vivid, strange image of each item at stops along the way. Your brain is excellent at remembering places, so it holds the list for you. Memory champions use it for decks of cards.',
    'Making the images bland. "Milk on the counter" fades. "A cow doing a backflip on the counter" sticks.',
    { q: 'Use your bedroom to remember: bread, batteries, socks. What could the three images be?', a: 'For example: a giant loaf of bread sleeping in your bed, batteries buzzing like bees on your desk, socks dancing on the door handle.' },
    ['neuro-hippocampus', 'The hippocampus is built to remember places, which is why this works.'],
    ['Method of loci', 'Mnemonic'], 'moonwalking'),
  'fun-1089': d(
    'Ask a friend for a three-digit number whose first and last digits differ by at least 2. They reverse it and subtract the smaller from the larger. Then they reverse that answer and add. The result is always 1089. It works because subtracting a number\'s reverse always gives a multiple of 99, and every three-digit multiple of 99 plus its reverse makes 1089.',
    'Forgetting to keep a leading zero. If the subtraction gives 99, write it as 099, and 099 + 990 = 1089.',
    { q: 'Try 732. Reverse and subtract, then reverse and add. What do you get?', a: '1089. 732 − 237 = 495, and 495 + 594 = 1089.', check: ['(732-237)+594', 1089] },
    ['fun-alwaysthree', 'Both tricks use algebra that cancels out the number someone picked.'],
    ['1089 (number)', 'Palindromic number'], 'joy-of-x'),
  'fun-keycard': d(
    'In the key card trick, you secretly glimpse the bottom card of the deck. Your friend picks a card, puts it on top, and cuts the deck. The cut moves your key card directly on top of their card. You deal through the deck, and the card right after your key card is theirs. A complete cut never changes the circular order of the cards.',
    'Looking at the bottom card too obviously. Glimpse it while squaring up the deck naturally.',
    { q: 'Why can your friend cut the deck as many times as they want without breaking the trick?', a: 'A complete cut keeps the cards in the same circular order, so the key card stays right before their card.' },
    ['fun-shuffle', 'A shuffle mixes the cards, but a cut doesn\'t, which is why the trick allows cuts.'],
    ['Card magic', 'Card manipulation'], 'mark-wilson-magic'),
  'fun-frenchdrop': d(
    'In the French drop, you pretend to take a coin with one hand while secretly letting it fall into the hand that was holding it. The illusion comes from acting: your eyes follow the "empty" hand as if the coin is there, and the audience follows your eyes. Magicians call guiding attention like this misdirection.',
    'Watching the hand that actually has the coin. Your eyes give the secret away.',
    { q: 'In the French drop, where should you look, and why?', a: 'At the hand that\'s supposed to have the coin, because people look where you look.' },
    ['neuro-attention', 'Misdirection works because attention is limited and easy to steer.'],
    ['French drop', 'Misdirection (magic)'], 'mark-wilson-magic'),
  'fun-denmark': d(
    'The "Denmark" trick asks someone to pick a number from 1 to 10, multiply by 9, add the digits, subtract 5, turn the number into a letter (1 = A, 2 = B…), think of a country starting with that letter, an animal starting with the country\'s second letter, and its color. Most people end up with a grey elephant from Denmark. The math forces the letter D; the rest relies on the most common answers.',
    'Doing it with someone who knows a lot of geography. A few say Dominican Republic and break the reveal.',
    { q: 'Pick 7. Follow the steps: × 9, add the digits, subtract 5. Which letter do you get?', a: 'D. 7 × 9 = 63, 6 + 3 = 9, 9 − 5 = 4, and 4 is D.', check: ['6+3-5', 4] },
    ['math-casting9', 'The digits of any multiple of 9 add to 9, which is what forces the letter.'],
    ['Digital root', 'Mentalism'], 'joy-of-x'),
  'fun-fingers9': d(
    'Hold up ten fingers. To find 9 × n, fold down your nth finger from the left. The fingers to the left of it are the tens, and the fingers to the right are the ones. For 9 × 4, fold the fourth finger: 3 fingers on the left and 6 on the right make 36. It works because 9 × n = 10 × (n − 1) + (10 − n).',
    'Counting from the wrong side. Start from your left thumb (or always the same side).',
    { q: 'Use the finger trick for 9 × 7. What do the fingers show?', a: '6 fingers on the left and 3 on the right: 63.', check: ['9*7', 63] },
    ['math-x9', 'Times-nine by "ten minus one" is the same pattern written as math.'],
    ['Finger-counting', 'Multiplication table'], 'secrets-mental-math'),
  'fun-rubberband': d(
    'Put a rubber band around your first two fingers. As you close your fist, secretly stretch the band so all four fingertips go inside it. When you open your hand, the band jumps to the other two fingers. To make it more impressive, twist a second band around all four fingertips first; it still works because the secret loop happens inside your fist.',
    'Opening your hand too slowly. A quick, relaxed snap sells it.',
    { q: 'What is the actual secret move?', a: 'While closing your fist, you pull the band so all four fingertips are inside it. Opening the hand releases it onto the other two fingers.' },
    ['fun-frenchdrop', 'Both tricks hide the real move inside a natural motion.'],
    ['Close-up magic', 'Sleight of hand'], 'mark-wilson-magic'),
  'fun-alwaysthree': d(
    'Ask someone to pick any number, double it, add 6, halve it, then subtract their original number. The answer is always 3. In algebra, x becomes 2x, then 2x + 6, then x + 3, then 3. The original number cancels out completely. Change "add 6" to "add 10" and the answer becomes 5.',
    'Letting them pick a number that makes the halving hard in their head. Suggest a number under 20.',
    { q: 'If you change "add 6" to "add 14," what will the final answer always be?', a: '7. Adding 14 then halving leaves x + 7, and subtracting x leaves 7.', check: ['((5*2+14)/2)-5', 7] },
    ['fun-1089', 'Both tricks make the chosen number disappear through the math.'],
    ['Algebra', 'Elementary algebra'], 'joy-of-x'),
  'fun-dice': d(
    'On a standard die, opposite faces always add to 7. Stack three dice and look at the top face only. The hidden faces you "see through" are the bottoms of each die and the tops of the two lower dice: that\'s three pairs adding to 21, minus the visible top. So the total of the hidden faces is 21 minus the top number.',
    'Using dice that aren\'t standard. Some novelty dice don\'t follow the opposite-faces-add-to-7 rule.',
    { q: 'The top face of the stack shows 4. What is the total of the five hidden horizontal faces?', a: '17, because 21 − 4 = 17.', check: ['21-4', 17] },
    ['fun-alwaysthree', 'Both tricks use a fixed total that hides behind a random-looking setup.'],
    ['Dice', 'Mentalism'], 'mark-wilson-magic'),
  'fun-names': d(
    'Forgetting names is usually a focus problem: the name never got stored because you were thinking about what to say next. To fix it, really listen, say the name back right away, connect it to a vivid image or someone you know with the same name, and use it once more before leaving. Repetition and meaning are what move it into memory.',
    'Being too embarrassed to ask again. "Sorry, tell me your name once more" is totally normal and shows you care.',
    { q: 'You meet someone named Grant. What image could help you remember it?', a: 'For example: picture him holding a giant trophy for a "grant" award, or link him to someone famous named Grant.' },
    ['neuro-workingmemory', 'Names fall out of working memory fast unless you repeat and connect them.'],
    ['Mnemonic', 'Name'], 'memory-book'),
  'fun-pencil': d(
    'Hold a pencil loosely near one end and wiggle it quickly up and down. It looks like it\'s made of rubber and bending. Your visual system samples motion and blends positions together, and because the ends move at different speeds than the middle, your brain stitches the blur into a curve. It\'s a reminder that seeing is something your brain builds.',
    'Holding it too tightly. A loose grip lets it pivot, which creates the bend.',
    { q: 'Why does the pencil look curved even though it\'s straight?', a: 'Your brain blends its fast-moving positions together, and different parts move at different speeds, so it builds a curved image.' },
    ['neuro-attention', 'Both show that perception is the brain\'s best guess, not a perfect recording.'],
    ['Optical illusion', 'Motion perception'], 'brain-story'),
  'fun-juggle': d(
    'Three-ball juggling is one throw repeated: toss a ball in an arc to about eye height so it lands in the other hand. When it peaks, throw the second ball under it. When that one peaks, throw the third. Start with one ball, then two, then three. Studies have found that learning to juggle causes measurable changes in brain areas that track motion.',
    'Throwing forward and chasing the balls. Stand facing a wall or bed and keep throws in one flat plane.',
    { q: 'When should you throw the second ball?', a: 'When the first ball reaches the top of its arc.' },
    ['neuro-plasticity', 'Juggling studies are classic evidence that adult brains change with practice.'],
    ['Juggling', 'Motor learning'], 'brain-story'),
  'fun-peg': d(
    'The rhyming peg system gives each number a fixed image that rhymes with it: one-bun, two-shoe, three-tree, four-door, five-hive, six-sticks, seven-heaven, eight-gate, nine-vine, ten-hen. To remember a list, link item 1 to a bun, item 2 to a shoe and so on with silly images. Because the pegs never change, you can recall items in any order.',
    'Making links that are too logical. The weirder and more active the image, the better it sticks.',
    { q: 'Using the pegs, how would you remember that item 3 is "call grandma"?', a: 'Picture a tree (three) with a phone ringing in its branches and grandma answering from a branch.' },
    ['fun-palace', 'The peg system and memory palace both hang new items on things you already know.'],
    ['Mnemonic peg system', 'Mnemonic major system'], 'memory-book'),
  'fun-shuffle': d(
    'In a riffle shuffle, you split the deck in two and let the corners fall together so the halves interleave. The bridge finish bends the cards into an arch and lets them cascade back into a neat pile. Mathematicians Dave Bayer and Persi Diaconis showed that about seven riffle shuffles are needed to properly randomize a 52-card deck.',
    'Shuffling just two or three times and calling it random. Patterns are still there.',
    { q: 'About how many riffle shuffles does it take to properly mix a 52-card deck?', a: 'About seven.' },
    ['fun-keycard', 'A good shuffle would break the key card trick, which is why it uses cuts instead.'],
    ['Shuffling', 'Riffle shuffle permutation'], 'mark-wilson-magic'),
};
