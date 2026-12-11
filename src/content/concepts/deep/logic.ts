import type { Deep } from '../types';

const d = (explain: string, mistake: string, practice: [string, string], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice: { q: practice[0], a: practice[1] }, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const LOGIC_DEEP: Record<string, Deep> = {
  'logic-strawman': d(
    'A strawman replaces someone\'s real argument with a weaker or exaggerated version that is easier to knock down. It feels like winning, but the real argument was never addressed. It often happens by accident when we listen for what we expect someone to say instead of what they said. The fix is to restate their point and check you got it right before answering.',
    'Calling every summary a strawman. A fair, accurate summary is fine. The fallacy is distorting it.',
    ['Person A: "We should have fewer homework assignments on game nights." Person B: "So you think school doesn\'t matter?" What happened?', 'A strawman. A asked for less homework on certain nights, and B turned it into "school doesn\'t matter."'],
    ['logic-steelman', 'Steelmanning is the cure: answer the strongest version instead.'],
    ['Straw man', 'Informal fallacy'], 'bad-arguments', 'philosophy:2'),
  'logic-adhominem': d(
    'Ad hominem means "to the person." It attacks the speaker instead of the argument: their age, looks, past or motives. Even if the insult is true, it doesn\'t show the argument is wrong. Questioning someone\'s expertise or conflicts of interest can be relevant, but the argument still has to be answered on its merits.',
    'Thinking any mention of the person is a fallacy. Pointing out that a "study" was paid for by the seller is relevant context. Insulting them instead of the study isn\'t.',
    ['"You can\'t talk about saving money, you just bought new skates." Is that a good rebuttal?', 'No. It\'s ad hominem. Whether they bought skates doesn\'t change whether their money advice is good.'],
    ['logic-whatabout', 'Whataboutism is a close cousin that dodges by pointing at the person\'s own behavior.'],
    ['Ad hominem', 'Genetic fallacy'], 'bad-arguments', 'philosophy:2'),
  'logic-steelman': d(
    'Steelmanning means restating the other side\'s argument in its strongest, fairest form, ideally so well that they say "yes, exactly," before you respond. Psychologist Anatol Rapoport suggested a similar rule: restate their view, list where you agree, and mention what you learned before criticizing. It lowers defensiveness and makes your response much more convincing.',
    'Fake steelmanning ("I totally get it, BUT...") without actually understanding. It only works if you mean it.',
    ['Your friend thinks phones should be banned at lunch. Steelman their view in one sentence.', 'For example: "You think lunch is one of the few times people actually talk face to face, and phones quietly take that away."'],
    ['logic-strawman', 'Steelmanning is the opposite of a strawman.'],
    ['Principle of charity', 'Straw man'], 'scout-mindset', 'philosophy:2'),
  'logic-confirmation': d(
    'Confirmation bias is the tendency to notice, search for and remember information that supports what we already believe, and to dismiss what doesn\'t. Everyone has it. Feeds and search results can amplify it by showing more of what you already clicked. Scientists fight it by trying to prove their own ideas wrong.',
    'Thinking only people you disagree with have it.',
    ['You believe a new shoe makes you faster. How could you test that fairly?', 'Time yourself on the same course several times in each pair, ideally without checking which pair is "supposed" to be faster.'],
    ['logic-changemind', 'Asking what would change your mind is the best defense against confirmation bias.'],
    ['Confirmation bias', 'Echo chamber (media)'], 'scout-mindset', 'scithink:1'),
  'logic-sunkcost': d(
    'A sunk cost is time, money or effort already spent that you can\'t get back. The fallacy is letting it decide what you do next: "I paid for this movie, so I have to finish it even though I hate it." The past cost is gone either way. A better question is: starting from now, which choice is best?',
    'Confusing sunk costs with commitments. Keeping a promise to a team isn\'t the fallacy. Sticking with something only because of what you already spent is.',
    ['You\'re halfway through a boring book you paid $20 for. Should the $20 matter?', 'No. The $20 is gone whether you finish or not. Decide by whether reading the rest is worth your time.'],
    ['civ-opportunity', 'Opportunity cost asks what else you could do with the time from here on.'],
    ['Sunk cost', 'Escalation of commitment'], 'thinking-fast-slow', 'economics:27'),
  'logic-falsedilemma': d(
    'A false dilemma presents only two options when there are more: "You\'re either with us or against us." It can push people toward a choice by hiding alternatives, compromises and middle ground. Real either/or choices exist, but they\'re rarer than arguments make them seem.',
    'Assuming every two-option choice is a fallacy. Sometimes there really are only two options.',
    ['"Either you quit hockey or your grades will fail." Name a third option.', 'For example: keep playing and set a study schedule, get a tutor, or reduce extra practices during exam weeks.'],
    ['logic-slippery', 'Slippery slopes and false dilemmas both shrink the range of possible outcomes.'],
    ['False dilemma', 'Informal fallacy'], 'bad-arguments', 'philosophy:2'),
  'logic-slippery': d(
    'A slippery slope argument says one step will lead to a chain of increasingly bad results, without showing why each step would actually happen. "If we let people wear hats in class, soon nobody will follow any rules." Some chains are real, so the fix is to ask for evidence at each link rather than rejecting the whole argument.',
    'Calling every warning about consequences a slippery slope. If each step is supported, it\'s a reasonable argument.',
    ['"If I let my brother borrow my charger once, he\'ll take all my stuff forever." What would make this a stronger argument?', 'Evidence for each step, like a pattern of him not returning things. Without that, it\'s a slippery slope.'],
    ['logic-falsedilemma', 'Both fallacies exaggerate how limited or extreme the outcomes are.'],
    ['Slippery slope', 'Informal fallacy'], 'bad-arguments', 'philosophy:3'),
  'logic-calm': d(
    'When an argument gets heated, the amygdala triggers a stress response and the prefrontal cortex, which handles careful thinking, works less well. At that point the argument stops being about ideas. Slowing down, lowering your voice, asking a question or taking a break all help both people think again. Calm is not weakness; it keeps the conversation useful.',
    'Trying to win the point while you\'re both upset. Pause first, persuade later.',
    ['Name two things you can do when a disagreement starts getting heated.', 'For example: take a slow breath, ask "What do you mean by that?", summarize their point, or suggest a short break.'],
    ['neuro-amygdala', 'The amygdala is why heated arguments go off the rails.'],
    ['Active listening', 'Nonviolent Communication'], 'thank-you-arguing', 'psychology:26'),
  'logic-authority': d(
    'Appealing to real experts in their field is often reasonable: trusting doctors about medicine is sensible. The fallacy is treating someone\'s say-so as proof when they aren\'t an expert in that area, when experts disagree, or when they have a reason to be biased. Expert consensus, many experts agreeing based on evidence, is much stronger than one famous voice.',
    'Rejecting all experts as "just an appeal to authority." Relevant expertise is good evidence.',
    ['A famous actor says a diet cures colds. Is that a strong reason to believe it?', 'No. The actor isn\'t a medical expert. Look for what doctors and research say.'],
    ['pers-authority', 'Advertisers use the authority tactic to borrow trust.'],
    ['Argument from authority', 'Scientific consensus'], 'demon-haunted', 'navdigital:4'),
  'logic-bandwagon': d(
    'The bandwagon fallacy, also called an appeal to popularity, says something must be true or good because many people believe or do it. History is full of popular ideas that were wrong. Popularity can be a clue about what\'s worth checking, but it isn\'t evidence on its own.',
    'Thinking anything popular must be wrong. Popularity just doesn\'t settle the question either way.',
    ['"Everyone\'s using this study trick on TikTok, so it must work." What would be better evidence?', 'Research on whether it improves learning, or testing it yourself fairly against your usual method.'],
    ['pers-socialproof', 'Social proof is the persuasion tactic behind this fallacy.'],
    ['Argumentum ad populum', 'Bandwagon effect'], 'bad-arguments', 'psychology:38'),
  'logic-redherring': d(
    'A red herring is a distraction: an unrelated point that pulls attention away from the real issue. It can be deliberate or accidental. The name probably comes from the idea of dragging a strong-smelling fish across a trail to throw dogs off the scent. The fix is to name it politely and steer back.',
    'Following every new topic someone raises. You can say "Good point, but let\'s finish the first one."',
    ['Parent: "Why is your room a mess?" Kid: "Did you know my friend\'s room is way worse?" What\'s the red herring, and how could the parent redirect?', 'The friend\'s room is a distraction. The parent could say "Maybe, but we\'re talking about your room."'],
    ['logic-whatabout', 'Whataboutism is a specific kind of red herring.'],
    ['Red herring', 'Informal fallacy'], 'bad-arguments', 'philosophy:2'),
  'logic-circular': d(
    'Circular reasoning uses the conclusion as part of its own support: "This website is trustworthy because it says it\'s trustworthy." The argument goes in a loop and never touches outside evidence. Logicians also call it begging the question (which is different from the everyday meaning, "raising the question").',
    'Missing it when the loop is long. Sometimes the conclusion sneaks back in several steps later.',
    ['"He\'s the best player because nobody is better than him." Why is that circular?', '"Nobody is better" just restates "he\'s the best." No evidence, like stats, is given.'],
    ['logic-burden', 'A circular argument never meets the burden of proof because it offers no outside evidence.'],
    ['Circular reasoning', 'Begging the question'], 'bad-arguments', 'philosophy:2'),
  'logic-hasty': d(
    'A hasty generalization draws a broad conclusion from too few examples: one rude waiter, so "that restaurant is terrible." Our brains spot patterns quickly, which helps us learn, but it also makes us overgeneralize. Larger and more varied samples give more trustworthy conclusions.',
    'Treating your own experience as a big enough sample.',
    ['"I tried two vegetables and hated them, so I hate vegetables." What\'s wrong?', 'Two is a tiny sample. There are hundreds of vegetables and many ways to cook them.'],
    ['logic-anecdote', 'Anecdotes are often the tiny sample behind a hasty generalization.'],
    ['Faulty generalization', 'Sample size determination'], 'calling-bs', 'statistics:10'),
  'logic-correlation': d(
    'Correlation means two things tend to happen together. Causation means one actually makes the other happen. Ice cream sales and sunburns rise together, but ice cream doesn\'t cause sunburn: hot weather drives both. That hidden third factor is called a confounder. Controlled experiments, where only one thing changes, are the best way to test cause.',
    'Assuming correlation never means anything. It\'s a clue worth investigating, just not proof.',
    ['Students who eat breakfast get better grades. Name a possible confounder.', 'For example: families with more time or resources might both provide breakfast and support homework.'],
    ['neuro-placebo', 'Placebo-controlled trials are how science tests cause and effect.'],
    ['Correlation does not imply causation', 'Confounding'], 'calling-bs', 'statistics:8'),
  'logic-posthoc': d(
    'Post hoc ergo propter hoc is Latin for "after this, therefore because of this." It assumes that because B happened after A, A caused B. Many superstitions work this way: wearing lucky socks, then winning. To test a cause, you need more than timing: does it happen reliably, and is there a reasonable mechanism?',
    'Ignoring timing entirely. Causes do come before effects, but coming first isn\'t enough.',
    ['"I started drinking this sports drink and then my team won 3 games." Why isn\'t that good evidence the drink helped?', 'The wins came after, but many other things could explain them. You\'d need a fair comparison.'],
    ['logic-correlation', 'Post hoc is a correlation-causation mistake involving time.'],
    ['Post hoc ergo propter hoc', 'Superstition'], 'calling-bs', 'statistics:8'),
  'logic-whatabout': d(
    'Whataboutism answers a criticism by pointing to someone else\'s wrongdoing: "What about them?" It changes the subject without answering the original point. It\'s a form of tu quoque ("you too"). Two wrongs can both be wrong; pointing at the second doesn\'t excuse the first.',
    'Thinking any comparison is whataboutism. Comparing similar cases to check for consistency can be fair.',
    ['"Why didn\'t you do the dishes?" "What about when you forgot last week?" What should the conversation be about?', 'Today\'s dishes. Last week can be discussed separately, but it doesn\'t answer the question.'],
    ['logic-redherring', 'Whataboutism is a red herring aimed at the other person.'],
    ['Whataboutism', 'Tu quoque'], 'bad-arguments', 'philosophy:2'),
  'logic-burden': d(
    'The burden of proof is on the person making a claim. "You can\'t prove ghosts aren\'t real" doesn\'t show they are. Philosopher Bertrand Russell compared it to claiming a tiny teapot orbits the Sun: nobody can disprove it, but that\'s no reason to believe it. Courts use the same idea: the accuser must prove guilt.',
    'Demanding proof of a negative before believing anything. Usually the person with the new claim needs to bring evidence.',
    ['Someone says "This energy drink boosts IQ, prove it doesn\'t." Who has the burden of proof?', 'The person making the claim. They need evidence that it boosts IQ.'],
    ['civ-jury', 'Criminal trials put the burden of proof on the prosecution.'],
    ['Burden of proof (philosophy)', 'Russell\'s teapot'], 'demon-haunted', 'philosophy:3'),
  'logic-goalposts': d(
    'Moving the goalposts means changing what counts as proof after the evidence comes in. "Show me one study." Here\'s a study. "Well, one study isn\'t enough." Here are five. "Those aren\'t the right kind." It makes an argument impossible to win. A good fix is to agree on what evidence would count before looking.',
    'Thinking every request for more evidence is moving the goalposts. Sometimes the first evidence really was weak.',
    ['How can you prevent goalpost-moving at the start of a disagreement?', 'Ask "What evidence would change your mind?" and agree on it before looking.'],
    ['logic-changemind', 'Agreeing on what would change minds fixes the goalposts in place.'],
    ['Moving the goalposts', 'Falsifiability'], 'demon-haunted', 'philosophy:8'),
  'logic-cherry': d(
    'Cherry-picking means choosing only the evidence that supports your side and leaving out the rest. One cold week doesn\'t show the year was cold; one great review doesn\'t show a product is good. Everyone does it naturally. To check, ask what the full picture looks like: all the data, all the reviews, the whole time period.',
    'Assuming the evidence you were shown is all the evidence there is.',
    ['A company ad shows three glowing reviews. What should you look at?', 'The overall rating and a range of reviews, especially the detailed negative ones.'],
    ['logic-survivorship', 'Survivorship bias is cherry-picking done by reality: you only see the survivors.'],
    ['Cherry picking', 'Selection bias'], 'calling-bs', 'statistics:11'),
  'logic-anecdote': d(
    'Anecdotal evidence is a personal story used as proof of a general rule: "My grandpa smoked and lived to 95." Stories stick in memory better than statistics, which is why they\'re persuasive. But one story can\'t show what usually happens. Large studies count everyone, including all the people who didn\'t live to 95.',
    'Dismissing all personal stories. They can be valuable clues and show what something feels like. They just aren\'t proof of what\'s typical.',
    ['"My friend never studies and gets A\'s, so studying doesn\'t matter." What\'s the problem?', 'It\'s one example. Many more students\' results show studying helps on average.'],
    ['logic-hasty', 'Generalizing from one anecdote is a hasty generalization.'],
    ['Anecdotal evidence', 'Base rate fallacy'], 'calling-bs', 'statistics:11'),
  'logic-survivorship': d(
    'Survivorship bias happens when we look only at what made it and forget what didn\'t. In World War II, statistician Abraham Wald pointed out that bullet holes on returning planes showed where planes could get hit and survive; the armor belonged where returning planes had no holes. Success stories about dropping out to start a company skip the many who didn\'t succeed.',
    'Taking advice only from winners. The people who did the same thing and failed are invisible.',
    ['Why might "old buildings were built better" be survivorship bias?', 'The badly built old buildings mostly fell down or were torn down, so the ones still standing are the best of their era.'],
    ['logic-cherry', 'Survivorship bias cherry-picks the evidence for you.'],
    ['Survivorship bias', 'Abraham Wald'], 'how-not-wrong', 'statistics:10'),
  'logic-notrue': d(
    'No true Scotsman protects a claim by redefining the group whenever a counterexample shows up. "No real fan would leave early." "My uncle\'s a huge fan and left early." "Then he\'s not a real fan." Philosopher Antony Flew named it. The claim becomes impossible to disprove, which makes it meaningless.',
    'Thinking any definition is a fallacy. It\'s the after-the-fact redefining that\'s the problem.',
    ['"No good student ever gets a C." "My sister got a C and she\'s valedictorian." What would no-true-Scotsman sound like next?', '"Then she\'s not really a good student." The definition changed to dodge the counterexample.'],
    ['logic-goalposts', 'Both tricks change the rules after evidence appears.'],
    ['No true Scotsman', 'Ad hoc hypothesis'], 'bad-arguments', 'philosophy:2'),
  'logic-loaded': d(
    'A loaded question hides an assumption, so any direct answer seems to admit it: "Why are you always late?" assumes you are always late. The fix is to answer the assumption, not the question: "I\'m not always late. I was late today because the bus broke down."',
    'Answering yes or no to a trap. Step back and address the hidden assumption.',
    ['How could you answer "Have you stopped copying homework?" if you never did?', 'Name the assumption: "I\'ve never copied homework, so there\'s nothing to stop."'],
    ['logic-falsedilemma', 'Loaded questions often force a false yes-or-no choice.'],
    ['Loaded question', 'Presupposition'], 'thank-you-arguing', 'philosophy:2'),
  'logic-emotion': d(
    'An appeal to emotion tries to win by stirring feelings like fear, pity, guilt or anger instead of giving reasons. Feelings aren\'t the problem; they show what matters to us. The fallacy is when the feeling replaces the evidence. A good check: once the feeling fades, is there still a reason left?',
    'Treating any emotional argument as invalid. Emotion plus good reasons can be honest and powerful.',
    ['A fundraiser shows only a sad photo and says "Give now." What question checks the argument?', 'Something like: "What exactly will my money do, and how do I know the group is legitimate?"'],
    ['pers-emotional', 'Selling a feeling is the advertising version of this fallacy.'],
    ['Appeal to emotion', 'Appeal to pity'], 'thank-you-arguing', 'psychology:25'),
  'logic-changemind': d(
    'Asking "What would change your mind?" tests whether a belief is based on evidence. If the answer is "nothing," evidence can\'t settle the disagreement. Philosopher Karl Popper argued that good scientific claims are falsifiable: you can describe an observation that would prove them wrong. Asking yourself the question is just as useful as asking others.',
    'Asking it as a gotcha. Ask it sincerely, and be ready to answer it yourself.',
    ['You believe your team is the best in the league. What would change your mind?', 'For example: losing most games against the other top teams, or ranking lower in goal differential.'],
    ['logic-goalposts', 'Agreeing on evidence first keeps the goalposts from moving.'],
    ['Falsifiability', 'Karl Popper'], 'scout-mindset', 'philosophy:8'),
  'logic-istatements': d(
    '"I" statements describe your own feelings and needs instead of blaming: "I feel frustrated when plans change last minute. I need a heads-up" instead of "You always ruin plans." They keep the other person from getting defensive, so they can actually hear you. The pattern: I feel ___ when ___ because ___, and I need ___.',
    'Hiding blame inside an "I" statement: "I feel like you\'re a bad friend" is still a "you" accusation.',
    ['Rewrite "You never listen to me" as an "I" statement.', 'For example: "I feel ignored when I\'m talking and you\'re on your phone. I need you to look up for a minute."'],
    ['logic-calm', '"I" statements keep a disagreement calm enough to be useful.'],
    ['I-message', 'Nonviolent Communication'], 'thank-you-arguing'),
  'logic-fallacyfallacy': d(
    'The fallacy fallacy is concluding that a claim is false because someone argued for it badly. A person can use a weak argument for a true conclusion. Spotting a fallacy tells you that argument doesn\'t prove the claim, not that the claim is wrong. The useful next step is to look for better evidence either way.',
    'Using fallacy names to "win" instead of to think more clearly.',
    ['Someone says "Exercise is good for you because my coach said so." The argument is weak. Is the conclusion wrong?', 'No. The reasoning is thin, but lots of research supports the conclusion.'],
    ['logic-steelman', 'Steelmanning looks for the best argument for a claim, not the worst.'],
    ['Argument from fallacy', 'Principle of charity'], 'bad-arguments', 'philosophy:2'),
};
