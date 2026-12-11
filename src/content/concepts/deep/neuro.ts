import type { Deep } from '../types';

const d = (explain: string, mistake: string, practice: [string, string], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice: { q: practice[0], a: practice[1] }, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const NEURO_DEEP: Record<string, Deep> = {
  'neuro-dopamine': d(
    'Dopamine is a chemical messenger that helps drive motivation. It is less about the pleasure of having something and more about the wanting and chasing. Dopamine neurons fire most when a reward is unexpected or uncertain, and they learn to fire at the cues that predict rewards. That is useful for learning, and it is also why notifications and games can pull so hard.',
    'Calling dopamine "the pleasure chemical." It\'s more about anticipation and motivation than enjoyment itself.',
    ['Why might checking for a text feel more exciting than actually reading a boring one?', 'Dopamine spikes most for the possibility of a reward. The checking is the uncertain part; the boring text is the letdown.'],
    ['pers-variable', 'Variable rewards are designed around how dopamine responds to uncertainty.'],
    ['Dopamine', 'Reward system'], 'brain-story', 'psychology:3'),
  'neuro-plasticity': d(
    'Neuroplasticity is the brain\'s ability to change its connections with experience. When you practice something, the neurons involved strengthen their links, and unused links weaken. Plasticity is especially strong in childhood and the teen years, but it continues all through life. It is how people learn languages, recover after injuries, and get better at anything.',
    'Thinking your abilities are fixed after a certain age. Learning gets slower, but the brain keeps changing.',
    ['What two things make the brain change the most during learning?', 'Repetition over time and focused attention. Practicing with effort strengthens the connections you use.'],
    ['neuro-myelin', 'Myelin is one of the physical ways practice makes brain signals faster.'],
    ['Neuroplasticity', 'Synaptic plasticity'], 'brain-story', 'psychology:4'),
  'neuro-sleepmemory': d(
    'During sleep, the brain replays the day\'s experiences and moves important memories from the hippocampus into long-term storage in the cortex. Deep sleep seems to help facts stick, and dream-filled REM sleep seems to help with skills and connecting ideas. Teens need about 8 to 10 hours. Studying late and sleeping little often means learning less, not more.',
    'Pulling an all-nighter before a test. You\'ll have more time but remember less.',
    ['You have a test tomorrow. Is it better to study until 2 a.m. or study until 10 and sleep?', 'Study until 10 and sleep. Sleep is when the brain locks in what you studied.'],
    ['neuro-circadian', 'Your body clock decides when sleep comes easily, which affects how much memory-saving sleep you get.'],
    ['Sleep and memory', 'Memory consolidation'], 'make-it-stick', 'psychology:9'),
  'neuro-amygdala': d(
    'The amygdala is a pair of almond-shaped clusters deep in the brain that act like a smoke detector. It reacts to possible threats in a fraction of a second, triggering the fight-or-flight response before your thinking brain has caught up. That speed saves lives in real danger, but it also fires during arguments, tests or embarrassing moments.',
    'Thinking the first angry or scared reaction is the "real you." It\'s an alarm. You can choose what to do after it goes off.',
    ['Someone says something rude and you feel instantly furious. What helps the thinking brain catch up?', 'Pause before reacting: a few slow breaths, or naming the feeling ("I\'m angry"). Both give the prefrontal cortex time to join in.'],
    ['neuro-naming', 'Naming a feeling is one of the fastest ways to calm the amygdala.'],
    ['Amygdala', 'Fight-or-flight response'], 'brain-story', 'psychology:25'),
  'neuro-habitloop': d(
    'Habits follow a loop: a cue (a time, place or feeling), a routine (the behavior) and a reward. After enough repetitions, the brain links cue to routine automatically, using deep structures called the basal ganglia. That frees up attention, which is why habits feel effortless. To change a habit, keep the cue and the reward but swap the routine in the middle.',
    'Trying to delete a habit with willpower alone. It\'s easier to replace the routine than to erase the loop.',
    ['You grab your phone every time you feel bored (cue) and scroll (routine) for a quick hit of something new (reward). What could you swap in?', 'Keep the cue and reward, change the routine: read a page of a book, do 10 push-ups, or text a friend. Something that still gives a small reward.'],
    ['neuro-hebb', 'Habits form because neurons that fire together, wire together.'],
    ['Habit', 'Operant conditioning'], 'power-of-habit', 'psychology:11'),
  'neuro-pfc': d(
    'The prefrontal cortex sits right behind your forehead. It handles executive functions: planning, focusing, resisting impulses, and thinking about consequences. It is one of the last brain areas to fully mature, usually in the mid-20s. It also gets tired: stress, hunger and lack of sleep weaken its control.',
    'Thinking self-control is a fixed trait. It depends a lot on sleep, stress and setting up your environment.',
    ['Why is it harder to resist junk food when you are tired?', 'Fatigue weakens the prefrontal cortex, which handles self-control, so impulses win more easily.'],
    ['neuro-teenbrain', 'The teenage brain is still finishing the prefrontal cortex while the reward system is fully online.'],
    ['Prefrontal cortex', 'Executive functions'], 'brain-story', 'psychology:4'),
  'neuro-myelin': d(
    'Myelin is a fatty layer that wraps the long fibers of nerve cells, like insulation on a wire. More myelin lets signals travel much faster and more precisely. Practice seems to add myelin to the circuits you use. That is part of why skills get smoother and more automatic with repetition, and why focused practice beats mindless repetition.',
    'Thinking any practice counts the same. Focused, slightly-hard practice builds skill faster than going through the motions.',
    ['Why does a new skating move feel clumsy at first and automatic months later?', 'Repeated practice strengthens and insulates the circuits for that move, so signals travel faster and more reliably.'],
    ['neuro-cerebellum', 'The cerebellum fine-tunes movements while myelin speeds up the circuits.'],
    ['Myelin', 'Practice (learning method)'], 'mindset', 'psychology:3'),
  'neuro-hippocampus': d(
    'The hippocampus is a curved structure deep in each side of the brain. It is essential for forming new memories of facts and events, and for mapping places. People with hippocampus damage can remember their childhood but cannot form new memories. London taxi drivers, who memorize thousands of streets, have been found to have a larger part of the hippocampus.',
    'Thinking memories are stored in the hippocampus forever. It helps form them, then they are gradually stored across the cortex.',
    ['Why might walking through a familiar house help you remember a list?', 'The hippocampus links memories with places. Attaching items to locations gives memory a map to follow.'],
    ['fun-palace', 'The memory palace uses the hippocampus\'s skill with places.'],
    ['Hippocampus', 'Spatial memory'], 'brain-story', 'psychology:13'),
  'neuro-spacing': d(
    'In the 1880s, Hermann Ebbinghaus measured how fast he forgot nonsense syllables and drew the "forgetting curve." He found that reviewing just as you start to forget makes the memory last longer each time. Spreading study across days beats one long session, even with the same total time. It is one of the best-proven findings in learning science.',
    'Cramming because it feels productive. It helps tomorrow, then fades quickly.',
    ['You have 60 minutes to study vocab for a test in a week. What\'s the best plan?', 'Four 15-minute sessions spread across the week, not one hour the night before.'],
    ['neuro-retrieval', 'Spacing works best combined with testing yourself.'],
    ['Spacing effect', 'Forgetting curve'], 'make-it-stick', 'psychology:14'),
  'neuro-retrieval': d(
    'Retrieval practice means pulling information out of memory, like answering questions without looking. Each time you recall something, the memory gets stronger and easier to find next time. Rereading notes feels productive because the material looks familiar, but recognition is not recall. Flashcards, practice tests and explaining from memory all work.',
    'Judging your learning by how familiar the notes feel. Familiar is not the same as remembered.',
    ['Rewrite "reread chapter 5" as a retrieval practice task.', 'For example: close the book and write down everything you remember from chapter 5, then check what you missed.'],
    ['tech-prompting', 'Using AI to quiz yourself is retrieval practice. Using it to write answers for you skips it.'],
    ['Testing effect', 'Desirable difficulty'], 'make-it-stick', 'psychology:14'),
  'neuro-stress': d(
    'Stress triggers adrenaline and cortisol, which raise heart rate, release energy and sharpen focus. In short bursts that helps you perform, like before a game. Constant stress is different: long-term high cortisol can disturb sleep, memory and health. Research suggests that seeing your stress response as fuel ("my body is getting ready") can improve performance.',
    'Treating all stress as bad. Some stress before a challenge is normal and useful.',
    ['Your heart pounds before a big game. What could you tell yourself instead of "I\'m so nervous"?', 'Something like "My body is getting ready to compete." The same feeling becomes fuel.'],
    ['neuro-naming', 'Labeling stress accurately helps you respond to it instead of being swept up.'],
    ['Cortisol', 'Stress (biology)'], 'brain-story', 'psychology:26'),
  'neuro-exercise': d(
    'Exercise increases blood flow to the brain and triggers BDNF, a protein that helps neurons grow and connect, especially in the hippocampus. Regular activity is linked to better memory, focus and mood. Even a short burst of exercise before studying can help attention afterward.',
    'Thinking exercise and studying compete for time. A little exercise can make study time more effective.',
    ['Name one easy way to add exercise before homework.', 'A 10-minute walk, a quick bike ride, or a few minutes of jumping jacks or stickhandling.'],
    ['neuro-hippocampus', 'BDNF from exercise helps the hippocampus, which forms new memories.'],
    ['Brain-derived neurotrophic factor', 'Neurobiological effects of physical exercise'], 'brain-story', 'psychology:26'),
  'neuro-multitask': d(
    'For tasks that need thinking, the brain does not truly multitask. It switches quickly between tasks, and each switch costs time and focus. Researchers call this the switch cost. Texting while doing homework makes the homework take longer and come out worse, even though it feels like you are doing both.',
    'Believing you are "good at multitasking." Studies find heavy multitaskers are often worse at filtering distractions.',
    ['Homework takes 60 minutes with your phone nearby and 40 without it. Why?', 'Every check is a task switch with a restart cost, and attention leaks to the phone even when you don\'t touch it.'],
    ['neuro-attention', 'Attention is a limited resource, so splitting it has a price.'],
    ['Human multitasking', 'Task switching (psychology)'], 'stolen-focus', 'psychology:8'),
  'neuro-teenbrain': d(
    'During adolescence, the brain\'s reward system becomes very sensitive while the prefrontal cortex, which handles self-control and planning, is still maturing. That mismatch makes new experiences, friends and risks feel especially exciting. It is not a flaw. It helps teens explore and become independent. It also means the setting and the people around you matter a lot.',
    'Thinking teens can\'t make good decisions. They can, especially when calm. It\'s in heated, social moments that the gap shows most.',
    ['Why might a teen make a riskier choice with friends watching than alone?', 'Peers boost the reward system\'s response, and the self-control system isn\'t fully mature yet, so excitement wins more easily.'],
    ['neuro-pfc', 'The prefrontal cortex is the part still finishing up in the teen years.'],
    ['Adolescence', 'Prefrontal cortex'], 'brain-story', 'psychology:20'),
  'neuro-hebb': d(
    'In 1949, psychologist Donald Hebb proposed that when one neuron repeatedly helps fire another, the connection between them strengthens. It is often summed up as "neurons that fire together, wire together." This is why practice builds skills and why linking a new habit to an old one (habit stacking) works.',
    'Thinking it only applies to good habits. Bad associations wire together the same way.',
    ['How could you use "fire together, wire together" to build a reading habit?', 'Read at the same time and place every day, or right after something you already do (like brushing your teeth), so the two link up.'],
    ['neuro-habitloop', 'The habit loop is Hebbian learning in everyday life.'],
    ['Hebbian theory', 'Donald O. Hebb'], 'power-of-habit', 'psychology:13'),
  'neuro-placebo': d(
    'A placebo is a treatment with no active ingredient, like a sugar pill. Yet people often feel better after taking one, because expectations change how the brain processes things like pain and fatigue. That is why good medical trials compare a real treatment against a placebo, with neither patients nor doctors knowing who got which (double-blind).',
    'Thinking a placebo can cure anything. It mostly affects how symptoms feel, not things like infections or broken bones.',
    ['Why do drug trials use a placebo group?', 'To separate the drug\'s real effect from the effect of simply expecting to get better.'],
    ['logic-correlation', 'Placebo groups are how science separates real causes from coincidences.'],
    ['Placebo', 'Blinded experiment'], 'brain-story', 'statistics:9'),
  'neuro-cerebellum': d(
    'The cerebellum sits at the back of the brain, under the larger cortex. It makes up about 10% of the brain\'s size but holds more than half its neurons. It compares the movement you intended with the one you made and corrects the difference, which smooths out timing, balance and coordination. It is central to learning motor skills like skating or typing.',
    'Thinking smooth movement comes from muscles alone. It\'s constant fine-tuning by the brain.',
    ['Why does a new skill like juggling feel jerky at first?', 'The cerebellum hasn\'t learned the timing yet. With practice it predicts and corrects better, and the motion smooths out.'],
    ['fun-juggle', 'Juggling is a great way to watch your cerebellum learn.'],
    ['Cerebellum', 'Motor learning'], 'brain-story', 'psychology:4'),
  'neuro-visualization': d(
    'Mental rehearsal means imagining yourself performing a skill in detail: the movements, the sounds, the feel. Brain imaging shows that imagining a movement activates many of the same areas as doing it. Many athletes, musicians and surgeons use it. It works best alongside real practice, not instead of it.',
    'Imagining only the perfect outcome. It helps more to rehearse the actual steps, including how you\'d handle mistakes.',
    ['Describe a 30-second mental rehearsal for a penalty shot.', 'Picture the walk up, your grip, the defender, the exact move, the release and the follow-through, at real speed and from your own eyes.'],
    ['neuro-hebb', 'Rehearsing in your head fires the same circuits, helping them wire together.'],
    ['Motor imagery', 'Sport psychology'], 'brain-story'),
  'neuro-caffeine': d(
    'While you are awake, a chemical called adenosine builds up and creates "sleep pressure." Caffeine fits into adenosine\'s receptors and blocks the signal, so you feel more alert. The adenosine is still there, though, which is why you can crash later. Caffeine stays in the body for hours, so an afternoon energy drink can quietly wreck that night\'s sleep.',
    'Thinking caffeine gives you energy. It hides tiredness; it doesn\'t replace sleep.',
    ['Why might a 4 p.m. energy drink make it hard to fall asleep at 10?', 'Caffeine takes hours to clear, so much of it is still blocking adenosine at bedtime.'],
    ['neuro-circadian', 'Caffeine and your body clock both affect when you feel sleepy.'],
    ['Caffeine', 'Adenosine'], 'brain-story', 'psychology:10'),
  'neuro-circadian': d(
    'Your circadian rhythm is a roughly 24-hour internal clock controlled by a small brain area that responds to light. Bright morning light sets the clock; darkness in the evening triggers the release of melatonin, the sleep hormone. In the teen years the clock naturally shifts later, which is one reason early mornings feel brutal.',
    'Using bright screens late at night and wondering why sleep comes late. Evening light pushes your clock later.',
    ['What\'s one thing you could do tomorrow morning to help you fall asleep earlier at night?', 'Get bright daylight soon after waking, like eating breakfast by a window or walking outside.'],
    ['neuro-sleepmemory', 'A steady clock means better sleep, which means better memory.'],
    ['Circadian rhythm', 'Melatonin'], 'brain-story', 'psychology:9'),
  'neuro-tenpercent': d(
    'The idea that we only use 10% of our brains is a myth. Brain scans show activity throughout the brain over a day, and damage to almost any area causes some kind of problem. The brain is also expensive: about 2% of body weight but around 20% of its energy. Evolution would not keep a big organ that mostly sits idle.',
    'Believing products or tricks that promise to "unlock" the rest of your brain.',
    ['Give one piece of evidence against the 10% myth.', 'Brain scans show activity across the whole brain, or: damage to almost any part of the brain causes problems.'],
    ['neuro-plasticity', 'You can\'t unlock unused brain, but you can strengthen it by learning.'],
    ['Ten percent of the brain myth', 'Neuroimaging'], 'brain-story', 'psychology:4'),
  'neuro-concussion': d(
    'A concussion is a brain injury caused when a blow or jolt makes the brain move inside the skull. Symptoms can include headache, dizziness, confusion, nausea, light sensitivity or just feeling "off," and they may not show up right away. You do not need to be knocked out to have one. Rest and a gradual, supervised return to play matter, because a second hit before healing can be much worse.',
    'Playing through it. "Shaking it off" can turn a mild injury into a serious one.',
    ['A teammate takes a hard hit and says they feel foggy but want to keep playing. What should happen?', 'They should stop playing and tell a coach or trainer right away to get checked. When in doubt, sit out.'],
    ['neuro-pfc', 'The front of the brain, including the prefrontal cortex, is especially vulnerable in hits.'],
    ['Concussion', 'Second-impact syndrome'], 'brain-story'),
  'neuro-workingmemory': d(
    'Working memory is the mental workspace that holds information for a few seconds while you use it, like a phone number you are about to dial. It is very limited, about 4 chunks at a time for most people. Chunking, grouping items into meaningful units, lets you fit more. Writing things down frees up working memory for actual thinking.',
    'Trying to hold everything in your head. Write it down, then think.',
    ['How would you chunk the number 1-9-4-1-1-2-0-7?', 'Group it into meaningful pieces, like 1941 and 12-07, or 194-112-07. Fewer chunks are easier to hold.'],
    ['neuro-multitask', 'Switching tasks forces working memory to reload, which is part of the switch cost.'],
    ['Working memory', 'Chunking (psychology)'], 'make-it-stick', 'psychology:13'),
  'neuro-naming': d(
    'Putting feelings into words, called affect labeling, calms the brain\'s alarm system. In brain-scan studies, saying "I feel angry" lowered activity in the amygdala and raised it in parts of the prefrontal cortex. Being specific helps more than "I feel bad": frustrated, embarrassed, lonely and nervous each point to different needs.',
    'Thinking naming a feeling makes it bigger. Usually it does the opposite.',
    ['Replace "I feel bad" with three more specific words for different situations.', 'For example: disappointed, left out, overwhelmed, nervous, embarrassed or frustrated.'],
    ['neuro-amygdala', 'Naming a feeling quiets the amygdala.'],
    ['Affect labeling', 'Emotional self-regulation'], 'brain-story', 'psychology:25'),
  'neuro-attention': d(
    'Your senses take in far more than your brain can process, so attention filters. Whatever you focus on gets processed deeply; much of the rest barely registers. In a famous study, about half of viewers counting basketball passes completely missed a person in a gorilla suit walking through the scene. This is called inattentional blindness.',
    'Assuming you would notice anything important. Focus hides things.',
    ['Why might a driver focused on their phone not "see" a stop sign that was in plain view?', 'Their attention was on the phone, so the sign never got fully processed. Looking is not the same as seeing.'],
    ['neuro-multitask', 'Splitting attention between tasks makes this blindness worse.'],
    ['Inattentional blindness', 'Attention'], 'stolen-focus', 'psychology:8'),
  'neuro-growthmindset': d(
    'Psychologist Carol Dweck describes two mindsets. With a fixed mindset, people see ability as something you either have or don\'t, so mistakes feel like proof of a limit. With a growth mindset, people see ability as something that improves with effort, good strategies and help, so mistakes become information. Research on how big the effect is continues, but the idea fits what we know about plasticity.',
    'Thinking growth mindset means "just try harder." It means effort plus better strategies plus asking for help.',
    ['Rewrite "I\'m bad at math" with a growth mindset.', 'For example: "I\'m not good at this kind of problem yet. I\'ll try a different method and ask for help."'],
    ['neuro-plasticity', 'Neuroplasticity is the brain science behind a growth mindset.'],
    ['Carol Dweck', 'Neuroplasticity'], 'mindset', 'psychology:17'),
};
