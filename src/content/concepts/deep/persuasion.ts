import type { Deep } from '../types';

// Persuasion is taught for spotting and resisting tactics, never for using them on people.
const d = (explain: string, mistake: string, practice: [string, string], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice: { q: practice[0], a: practice[1] }, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const PERSUASION_DEEP: Record<string, Deep> = {
  'pers-reciprocity': d(
    'Reciprocity is a deep social rule: when someone does something for us, we feel we owe them. It helped humans cooperate long before money existed. Sellers exploit it with free samples, "gifts" and favors that come before a request. The feeling of owing is real even when the gift was cheap and you never asked for it.',
    'Thinking you must repay a gift you did not ask for. A real gift has no strings. If it comes with pressure, it was a sales tool.',
    ['A store gives you a free keychain, then the clerk pushes a $40 add-on. What is happening, and how do you respond?', 'Reciprocity: the small gift makes you feel you owe them. Say thanks for the keychain, then judge the add-on on its own: "No thanks."'],
    ['pers-doorintheface', 'Door in the face uses reciprocity: their "smaller" second ask feels like a favor to return.'],
    ['Reciprocity (social psychology)', 'Robert Cialdini'], 'influence', 'psychology:38'),
  'pers-socialproof': d(
    'When we are not sure what to do, we look at what other people are doing. That shortcut is often smart: a crowded restaurant is usually good. Marketers exploit it with "bestseller" labels, follower counts and "1,000 people bought this today." The problem is that crowds can be wrong, and the numbers can be faked.',
    'Treating popularity as proof of quality. Many people liking something tells you it is popular, not that it is right for you.',
    ['An app says "50,000 five-star reviews!" What two things could you check?', 'Read the detailed and low-star reviews to see real problems, and check whether the reviews look genuine (similar wording, posted all at once, vague praise).'],
    ['pers-bandwagon', 'Social proof becomes dangerous when the crowd is fake.'],
    ['Social proof', 'Online review'], 'influence', 'psychology:38'),
  'pers-scarcity': d(
    'Things feel more valuable when they seem rare, limited or about to disappear. Scarcity triggers a fear of losing the chance, which makes people decide quickly and skip comparing. "Only 2 left," "limited edition" and "offer ends tonight" all use it. Sometimes it is real, but online stock counters and deadlines are often invented.',
    'Letting "only 3 left" replace the question "do I actually want this at this price?"',
    ['A site says "Only 1 left in stock!" for shoes you were just browsing. What is a good move?', 'Pause. Decide what the shoes are worth to you before looking at the warning. If you would not buy them without the warning, do not buy them with it.'],
    ['pers-lossaversion', 'Scarcity works because missing out feels like a loss, and losses hurt more than gains feel good.'],
    ['Scarcity (social psychology)', 'Robert Cialdini'], 'influence', 'economics:27'),
  'pers-anchoring': d(
    'Anchoring is when the first number you see becomes the reference point for everything after. A jacket "originally $200, now $90" feels like a steal, even if it was never worth $200. Psychologists Amos Tversky and Daniel Kahneman showed that anchors work even when they are random. Your brain adjusts from the anchor, but usually not far enough.',
    'Thinking you are immune once you know about it. Experts and judges are anchored too. The fix is to set your own number first.',
    ['A car seller opens at $18,000 for a car worth about $12,000. How do you resist the anchor?', 'Research the fair price before talking, and set your own number first. Then the $18,000 is just their opening, not the reference point.'],
    ['pers-decoy', 'A decoy option is a kind of anchor placed right next to the choice they want you to make.'],
    ['Anchoring effect', 'Daniel Kahneman'], 'thinking-fast-slow', 'economics:27'),
  'pers-footinthedoor': d(
    'Getting someone to agree to a small request makes them more likely to agree to a bigger one later. Each "yes" quietly changes how they see themselves ("I\'m someone who helps with this"), and they want to stay consistent. Sales, sign-up flows and pressure from friends often climb this staircase one step at a time.',
    'Thinking one yes means you owe another. Each request deserves its own answer.',
    ['First: "Can I borrow a pencil?" Then: "Can I copy your notes?" Then: "Can you do my worksheet?" How do you handle the third ask?', 'Judge it on its own. Helping with small things does not obligate you to do someone\'s work. A clear "No, but I can explain it" works.'],
    ['pers-consistency', 'Foot in the door runs on our wish to stay consistent with past choices.'],
    ['Foot-in-the-door technique', 'Cognitive dissonance'], 'influence', 'psychology:38'),
  'pers-authority': d(
    'We are wired to trust authority, and usually that helps: doctors and pilots know things we do not. Ads borrow that trust with lab coats, titles, uniforms, and celebrities speaking confidently about things outside their field. The famous Milgram experiments showed how far people will go when an authority figure tells them to.',
    'Trusting the costume instead of the expertise. Ask: is this person an expert in exactly this?',
    ['A famous athlete says a supplement "boosts brain power." What should you ask?', 'Is there evidence from actual brain or nutrition experts, and is the athlete being paid? Athletic skill is not expertise in supplements.'],
    ['logic-authority', 'The appeal to authority fallacy is the logic side of the same tactic.'],
    ['Authority bias', 'Milgram experiment'], 'influence', 'navdigital:4'),
  'pers-fomo': d(
    'Fear of missing out is the anxious feeling that others are having experiences you are not. Marketers and apps trigger it on purpose with countdown timers, "everyone is going" messages and streaks you will "lose." FOMO pushes fast, emotional decisions. Some online timers even reset when you reload the page.',
    'Assuming the deadline is real. Many "today only" deals come back, and some countdowns are fake.',
    ['A game shop shows a skin "available for 2:59:59 only!" What helps you decide calmly?', 'Ask whether you would want it with no timer. If the answer is "not really," the timer is doing the deciding. Close the page and wait a day.'],
    ['pers-scarcity', 'FOMO is scarcity plus social proof: it\'s rare and everyone else has it.'],
    ['Fear of missing out', 'Social media and psychology'], 'stolen-focus', 'navdigital:10'),
  'pers-doorintheface': d(
    'In this tactic, someone opens with a big request they expect you to refuse, then "backs down" to a smaller one. The smaller ask was the real goal all along. Because they made a concession, you feel pressure to make one too. And next to the huge first request, the second seems reasonable.',
    'Measuring the second request against the first. Compare it to zero: would you have said yes if it was the only request?',
    ['"Can you volunteer every Saturday this month?" "No." "Okay, just this Saturday for 5 hours?" How do you check yourself?', 'Ask whether you would agree to 5 hours if that had been the first request. If not, it is still a no.'],
    ['pers-anchoring', 'The big first request works as an anchor that makes the second seem small.'],
    ['Door-in-the-face technique', 'Reciprocity (social psychology)'], 'influence', 'psychology:38'),
  'pers-liking': d(
    'We say yes more easily to people we like: people who are friendly, attractive, similar to us, or who compliment us. Influencers build this on purpose by sharing their lives so viewers feel like friends. That one-sided closeness is called a parasocial relationship, and it makes sponsored recommendations feel like advice from a buddy.',
    'Treating a friendly vibe as honest advice. Someone can be likable and still be paid to sell to you.',
    ['Your favorite streamer strongly recommends an energy drink. What should you check before buying?', 'Whether it\'s sponsored (look for "ad" or "partner"), and what the drink actually contains. Liking the person doesn\'t mean the product is good for you.'],
    ['pers-unity', 'Liking and unity both use the feeling that "this person is like me."'],
    ['Parasocial interaction', 'Influencer marketing'], 'influence', 'psychology:37'),
  'pers-consistency': d(
    'Once we commit to something, especially publicly or in writing, we feel strong pressure to stay consistent. Changing course can feel like admitting we were wrong. Salespeople use this by getting small agreements early ("You care about safety, right?") and then linking the product to them. The same pull keeps people in bad decisions long after the facts change.',
    'Treating a changed mind as weakness. Updating when you learn something new is a strength.',
    ['A salesperson asks "You want the best for your family, right?" before pitching a pricey plan. What\'s the move?', 'Notice the setup: agreeing to a value does not mean agreeing to their product. "Sure, and I\'ll compare a few options first."'],
    ['logic-sunkcost', 'The sunk cost fallacy is consistency pressure applied to money and time already spent.'],
    ['Cognitive dissonance', 'Escalation of commitment'], 'influence', 'psychology:37'),
  'pers-decoy': d(
    'The decoy effect happens when a third option is added mainly to make another option look better. Popcorn: small $4, large $8.50. Add a medium at $8, and suddenly the large looks like a bargain. Economists call it "asymmetric dominance" because the decoy is clearly worse than one option, which makes that option shine.',
    'Thinking the middle choice is always the safe pick. Sometimes the middle exists only to push you to the top.',
    ['Subscriptions: Basic $5, Pro $15, Pro Plus $16. Which option is probably the decoy, and what\'s the real choice?', 'Pro at $15 is likely the decoy, making Pro Plus look cheap. The real choice is Basic or Pro Plus. Ask which features you actually need.'],
    ['pers-bundling', 'Bundles and decoys both make comparing prices harder on purpose.'],
    ['Decoy effect', 'Choice architecture'], 'nudge', 'economics:27'),
  'pers-framing': d(
    'Framing means the same information can lead to different choices depending on how it is presented. "90% fat-free" sounds better than "10% fat." "A 1 in 10 chance of failure" feels scarier than "a 90% success rate." Tversky and Kahneman showed people pick differently based only on wording. News, ads and arguments all choose frames.',
    'Thinking the "positive" frame is the honest one. Both frames are true. The trick is noticing which one you were given and flipping it.',
    ['A cereal box says "Now with 25% less sugar!" What should you ask?', 'Less than what? It might still have a lot of sugar. Check the actual grams on the label.'],
    ['pers-lossaversion', 'Framing works best when it turns a choice into a possible loss.'],
    ['Framing effect (psychology)', 'Amos Tversky'], 'thinking-fast-slow', 'psychology:15'),
  'pers-lossaversion': d(
    'Losing something tends to feel about twice as bad as gaining the same thing feels good. That is loss aversion, one of the strongest findings in behavioral economics. It explains why "Don\'t lose your progress!" works better than "Keep going!" and why people keep unused subscriptions. Related: we value things more once we own them (the endowment effect).',
    'Letting "you\'ll lose" messages make decisions for you. Ask what you would choose if it were framed as a gain.',
    ['An app says "You\'ll lose your 200-day streak if you don\'t pay for a streak freeze." How do you think about it?', 'Ask what the streak is actually worth to you. The loss frame makes it feel huge, but the skill or habit doesn\'t disappear with the number.'],
    ['logic-sunkcost', 'Fear of "wasting" what you already spent is loss aversion in action.'],
    ['Loss aversion', 'Endowment effect'], 'thinking-fast-slow', 'economics:27'),
  'pers-defaults': d(
    'A default is whatever happens if you do nothing: a pre-checked box, an auto-renewal, a privacy setting. Most people never change defaults, so whoever sets them shapes behavior. Richard Thaler and Cass Sunstein call this "choice architecture." Defaults can help (automatic savings) or exploit (sharing your data by default).',
    'Assuming the default was chosen for your benefit. It was chosen by someone, for some reason.',
    ['You\'re signing up for a free trial. What defaults should you check?', 'Auto-renewal after the trial, marketing emails, data sharing and location access. Uncheck what you didn\'t choose.'],
    ['pers-dark', 'Dark patterns often hide behind sneaky defaults.'],
    ['Default effect', 'Nudge theory'], 'nudge', 'economics:27'),
  'pers-charmpricing': d(
    'Prices ending in .99 work because we read left to right and the first digit sticks. $4.99 feels like "four-something," not "five." This left-digit effect is small for one item, but it adds up across a cart. It is one of the oldest pricing tricks in retail.',
    'Rounding down in your head. Always round .99 prices up.',
    ['Your cart has items at $9.99, $14.99 and $4.99. Estimate the total by rounding up.', 'About $30 ($10 + $15 + $5). The exact total is $29.97.'],
    ['math-round', 'Round and adjust is the math defense against charm pricing.'],
    ['Psychological pricing', 'Price point'], 'thinking-fast-slow', 'economics:24'),
  'pers-fearappeal': d(
    'Fear appeals scare you into acting fast: "Your device is infected!" "Act now or your account will be closed!" Fear narrows attention and pushes out careful thinking, which is why scammers love it. Fear can be honest (anti-smoking ads), but when fear plus urgency plus "click here" show up together, slow down.',
    'Acting inside the scary message itself. Never click the link in a scary pop-up or text. Go to the real site or app yourself.',
    ['A pop-up says "VIRUS DETECTED! Call this number now!" What do you do?', 'Don\'t call or click. Close the tab (or the browser), and tell a parent or run your device\'s real security settings. Real companies don\'t warn you through random pop-ups.'],
    ['tech-phishing', 'Phishing almost always uses a fear appeal to rush you.'],
    ['Appeal to fear', 'Scareware'], 'influence', 'compsci:32'),
  'pers-unity': d(
    'Unity is the feeling of shared identity: same team, school, town, faith or fan group. Robert Cialdini added it as a seventh principle of influence because people trust "one of us" more. Brands say "we" and create in-groups; scammers pretend to be from your community. Belonging is a real need, which is exactly why it is powerful.',
    'Trusting someone just because they claim to be part of your group.',
    ['A message says "Fellow hockey parents! Support our team with this investment opportunity." What\'s the red flag?', 'It uses group identity to skip trust-building. Being "fellow hockey parents" says nothing about whether the investment is real. Check it like any stranger\'s offer.'],
    ['pers-peer', 'Group pressure and unity both use the pull to fit in with "us."'],
    ['In-group favoritism', 'Social identity theory'], 'influence', 'psychology:39'),
  'pers-variable': d(
    'B.F. Skinner found that animals pressed a lever most when rewards came at random, not every time. Unpredictable rewards are the most habit-forming. Pull-to-refresh, loot boxes, likes and slot machines all work this way: maybe something good this time. Knowing this helps explain why "just checking" turns into an hour.',
    'Blaming yourself alone. These systems are designed to be hard to stop. Changing your environment works better than willpower.',
    ['Name one way to weaken a variable-reward loop on your phone.', 'Turn off non-essential notifications, move the app off your home screen, or set a time limit.'],
    ['neuro-dopamine', 'Dopamine responds strongly to uncertain rewards, which is why random rewards hook us.'],
    ['Reinforcement (psychology)', 'Loot box'], 'stolen-focus', 'psychology:11'),
  'pers-curiositygap': d(
    'The curiosity gap is the space between what you know and what you want to know. Headlines like "You won\'t believe what happened next" open a gap and make the click feel necessary. Psychologist George Loewenstein described curiosity as an itch. Clickbait earns money from your click, whether or not the content is worth it.',
    'Thinking every clickbait headline hides something amazing. The payoff is usually small.',
    ['Rewrite "This one trick will change how you study FOREVER" as an honest headline.', 'For example: "Testing yourself works better than rereading."'],
    ['pers-variable', 'Clickbait works like a random reward: sometimes the click pays off, so you keep clicking.'],
    ['Clickbait', 'Curiosity'], 'stolen-focus', 'navdigital:9'),
  'pers-bandwagon': d(
    'Some popularity is manufactured. Bot accounts, paid commenters and fake reviews can make a product, rumor or opinion look like "everyone" supports it. When it pretends to be grassroots support, it is called astroturfing, after the fake grass. Because social proof is so strong, faking it is cheap and effective.',
    'Counting likes and comments as people. Many may be bots or paid.',
    ['A brand-new account with no photo posts the same comment as 30 others. What might be going on?', 'Probably coordinated or automated accounts. Identical wording from new, faceless accounts is a classic sign of fake consensus.'],
    ['logic-bandwagon', 'Even real popularity doesn\'t prove a claim. Fake popularity proves even less.'],
    ['Astroturfing', 'Social bot'], 'calling-bs', 'navdigital:10'),
  'pers-dark': d(
    'Dark patterns are interface designs that trick people into choices they did not intend. Examples: a giant "Accept" button next to a tiny gray "Manage settings," cancel buttons hidden deep in menus, or a decline button that says "No thanks, I don\'t like saving money" (called confirmshaming). Some governments now regulate them.',
    'Clicking the big bright button by habit. Slow down on sign-up and checkout screens.',
    ['Why might a "Cancel subscription" link be small, gray and three menus deep?', 'Because the company profits when canceling is hard. That is a dark pattern called a "roach motel": easy to get in, hard to get out.'],
    ['pers-defaults', 'Many dark patterns rely on sneaky defaults you have to notice and change.'],
    ['Dark pattern', 'Choice architecture'], 'nudge', 'navdigital:9'),
  'pers-personal': d(
    'Targeted ads use data about what you watch, search, like and buy to predict what you\'ll respond to. The more personal an ad feels, the more persuasive it tends to be. That is why ads can seem to read your mind. Most of the time it is your own activity being used, not your microphone.',
    'Thinking targeted ads are neutral. They\'re designed around your weak spots as well as your interests.',
    ['What is one setting you can change to reduce ad tracking?', 'Turning off ad personalization in your account settings, limiting app tracking on your phone, or blocking third-party cookies in your browser.'],
    ['tech-cookies', 'Cookies and tracking are how a lot of that data gets collected.'],
    ['Targeted advertising', 'Attention economy'], 'stolen-focus', 'ai:15'),
  'pers-lowball': d(
    'The low-ball starts with an attractive price. Once you have decided, extra costs appear: fees, shipping, "required" add-ons. Because you already committed, you often go through with it. When fees drip in during checkout, it is called drip pricing, and it is common with tickets, hotels and food delivery.',
    'Comparing the advertised price instead of the final total.',
    ['A concert ticket is listed at $45. At checkout it\'s $45 + $12 service + $6 facility + $4 processing. What\'s the real price?', '$67. Compare final totals, not the first number you saw.'],
    ['pers-consistency', 'The low-ball works because you have already committed to buying.'],
    ['Low-ball', 'Drip pricing'], 'influence', 'economics:24'),
  'pers-emotional': d(
    'Many ads barely describe the product. They sell a feeling: confidence, belonging, freedom, being cool. Our decisions often start with feelings and get justified with reasons afterward. Emotional advertising is not always dishonest, but it works best when you do not notice that a feeling, not a fact, is doing the selling.',
    'Believing the product will deliver the feeling. A shoe can\'t make you confident. Practice can.',
    ['A deodorant ad shows a shy teen becoming the center of attention. What is it really selling?', 'Social confidence and acceptance, not deodorant. The product\'s real job is to stop sweat smell.'],
    ['logic-emotion', 'The appeal to emotion is the argument version of selling a feeling.'],
    ['Appeal to emotion', 'Advertising'], 'influence', 'psychology:25'),
  'pers-peer': d(
    'Peer pressure is the influence of a group on what individuals do. It is often unspoken: everyone else is doing it, and you do not want to stand out. In Solomon Asch\'s 1950s experiments, many people gave clearly wrong answers about line lengths just to match the group. Having even one person who disagrees makes it much easier to resist.',
    'Thinking peer pressure is always loud. Most of it is quiet.',
    ['In Asch\'s experiments, what made people much more likely to give the right answer?', 'Having one other person in the group who also gave the right answer. One ally breaks the pressure.'],
    ['pers-socialproof', 'Peer pressure is social proof from people you know.'],
    ['Peer pressure', 'Asch conformity experiments'], 'influence', 'psychology:38'),
  'pers-bundling': d(
    'Bundling groups products together for one price. Sometimes it is a real deal. But it can also hide the price of each piece, make comparing harder, and get you to pay for things you never wanted. Streaming packages, "value meals" and game editions all use bundles. The question is whether you would buy each piece on its own.',
    'Judging a bundle by how much stuff you get instead of what you\'ll actually use.',
    ['A "Deluxe Edition" costs $30 more and includes skins, a soundtrack and an artbook. How do you decide?', 'Price only the parts you\'d actually use. If that\'s just the skins and they\'re worth $10 to you, the bundle isn\'t a deal for you.'],
    ['pers-decoy', 'Bundles often sit next to decoys to make the "deluxe" option look smart.'],
    ['Product bundling', 'Price discrimination'], 'nudge', 'economics:24'),
};
