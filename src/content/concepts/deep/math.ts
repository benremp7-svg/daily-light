import type { Deep } from '../types';

// Every practice answer here has a `check` that the tests evaluate, so the math is proven, not just typed.
const d = (explain: string, mistake: string, practice: Deep['practice'], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const MATH_DEEP: Record<string, Deep> = {
  'math-x11': d(
    'Multiplying by 11 is the same as multiplying by 10 and then adding the number once more. When you write that out, the two digits of your number end up stacked on top of each other with a one-place shift, so the middle of the answer is just the two digits added together. The first and last digits stay put. If the middle sum is 10 or more, the 1 carries into the first digit, exactly like normal addition.',
    'Forgetting the carry. 85 × 11 is not 8-13-5. The 1 from 13 carries left, so it is 935.',
    { q: 'What is 72 × 11?', a: '792. Keep the 7 and the 2, and put 7 + 2 = 9 in the middle.', check: ['72*11', 792] },
    ['math-x101', 'Both tricks work for the same reason: the multiplier is a 1, some zeros and another 1, so your number shows up twice, shifted.'],
    ['Mental calculation', 'Multiplication algorithm'], 'secrets-mental-math'),
  'math-sq5': d(
    'Any number ending in 5 can be written as "some tens plus 5." When you square it, the algebra always comes out to the tens part times the next number up, followed by 25. So 35² is 3 × 4 = 12, then 25, giving 1225. The last two digits are always 25, which is a nice built-in check.',
    'Multiplying the front digit by itself instead of by the next number up. 65² is 6 × 7 = 42 → 4225, not 6 × 6 = 36 → 3625.',
    { q: 'What is 65²?', a: '4225. 6 × 7 = 42, then put 25 on the end.', check: ['65*65', 4225] },
    ['math-near50', 'Squaring numbers near 50 uses the same idea: write the number as a friendly base plus a small step, and the square falls into two easy pieces.'],
    ['Square number', 'Mental calculation'], 'secrets-mental-math'),
  'math-pct10': d(
    'Percent means "out of 100," so 10% is one tenth and 1% is one hundredth. Moving the decimal point one place left divides by 10, which gives you 10% instantly. Half of that is 5%, and double it is 20%. Almost every everyday percent, from sales to tips to test scores, can be built by adding these small blocks together.',
    'Moving the decimal the wrong way. 10% of 260 is 26, not 2600. A percent of a number (under 100%) is always smaller than the number.',
    { q: 'What is 15% of 260?', a: '39. 10% is 26, 5% is half of that (13), and 26 + 13 = 39.', check: ['260*0.15', 39] },
    ['math-pctswap', 'When 10% and 5% do not fit, flipping the percent and the number often lands on an easy one.'],
    ['Percentage', 'Mental calculation'], 'innumeracy'),
  'math-tip': d(
    'Tipping is just a percent problem with money. Find 10% by moving the decimal, then build the tip you want: 20% is double 10%, 15% is 10% plus half of it, 18% is 20% minus a little. Rounding the bill to a nearby friendly number first makes it even faster, and rounding up keeps you from under-tipping.',
    'Tipping 10% when you meant 20%, because you stopped after moving the decimal. Always finish the build.',
    { q: 'What is a 20% tip on $43.50?', a: '$8.70. 10% is $4.35, and doubled that is $8.70.', check: ['43.50*0.2', 8.7] },
    ['math-pct10', 'Every tip starts with the 10% and 5% blocks.'],
    ['Gratuity', 'Percentage'], 'secrets-mental-math'),
  'math-split': d(
    'Dividing a big number in your head is hard, but dividing a few friendly pieces is easy. Break the total into parts that each divide evenly by the number of people, divide each part, then add the results. This works because division spreads across addition, which math calls the distributive property.',
    'Picking pieces that do not divide evenly. For $126 split 3 ways, 100 + 26 is awkward. 120 + 6 is easy.',
    { q: 'Split $126 between 3 people.', a: '$42 each. 120 ÷ 3 = 40, 6 ÷ 3 = 2, and 40 + 2 = 42.', check: ['126/3', 42] },
    ['math-addleft', 'Splitting into pieces and adding the pieces back is the same habit as adding big parts first.'],
    ['Distributive property', 'Division (mathematics)'], 'secrets-mental-math'),
  'math-doublehalf': d(
    'If you double one number and halve the other, the product does not change, because ×2 and ÷2 cancel out. That lets you reshape a hard problem into an easy one. It is strongest when one number ends in 5: doubling it makes a number ending in 0, which is simple to multiply by. Ancient Egyptian scribes multiplied with a doubling-and-halving method like this.',
    'Doubling both numbers (or halving both). That changes the answer by a factor of 4. One goes up, one goes down.',
    { q: 'What is 16 × 35?', a: '560. Halve 16 to 8 and double 35 to 70: 8 × 70 = 560.', check: ['16*35', 560] },
    ['math-x25', 'Multiplying by 25 is doubling and halving taken to the end: × 100, then ÷ 4.'],
    ['Ancient Egyptian multiplication', 'Mental calculation'], 'secrets-mental-math'),
  'math-x5': d(
    'Five is half of ten. So instead of multiplying by 5, multiply by 10 (add a zero) and cut the result in half. If the number is even, halve it first and then add the zero, which keeps the numbers smaller. This is one of the most-used shortcuts because 5s show up everywhere: prices, minutes, sports stats.',
    'Halving an odd number first and getting stuck on a decimal. For odd numbers, add the zero first, then halve.',
    { q: 'What is 68 × 5?', a: '340. Half of 68 is 34, then add a zero.', check: ['68*5', 340] },
    ['math-div5', 'Dividing by 5 is the mirror image: double, then remove a zero.'],
    ['Multiplication', 'Mental calculation'], 'secrets-mental-math'),
  'math-x9': d(
    'Nine of something is ten of it minus one of it. Multiplying by 10 is easy (add a zero), and then you subtract the original number once. This "go to the round number, then fix it" move is the backbone of fast mental math, and it works for 19, 29, 99 and anything just under a round number.',
    'Subtracting 9 instead of subtracting the number. 47 × 9 is 470 − 47 = 423, not 470 − 9.',
    { q: 'What is 47 × 9?', a: '423. 47 × 10 = 470, minus 47 is 423.', check: ['47*9', 423] },
    ['math-casting9', 'The digits of every multiple of 9 add up to a multiple of 9. That is a quick way to check this trick.'],
    ['Mental calculation', 'Multiplication'], 'secrets-mental-math'),
  'math-x25': d(
    'Twenty-five is one quarter of 100. So multiplying by 25 is the same as dividing by 4 and then multiplying by 100. If the number divides evenly by 4, you are done in two steps. If not, the remainder tells you the end: a remainder of 1, 2 or 3 adds 25, 50 or 75. Think of it like quarters in a dollar.',
    'Dividing by 25 instead of multiplying. Ask yourself whether the answer should be bigger or smaller than the number.',
    { q: 'What is 36 × 25?', a: '900. 36 ÷ 4 = 9, and 9 × 100 = 900.', check: ['36*25', 900] },
    ['math-div25', 'Dividing by 25 runs the same idea backwards: × 4, then ÷ 100.'],
    ['Mental calculation', 'Multiplication algorithm'], 'secrets-mental-math'),
  'math-sub100': d(
    'Subtracting from 100 or 1,000 usually means a chain of borrowing. The shortcut skips all of it: take each digit away from 9, except the last digit, which you take away from 10. This works because 1,000 is really 999 + 1, and subtracting from 9s never needs a borrow. It is perfect for making change.',
    'Using 10 for every digit. Only the last digit comes from 10. The rest come from 9.',
    { q: 'What is 1,000 − 647?', a: '353. 9 − 6 = 3, 9 − 4 = 5, 10 − 7 = 3.', check: ['1000-647', 353] },
    ['math-addleft', 'Both tricks avoid carrying and borrowing by working with whole place values at once.'],
    ['Method of complements', 'Subtraction'], 'secrets-mental-math'),
  'math-addleft': d(
    'On paper you add from right to left so you can carry. In your head it is easier to start with the biggest part. Add the tens (or hundreds) first, then the ones, and fold in any carry at the end. You get a rough answer immediately and then sharpen it, which is also how estimation works.',
    'Trying to hold the whole school method in your head. Let go of the columns and add the big chunks first.',
    { q: 'What is 58 + 67?', a: '125. 50 + 60 = 110, 8 + 7 = 15, and 110 + 15 = 125.', check: ['58+67', 125] },
    ['math-estimate', 'Starting with the biggest part is the heart of estimating.'],
    ['Addition', 'Mental calculation'], 'secrets-mental-math'),
  'math-x4': d(
    'Four is two times two, so multiplying by 4 is just doubling twice. Doubling is one of the easiest things your brain can do, so chains of doubling turn hard multiplications into a few quick steps. Doubling three times is × 8, and four times is × 16.',
    'Losing track of how many times you have doubled. Count on your fingers if you need to.',
    { q: 'What is 37 × 4?', a: '148. Double 37 to get 74, then double again to get 148.', check: ['37*4', 148] },
    ['math-doublehalf', 'Doubling is one half of the double-and-halve trick.'],
    ['Multiplication', 'Ancient Egyptian multiplication'], 'secrets-mental-math'),
  'math-div5': d(
    'Dividing by 5 is the same as multiplying by 2 and dividing by 10, because 1/5 equals 2/10. So double the number, then move the decimal one place left. Doubling is easy and shifting a decimal is easy, so a scary division becomes two simple steps.',
    'Forgetting to divide by 10 at the end. 235 ÷ 5 is 47, not 470.',
    { q: 'What is 235 ÷ 5?', a: '47. Double 235 to get 470, then divide by 10.', check: ['235/5', 47] },
    ['math-x5', 'Multiplying by 5 uses the same pair of steps in the other direction.'],
    ['Division (mathematics)', 'Mental calculation'], 'secrets-mental-math'),
  'math-near50': d(
    'For a number near 50, write it as 50 plus or minus a small distance. Squaring that always gives 2,500, plus 100 times the distance, plus the distance squared. In practice: start from 25, add the distance (or take it away) to get the first two digits, and the distance squared gives the last two digits.',
    'Writing the last part as one digit. For 47², the distance is 3 and 3² = 9, which must be written as 09: 2209.',
    { q: 'What is 47²?', a: '2209. The distance is −3, so 25 − 3 = 22, and 3² = 09.', check: ['47*47', 2209] },
    ['math-sq', 'This is a special case of squaring by going up and down to a round number.'],
    ['Square number', 'Mental calculation'], 'secrets-mental-math'),
  'math-x12': d(
    'Twelve is 10 plus 2. Multiply by each piece and add the results. Splitting one number into friendly parts is the single most useful idea in mental math, and it works for any multiplier: 13 is 10 + 3, 19 is 20 − 1, 25 is 100 ÷ 4.',
    'Adding 12 instead of multiplying by the 2. 23 × 12 is 230 + 46, not 230 + 12.',
    { q: 'What is 23 × 12?', a: '276. 23 × 10 = 230 and 23 × 2 = 46. 230 + 46 = 276.', check: ['23*12', 276] },
    ['math-x15', 'Multiplying by 15 is the same "ten plus a piece" split.'],
    ['Distributive property', 'Mental calculation'], 'secrets-mental-math'),
  'math-x15': d(
    'Fifteen is ten plus half of ten. So multiply by 10, then add half of that result. It is the same move as a 15% tip and works for 1.5, 150 and 15% too. If the number is even, you can also halve it and multiply by 30.',
    'Adding half of the original number instead of half of the ×10 result.',
    { q: 'What is 26 × 15?', a: '390. 26 × 10 = 260, half of that is 130, and 260 + 130 = 390.', check: ['26*15', 390] },
    ['math-tip', 'A 15% tip is this exact trick with a decimal.'],
    ['Mental calculation', 'Multiplication'], 'secrets-mental-math'),
  'math-pctswap': d(
    'x% of y always equals y% of x, because both are just x × y ÷ 100 and multiplication works in any order. So when a percent looks awkward, flip it. 8% of 25 sounds hard, but 25% of 8 is obviously 2. Look especially for flips that land on 10%, 25% or 50%.',
    'Thinking the flip is an estimate. It is exact, every time.',
    { q: 'What is 4% of 75?', a: '3. Flip it: 75% of 4 is 3.', check: ['75*0.04', 3] },
    ['math-pct', 'When the flip does not help, break the percent into easy pieces.'],
    ['Commutative property', 'Percentage'], 'innumeracy'),
  'math-round': d(
    'When a number sits just below a round number, use the round number and then correct for the difference. 49 is 50 − 1, so 6 × 49 is 6 × 50 minus 6 × 1. Stores price things at $19.99 because your brain reads the first digit. This trick lets you see the real price.',
    'Forgetting to multiply the correction. 6 × 49 is 300 − 6, not 300 − 1.',
    { q: 'What is 6 × 49?', a: '294. 6 × 50 = 300, minus 6 × 1 = 6, gives 294.', check: ['6*49', 294] },
    ['math-x9', 'Multiplying by 9 is round and adjust with 10 − 1.'],
    ['Rounding', 'Mental calculation'], 'secrets-mental-math'),
  'math-estimate': d(
    'Estimating means rounding each number to something easy, then doing the simple math. The goal is not the exact answer but the right size of answer. It is the fastest way to catch calculator typos, judge a deal, or check if a news number makes sense. When you round one number up and another down, the errors partly cancel.',
    'Rounding everything in the same direction, which piles up error. Round one up and one down when you can.',
    { q: 'About how much is 312 × 48?', a: 'About 15,000 (300 × 50). The exact answer is 14,976.', check: ['312*48', 14976] },
    ['math-rule72', 'The rule of 72 is a famous estimate: good enough, fast, and easy to remember.'],
    ['Estimation', 'Fermi problem'], 'how-not-wrong', 'statistics:2'),
  'math-sq': d(
    'To square a number, move it down to the nearest round number and move it up by the same amount. Multiply those two, then add the amount you moved, squared. It works because (a − d)(a + d) + d² equals a². Pick the direction that makes one number end in 0.',
    'Forgetting to add d² at the end. 43² is 40 × 46 + 9, not just 40 × 46.',
    { q: 'What is 43²?', a: '1849. Down 3 to 40, up 3 to 46: 40 × 46 = 1840, plus 3² = 9.', check: ['43*43', 1849] },
    ['math-diffsq', 'This is the difference of squares, run backwards.'],
    ['Square number', 'Difference of two squares'], 'joy-of-x'),
  'math-diffsq': d(
    'When two numbers are the same distance from a middle number, their product is the middle squared minus the distance squared. 38 × 42 has middle 40 and distance 2, so it is 1,600 − 4. It is one of the most famous patterns in algebra, and it turns some multiplications into one subtraction.',
    'Adding the distance squared instead of subtracting it. The product is always a little less than the middle squared.',
    { q: 'What is 38 × 42?', a: '1596. The middle is 40 (40² = 1600) and the distance is 2 (2² = 4). 1600 − 4 = 1596.', check: ['38*42', 1596] },
    ['math-sq', 'Squaring "up and down" is the same identity used the other way around.'],
    ['Difference of two squares', 'Square number'], 'joy-of-x'),
  'math-x99': d(
    'Ninety-nine is 100 minus 1, so multiply by 100 and subtract the number once. For any two-digit number there is a neat pattern: the answer is (the number minus 1) followed by (100 minus the number). For 27: 26 and 73 → 2673.',
    'Subtracting 99 instead of the number. 27 × 99 is 2700 − 27.',
    { q: 'What is 27 × 99?', a: '2673. 2700 − 27 = 2673.', check: ['27*99', 2673] },
    ['math-round', 'This is round and adjust with 100 − 1.'],
    ['Mental calculation', 'Multiplication algorithm'], 'secrets-mental-math'),
  'math-casting9': d(
    'Add a number\'s digits, and keep adding until you get one digit. That is its digital root. Digital roots follow the same rules as the original numbers, so the digital root of a product must match the product of the digital roots. If they do not match, the answer is wrong. Accountants used this "casting out nines" check for centuries.',
    'Trusting a match too much. If two digits get swapped (918 vs 981), the digit sum is the same, so the check cannot catch it.',
    { q: 'Someone says 34 × 27 = 917. Is that right?', a: 'No. 34 → 7 and 27 → 9, and 7 × 9 = 63 → 9. But 917 → 17 → 8. The real answer is 918.', check: ['34*27', 918] },
    ['math-x9', 'Digital roots are why the digits of a multiple of 9 always add up to 9.'],
    ['Casting out nines', 'Digital root'], 'joy-of-x'),
  'math-x101': d(
    'Multiplying a two-digit number by 101 means adding the number shifted two places to the number itself. Because the shifted copy and the original do not overlap, you simply write the number twice: 47 × 101 = 4747. The same thing happens with a three-digit number and 1001.',
    'Trying it with a three-digit number and 101. The copies overlap then, so you have to add.',
    { q: 'What is 47 × 101?', a: '4747. Just write 47 twice.', check: ['47*101', 4747] },
    ['math-x11', 'Multiplying by 11 is the same idea, but the copies overlap by one place, so you add the middle.'],
    ['Multiplication algorithm', 'Mental calculation'], 'secrets-mental-math'),
  'math-pct': d(
    'Most percents can be built from a few easy blocks: 50% (half), 25% (a quarter), 10% (move the decimal) and 1% (move it twice). Find the blocks you need and add them. 35% is 25% + 10%, 12% is 10% + 1% + 1%. Knowing the fraction versions (25% = 1/4, 20% = 1/5) makes it even faster.',
    'Adding percents of different numbers. Every block must be a percent of the same starting number.',
    { q: 'What is 35% of 80?', a: '28. 25% of 80 is 20, 10% is 8, and 20 + 8 = 28.', check: ['80*0.35', 28] },
    ['math-pctswap', 'If the blocks feel slow, try flipping the percent.'],
    ['Percentage', 'Fraction'], 'innumeracy'),
  'math-x50': d(
    'Fifty is half of 100. Multiply by 100 (add two zeros) and cut it in half. If the number is even, halve it first and then add the zeros. It is the same idea as multiplying by 5, one place bigger. Example: 46 × 50 is 23 (half of 46) with two zeros, which is 2,300.',
    'Adding only one zero. 46 × 50 is 2300, not 230.',
    { q: 'What is 46 × 50?', a: '2300. Half of 46 is 23, then add two zeros.', check: ['46*50', 2300] },
    ['math-x5', 'Same trick, one place smaller.'],
    ['Multiplication', 'Mental calculation'], 'secrets-mental-math'),
  'math-div25': d(
    'There are four 25s in every 100. So dividing by 25 is the same as multiplying by 4 and dividing by 100. It is like counting quarters: $3.50 is 14 quarters because 350 × 4 = 1400 and 1400 ÷ 100 = 14. It is handy for prices, sports stats and splitting things into quarters.',
    'Dividing by 4 instead of multiplying. Dividing by 25 should give a smaller number, but multiplying by 4 comes first.',
    { q: 'What is 350 ÷ 25?', a: '14. 350 × 4 = 1400, and 1400 ÷ 100 = 14. It is handy for prices, sports stats and splitting things into quarters.', check: ['350/25', 14] },
    ['math-x25', 'This is the same trick in reverse.'],
    ['Division (mathematics)', 'Mental calculation'], 'secrets-mental-math'),
  'math-teen': d(
    'Every teen number is 10 plus a single digit. When you multiply two of them, the product splits into 10 × (the first number plus the second\'s ones digit), plus the two ones digits multiplied together. So 14 × 17 is 10 × 21 plus 4 × 7: 210 + 28 = 238.',
    'Adding the whole second number instead of just its ones digit. For 14 × 17, it is 14 + 7, not 14 + 17.',
    { q: 'What is 14 × 17?', a: '238. 14 + 7 = 21 → 210, and 4 × 7 = 28. 210 + 28 = 238.', check: ['14*17', 238] },
    ['math-sq', 'Squaring a teen number is the same trick with both numbers equal.'],
    ['Multiplication algorithm', 'Mental calculation'], 'secrets-mental-math'),
  'math-temp': d(
    'The exact rule is Fahrenheit = Celsius × 1.8 + 32. For everyday use, "double it and add 30" is close enough, and it is exact at 10°C (50°F). The further you get from 10°C, the more the quick version drifts, so use the exact rule for cooking or medicine.',
    'Using the quick rule for a fever. 38°C is 100.4°F exactly, but the quick rule says 106. Use the exact rule when it matters.',
    { q: 'About how warm is 25°C in Fahrenheit?', a: 'About 80°F with the quick rule. The exact answer is 77°F.', check: ['25*1.8+32', 77] },
    ['math-round', 'The quick rule rounds 1.8 to 2 and 32 to 30, then accepts a small error.'],
    ['Fahrenheit', 'Celsius'], 'innumeracy'),
  'math-unitprice': d(
    'To compare two packages, divide the price by the amount to get the cost of one unit (one ounce, one sheet, one can). The lower unit price is the better deal, even if the package costs more. Bigger is often cheaper per unit, but not always, and sales can flip it.',
    'Comparing different units, like price per ounce against price per pound. Convert first.',
    { q: '12 oz for $3.00 or 20 oz for $4.40. Which is cheaper per ounce?', a: 'The 20 oz. It is 22¢ per ounce, versus 25¢ for the 12 oz.', check: ['440/20', 22] },
    ['math-split', 'Dividing a price by an amount is the same friendly-pieces division.'],
    ['Unit price', 'Shrinkflation'], 'how-not-wrong'),
  'math-rule72': d(
    'Divide 72 by a yearly growth rate to estimate how many years it takes to double. At 6% a year, money doubles in about 12 years; at 9%, about 8. It works for anything growing at a steady percent, including prices with inflation and debt with interest.',
    'Using it for huge rates. It is accurate for about 4% to 12% and drifts outside that range.',
    { q: 'At 8% a year, about how long until money doubles?', a: 'About 9 years, because 72 ÷ 8 = 9.', check: ['72/8', 9] },
    ['tech-compound', 'The rule of 72 is a shortcut for compound interest.'],
    ['Rule of 72', 'Compound interest'], 'how-not-wrong', 'economics:11'),
};
