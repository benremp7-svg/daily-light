import type { Deep } from '../types';

const d = (explain: string, mistake: string, practice: [string, string], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice: { q: practice[0], a: practice[1] }, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const PHILOSOPHY_DEEP: Record<string, Deep> = {
  'phil-stoicism': d(
    'Stoicism started in ancient Greece and was later practiced by Romans like Seneca, the former slave Epictetus and the emperor Marcus Aurelius. Its core move is sorting: some things are "up to us" (our judgments, choices and effort) and everything else is not (other people, luck, outcomes). The Stoics argued that most suffering comes from demanding control over the second pile. Focus fully on the first, accept the second, and you become hard to shake.',
    'Thinking Stoic means emotionless. The Stoics felt things. They worked on how they judged and responded to feelings, not on pretending they had none.',
    ['You studied hard and still got a C. What is in your control now?', 'How you react, what you learn from the mistakes, and how you study next time. The grade itself is already out of your control.'],
    ['phil-amorfati', 'Amor fati takes the Stoic idea one step further: not just accepting what happens, but embracing it.'],
    ['Stoicism', 'Epictetus'], 'meditations', 'philosophy:46'),
  'phil-socratic': d(
    'Socrates lived in Athens about 2,400 years ago and wrote nothing down. We know him through his student Plato, whose dialogues show him asking question after question until people noticed gaps in their own beliefs. The method has a pattern: ask for a definition, test it with an example, find where it breaks, then improve it. The goal is shared understanding, not winning.',
    'Using questions as a trap to make someone look foolish. Socrates\' best conversations end with both people knowing they understand less than they thought, together.',
    ['A friend says "Fair means everyone gets the same." What Socratic question could test that?', 'For example: "If someone is injured, is it fair that they get the same help as everyone else?" A good question finds a case where the definition seems to break.'],
    ['phil-examined', 'Socrates questioned others because he believed an unexamined life was not worth living.'],
    ['Socratic method', 'Socrates'], 'sophies-world', 'philosophy:2'),
  'phil-occam': d(
    'Occam\'s razor says that when two explanations fit the evidence equally well, prefer the one that needs fewer extra assumptions. It is named after William of Ockham, a 14th-century English friar. Scientists use it to choose between theories, and doctors use a version of it: "When you hear hoofbeats, think horses, not zebras." It is a guide for where to look first, not proof.',
    'Treating "simplest" as "always true." Sometimes the real answer is complicated. The razor only breaks ties between explanations that fit the facts equally well.',
    ['Your bike tire is flat in the morning. Explanation A: you ran over something sharp. Explanation B: someone snuck into your garage to let the air out. Which does Occam\'s razor favor, and why?', 'A. It needs no extra assumptions, like a secret visitor with a motive. Check the tire for a nail first.'],
    ['logic-burden', 'The person making the extra-assumption claim also carries the burden of proof.'],
    ['Occam\'s razor', 'Hanlon\'s razor'], 'sophies-world', 'philosophy:3'),
  'phil-trolley': d(
    'In the trolley problem, a runaway trolley will hit five people unless you pull a lever that sends it toward one person. Most people say pull. But in a second version, you could stop the trolley only by pushing a large person off a bridge, and most people say no, even though the numbers are the same. The puzzle, created by Philippa Foot, shows that our moral intuitions care about more than outcomes, like the difference between doing harm and allowing it.',
    'Thinking the point is to find the "right" answer. The real value is noticing why your answers change between versions.',
    ['Why do many people pull the lever but refuse to push the person, even though both save five lives?', 'Pushing uses a person as a tool and harms them directly. Pulling redirects a danger that already exists. Many people feel that difference matters, which is a Kantian intuition.'],
    ['phil-utilitarianism', 'Utilitarians say pull and push. Seeing where you disagree with them shows what else you value.'],
    ['Trolley problem', 'Philippa Foot'], 'justice', 'philosophy:36'),
  'phil-existentialism': d(
    'Existentialists like Jean-Paul Sartre and Simone de Beauvoir argued that people are not born with a fixed purpose the way a hammer is made for hammering. We exist first and then create who we are through our choices. Sartre called this "existence precedes essence." That is freeing, but it also means we cannot fully blame our nature or our situation for what we choose to do.',
    'Hearing "life has no built-in meaning" as "nothing matters." Existentialists meant the opposite: meaning matters so much that you have to build it yourself.',
    ['What would an existentialist say to "I\'m just not a reading person"?', 'That it is a choice dressed up as a fact. You are not fixed. You become a reader by choosing to read.'],
    ['phil-absurd', 'Camus\'s absurdism starts from the same place but answers it differently.'],
    ['Existentialism', 'Jean-Paul Sartre'], 'myth-sisyphus', 'philosophy:16'),
  'phil-theseus': d(
    'The ancient Greeks told of the hero Theseus\'s ship, kept in a harbor for centuries. As planks rotted, each was replaced, until no original wood remained. Is it the same ship? And if someone rebuilt the old planks into a second ship, which is the real one? The puzzle is about identity: what makes something, or someone, stay "the same" over time.',
    'Thinking there must be one obvious answer. Philosophers still disagree. The question is how we decide what counts.',
    ['Almost every cell in your body is replaced over the years. Are you the same person you were at age 5? Give one reason each way.', 'Yes: there is an unbroken chain of memories and growth. No: your body, beliefs and personality are almost all different. Both sides have a point.'],
    ['phil-cogito', 'Descartes looked for the one thing about the self that cannot be doubted: that it is thinking.'],
    ['Ship of Theseus', 'Personal identity'], 'sophies-world', 'philosophy:19'),
  'phil-cave': d(
    'In Plato\'s Republic, prisoners are chained in a cave facing a wall. They see only shadows of objects passing behind them, and they think the shadows are reality. One prisoner escapes, sees the sun and real objects, and returns to tell the others, who laugh at him. Plato was describing education: moving from comfortable appearances toward truth is hard, and people often resist it.',
    'Thinking only other people are in the cave. Plato\'s point is that everyone starts there.',
    ['What is one modern "shadow on the wall" people might mistake for reality?', 'Many answers work: a social media feed that shows only highlights, a filtered photo, or an algorithm that shows only what you already agree with.'],
    ['tech-feeds', 'A recommendation feed can work like the cave wall: it shows you a curated slice and it can feel like the whole world.'],
    ['Allegory of the cave', 'Republic (Plato)'], 'sophies-world', 'philosophy:4'),
  'phil-goldenmean': d(
    'Aristotle said a virtue is the healthy middle between two extremes. Courage sits between cowardice (too little) and recklessness (too much). Generosity sits between stinginess and wastefulness. The middle is not the same for everyone or every situation, so finding it takes practice and judgment, which Aristotle called practical wisdom.',
    'Treating the mean as "always be average" or "always compromise." Sometimes the right amount of anger, for example at an injustice, is a lot.',
    ['What are the two extremes on either side of confidence?', 'Too little: self-doubt or timidity. Too much: arrogance. Confidence is the middle.'],
    ['neuro-myelin', 'Aristotle said virtues grow through practice, like skills. Myelin is the physical side of that idea.'],
    ['Golden mean (philosophy)', 'Virtue ethics'], 'sophies-world', 'philosophy:38'),
  'phil-utilitarianism': d(
    'Utilitarianism, developed by Jeremy Bentham and John Stuart Mill, says the right action is the one that produces the most overall well-being for everyone affected. It is impartial: your happiness counts the same as a stranger\'s. It drives a lot of public policy and charity work. Critics point out that adding up happiness can seem to justify sacrificing one person for many.',
    'Thinking it means "do whatever makes you happy." Utilitarianism counts everyone\'s happiness equally, which often asks more of you, not less.',
    ['A utilitarian has $50. Spend it on a new game, or donate it to provide malaria nets? What would they likely say?', 'Donate. The nets can prevent serious illness for several people, which is far more total well-being than one game.'],
    ['phil-kant', 'Kant\'s duty-based ethics is the classic rival to utilitarianism.'],
    ['Utilitarianism', 'John Stuart Mill'], 'justice', 'philosophy:36'),
  'phil-kant': d(
    'Immanuel Kant argued that morality is about duty and reason, not results. His categorical imperative has two famous versions. First: only act in a way you could want everyone to act. Second: always treat people as ends in themselves, never merely as tools. That is why Kant said lying is wrong even with good intentions: if everyone lied whenever it helped, trust would collapse.',
    'Thinking Kant ignored feelings or consequences entirely. He thought they matter, but that they cannot be the foundation of right and wrong.',
    ['Is copying a friend\'s homework okay by Kant\'s first rule?', 'No. If everyone copied, homework would stop meaning anything and there would be nothing worth copying. The rule cannot be universal.'],
    ['phil-trolley', 'The "push" version of the trolley problem shows Kant\'s second rule at work.'],
    ['Categorical imperative', 'Immanuel Kant'], 'justice', 'philosophy:35'),
  'phil-cogito': d(
    'René Descartes wanted to find something he could be completely certain of. He doubted everything he could: his senses (they trick us), his body (dreams feel real), even math (maybe a demon deceives him). But one thing survived: even if he is doubting, he is thinking, and if he is thinking, he exists. "Cogito, ergo sum": I think, therefore I am.',
    'Taking it to mean "thinking makes you exist." Descartes meant that thinking proves you exist, at least to yourself.',
    ['Why can\'t you doubt that you exist, even in a dream?', 'Because doubting is itself thinking, and something has to be doing the thinking.'],
    ['phil-brainvat', 'The brain in a vat is a modern version of Descartes\'s deceiving demon.'],
    ['Cogito, ergo sum', 'René Descartes'], 'sophies-world', 'philosophy:5'),
  'phil-veil': d(
    'John Rawls asked: what rules would you choose for a society if you did not know who you would be in it? Rich or poor, healthy or sick, which background or talents. Behind this "veil of ignorance," people would likely protect basic freedoms and make sure the worst-off position is still decent, because it could be theirs. It is a thought experiment for testing whether a rule is fair.',
    'Treating it as a full blueprint for government. It is a tool for checking fairness, and people still disagree on what it implies.',
    ['Your team is splitting playing time and you don\'t yet know if you\'ll be a starter or a bench player. What rule would you choose?', 'Probably one that gives everyone some real playing time, because you might end up on the bench.'],
    ['phil-socialcontract', 'Rawls updated the social contract idea: fair rules are the ones people would agree to.'],
    ['Original position', 'John Rawls'], 'justice', 'philosophy:40'),
  'phil-mementomori': d(
    'Memento mori is Latin for "remember that you will die." Stoics like Seneca and Marcus Aurelius used it not to be gloomy, but to get clear on what matters. If time is limited, petty grudges and endless scrolling look different. Many traditions, from medieval art to Buddhist practice, use a similar reminder to bring focus and gratitude.',
    'Using it to feel anxious. The point is to see each day as valuable, not to fear the end.',
    ['How could memento mori change how you spend tonight?', 'For example: calling a grandparent, finishing something meaningful, or putting the phone down to be with people. It points you toward what you would regret skipping.'],
    ['phil-examined', 'Both ideas ask you to live on purpose instead of on autopilot.'],
    ['Memento mori', 'Seneca the Younger'], 'daily-stoic', 'philosophy:17'),
  'phil-amorfati': d(
    'Amor fati means "love of fate." Friedrich Nietzsche used it to describe wanting nothing to be different, not even the hard parts, because they made you who you are. The Stoics had a similar idea: a fire turns whatever you throw on it into more fire. Setbacks become fuel instead of excuses.',
    'Confusing it with giving up. Amor fati is about how you meet what has already happened, not about refusing to change the future.',
    ['You got cut from a team. What does amor fati look like here?', 'Treating it as part of your story: using it to train harder, try a different sport, or learn how you handle disappointment.'],
    ['neuro-growthmindset', 'A growth mindset sees setbacks as information, which is amor fati in practice.'],
    ['Amor fati', 'Friedrich Nietzsche'], 'daily-stoic', 'philosophy:46'),
  'phil-epicurus': d(
    'Epicurus taught that the goal of life is pleasure, but he meant something calm: freedom from pain and worry, good friends and simple food. He thought fancy pleasures often bring more trouble than they are worth. He also argued that death is nothing to fear, because when death is here, we are not.',
    'Thinking "epicurean" means luxury and partying. Epicurus lived on bread, water and friendship.',
    ['Which is more "Epicurean": a huge, expensive birthday party, or a simple dinner with your three closest friends?', 'The simple dinner. It brings real pleasure with little stress or cost.'],
    ['phil-hedonic', 'The hedonic treadmill explains why Epicurus was suspicious of chasing more and more.'],
    ['Epicureanism', 'Epicurus'], 'sophies-world', 'philosophy:17'),
  'phil-isought': d(
    'David Hume noticed that people often jump from facts about how things are to claims about how things should be, without explaining the step. "People have always done X" (is) does not by itself prove "people should do X" (ought). To get to an ought, you need a value in between. This gap is why facts alone rarely settle moral debates.',
    'Thinking facts don\'t matter to ethics. They matter a lot. They just need to be combined with a value to reach a conclusion.',
    ['"Most people eat meat, so eating meat is fine." What value is missing?', 'Something like "whatever most people do is fine," which is a separate claim that needs its own defense.'],
    ['logic-bandwagon', 'Appeal to popularity is a common way of jumping from "is" to "ought."'],
    ['Is–ought problem', 'David Hume'], 'sophies-world', 'philosophy:32'),
  'phil-freewill': d(
    'Determinism says every event, including every choice, is caused by earlier events, all the way back. If that is true, could you ever have chosen differently? Hard determinists say no, so free will is an illusion. Libertarians (in philosophy, not politics) say some choices are truly free. Compatibilists say free will just means acting on your own reasons without being forced, and that fits fine with determinism.',
    'Assuming science has settled it. It has not. This is still one of the most debated questions in philosophy.',
    ['Explain the compatibilist view in one sentence.', 'You act freely when your choice comes from your own wants and reasons, even if those were caused by earlier things.'],
    ['neuro-pfc', 'Neuroscience studies how the brain makes decisions, which feeds into the free will debate.'],
    ['Free will', 'Determinism'], 'sophies-world', 'philosophy:24'),
  'phil-socialcontract': d(
    'Social contract theory asks why we should obey governments at all. Thomas Hobbes said life without government would be chaos, so people agree to give up some freedom for safety. John Locke said government exists to protect natural rights, and people can replace one that fails. Jean-Jacques Rousseau focused on the "general will" of the people. These ideas shaped many modern constitutions.',
    'Thinking anyone literally signed a contract. It is a way to ask what would make authority fair and legitimate.',
    ['In your own words, what is the "deal" in the social contract?', 'People accept rules and give up some freedom, and in return the government protects their safety and rights.'],
    ['civ-billofrights', 'The Bill of Rights is a written version of Locke\'s idea that government must protect certain rights.'],
    ['Social contract', 'John Locke'], 'justice', 'philosophy:37'),
  'phil-absurd': d(
    'Albert Camus said life is "absurd": we look for meaning, and the universe does not answer. He rejected both giving up and leaping into comforting answers. Instead he pointed to Sisyphus, the Greek figure condemned to push a boulder uphill forever. Camus imagined him finding his own satisfaction in the effort itself: "One must imagine Sisyphus happy."',
    'Reading Camus as hopeless. His message is defiant: live fully and honestly, even without guaranteed meaning.',
    ['What would a Camus-style attitude look like during a boring practice drill you have done a hundred times?', 'Putting full effort and attention into it anyway, and finding satisfaction in doing it well, not in some outside reward.'],
    ['phil-existentialism', 'Existentialists and Camus both face a world without built-in meaning, with different answers.'],
    ['Absurdism', 'The Myth of Sisyphus'], 'myth-sisyphus', 'philosophy:16'),
  'phil-confucius': d(
    'Confucius taught in China about 2,500 years ago. He focused on character, respect and relationships: between parents and children, friends, leaders and citizens. Good people practice ren (kindness toward others) and li (respectful behavior), and they improve themselves through learning and reflection. His version of the golden rule: "Do not do to others what you would not want done to you."',
    'Thinking it is only about obedience. Confucius also said leaders must earn respect by being good examples.',
    ['How does Confucius\'s golden rule differ from the version "Do to others what you would have them do to you"?', 'His is phrased as what not to do. It focuses on avoiding harm rather than on actively doing good.'],
    ['phil-goldenmean', 'Like Aristotle, Confucius thought character is built by practice and good habits.'],
    ['Confucius', 'Analects'], 'sophies-world'),
  'phil-wuwei': d(
    'Wu wei is a Taoist idea, often translated as "effortless action" or "non-forcing." It does not mean doing nothing. It means acting in harmony with how things naturally flow, like water that goes around a rock instead of fighting it. Athletes and musicians describe something similar when skill becomes so practiced that it feels automatic.',
    'Using it as an excuse to be lazy. Effortless action usually comes after a lot of effortful practice.',
    ['When have you felt something like wu wei?', 'Any moment when a skill just flowed: skating, a good shot, playing a song, writing when the words came easily.'],
    ['neuro-cerebellum', 'Practiced movements feel effortless partly because the cerebellum takes over the fine-tuning.'],
    ['Wu wei', 'Taoism'], 'sophies-world'),
  'phil-brainvat': d(
    'Imagine your brain kept alive in a vat, wired to a computer that feeds it perfectly realistic experiences. How could you tell that is not happening right now? This modern version of Descartes\'s doubt asks how we know anything about the outside world. Most philosophers do not think we are in a vat, but explaining exactly how we know it is surprisingly hard.',
    'Thinking it is a scientific claim. It is a test of how good our reasons for knowledge really are.',
    ['Can you prove you are not a brain in a vat? Why is it hard?', 'Any evidence you check would also be fed to you by the computer, so it could not tell the difference.'],
    ['phil-cogito', 'Descartes found that even total doubt leaves one certainty: something is thinking.'],
    ['Brain in a vat', 'Philosophical skepticism'], 'sophies-world', 'philosophy:5'),
  'phil-zeno': d(
    'Zeno of Elea argued that motion is impossible. To cross a room you must first go halfway, then half of what is left, and so on forever, so you never arrive. Mathematicians later explained the trick: an infinite number of shrinking steps can add up to a finite total. 1/2 + 1/4 + 1/8 + … equals exactly 1. The paradox helped spark ideas that led to calculus.',
    'Thinking the paradox is silly. It puzzled smart people for 2,000 years and pushed math forward.',
    ['What do 1/2 + 1/4 + 1/8 + 1/16 + … add up to?', 'Exactly 1. Each step covers half of the remaining gap, and the gap shrinks to zero.'],
    ['phil-socratic', 'Zeno, like Socrates, used arguments to show that "obvious" ideas need careful thinking.'],
    ['Zeno\'s paradoxes', 'Series (mathematics)'], 'joy-of-x'),
  'phil-examined': d(
    'At his trial, Socrates said "the unexamined life is not worth living." He meant that thinking about your beliefs, values and choices is what makes a life truly yours. Without reflection, people follow habits and crowds by default. Examining your life does not require a classroom. Journaling, honest talks and asking "why do I do this?" all count.',
    'Making it about judging yourself harshly. Examining your life is curiosity, not criticism.',
    ['Pick one habit you have. Ask "why?" three times. What do you find?', 'Any honest answer works. The point is to reach a reason you either want to keep or decide to change.'],
    ['phil-socratic', 'Socrates examined his own life using the same questions he asked others.'],
    ['Apology (Plato)', 'Socrates'], 'sophies-world', 'philosophy:1'),
  'phil-pascal': d(
    'Blaise Pascal, a mathematician, argued about belief in God like a bet. If God exists and you believe, you gain infinitely. If God does not exist, you lose little. So, he argued, belief is the smart wager. Critics ask which god to bet on and whether belief chosen for rewards is real belief. The argument is also an early example of expected value in decision-making.',
    'Thinking it proves God exists. Pascal was arguing about a wise choice under uncertainty, not giving a proof.',
    ['What is one common objection to Pascal\'s wager?', 'For example: there are many possible gods, so you cannot simply bet on one; or belief chosen for a reward may not be sincere.'],
    ['logic-burden', 'Pascal sidesteps proof and argues about the smartest bet. Burden of proof asks who has to provide evidence in the first place.'],
    ['Pascal\'s wager', 'Expected value'], 'sophies-world', 'philosophy:15'),
  'phil-hedonic': d(
    'The hedonic treadmill is the finding that people tend to return to a fairly stable level of happiness after good or bad events. A new phone or a raise feels great, then normal. Researchers think this adaptation protects us from extreme highs and lows. Things that resist it include strong relationships, gratitude, meaningful work and experiences shared with others.',
    'Concluding nothing can make you happier. Some habits, like gratitude and connection, keep giving.',
    ['Why might buying a new pair of shoes feel exciting for only a week?', 'Because you adapt to it: the new thing becomes your new normal.'],
    ['phil-epicurus', 'Epicurus warned against chasing ever-bigger pleasures for this reason.'],
    ['Hedonic treadmill', 'Positive psychology'], 'daily-stoic', 'economics:35'),
};
