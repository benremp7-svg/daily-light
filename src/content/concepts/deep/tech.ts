import type { Deep } from '../types';

const d = (explain: string, mistake: string, practice: [string, string], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice: { q: practice[0], a: practice[1] }, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const TECH_DEEP: Record<string, Deep> = {
  'tech-agi': d(
    'Most AI today is "narrow": very good at specific tasks like recognizing faces, translating or writing text, but not a general mind. Artificial general intelligence (AGI) usually means a system that could learn and do almost any intellectual task a person can. There is no single agreed definition, and experts strongly disagree about when, or whether, it will arrive.',
    'Assuming a chatbot that sounds smart understands the world like a person does. Sounding human is not the same as general intelligence.',
    ['Is a chess program that beats every human an example of AGI? Why or why not?', 'No. It is narrow AI: superhuman at chess, but it can\'t do unrelated tasks like cooking advice or driving.'],
    ['tech-llm', 'Large language models are the technology that made AGI a mainstream debate.'],
    ['Artificial general intelligence', 'Weak artificial intelligence'], 'look-like-thing', 'ai:1'),
  'tech-learn': d(
    'Most modern AI learns from examples instead of following hand-written rules. In supervised learning, a model sees millions of examples with the right answers (this photo is a cat) and adjusts its internal numbers a tiny bit each time it is wrong. After enough rounds, it gets good at the pattern. It learns whatever is in the data, including mistakes and biases.',
    'Thinking AI "knows" facts the way you do. It learns statistical patterns from its training data.',
    ['A model trained only on photos of dogs in parks sees a dog on a beach and gets confused. What went wrong?', 'Its training data was too narrow. It may have learned "grass" as part of "dog." More varied examples help.'],
    ['tech-aibias', 'Learning from data is exactly how bias gets into AI.'],
    ['Machine learning', 'Supervised learning'], 'look-like-thing', 'ai:2'),
  'tech-llm': d(
    'A large language model (LLM) is trained on huge amounts of text to predict the next small chunk of text, called a token. Doing that well at enormous scale turns out to produce systems that can answer questions, summarize, translate and write code. Under the hood it is still prediction, which is why LLMs can be fluent and wrong at the same time.',
    'Treating an LLM like a search engine with guaranteed facts. It generates likely text; it doesn\'t look things up unless it\'s connected to a tool that does.',
    ['Why can an AI chatbot write a confident answer that is completely made up?', 'It\'s generating text that sounds likely, not checking facts, so a wrong answer can still sound right.'],
    ['tech-hallucination', 'Prediction without checking is what causes hallucinations.'],
    ['Large language model', 'Generative artificial intelligence'], 'look-like-thing', 'ai:7'),
  'tech-hallucination': d(
    'An AI "hallucination" is when a model states something false as if it were true: a fake quote, a citation that doesn\'t exist, a wrong date. It happens because language models generate likely-sounding text rather than retrieving verified facts. Hallucinations are less common in newer systems and with tools like web search, but they still happen, especially with specific details.',
    'Trusting AI most when it sounds most confident. Confidence and accuracy aren\'t linked.',
    ['An AI gives you a quote and a source for your history paper. What should you do before using it?', 'Look up the source yourself and find the exact quote in it. If you can\'t find it, don\'t use it.'],
    ['logic-confirmation', 'We\'re most likely to skip checking when the answer is what we hoped for.'],
    ['Hallucination (artificial intelligence)', 'Fact-checking'], 'look-like-thing', 'navdigital:2'),
  'tech-algorithm': d(
    'An algorithm is a precise, step-by-step set of instructions for solving a problem. A recipe is an everyday algorithm. Computer scientists care about how fast algorithms are: finding a name in a sorted list of a million by checking one by one could take a million steps, while binary search (open in the middle, discard half, repeat) takes about 20.',
    'Thinking "the algorithm" is a mysterious being. It is instructions written by people, often with goals set by a company.',
    ['Using binary search, about how many guesses does it take to find a number from 1 to 1,000?', 'About 10, because each guess cuts the range in half (2¹⁰ = 1,024).'],
    ['tech-search', 'Search engines combine many algorithms to rank pages.'],
    ['Algorithm', 'Binary search'], 'algorithms-live', 'compsci:13'),
  'tech-feeds': d(
    'Recommendation algorithms decide what shows up in your feed. They learn from what you watch, like, skip and how long you linger, then predict what will keep you engaged. That can surface great stuff, but "engaging" is not the same as "good for you": outrage, drama and endless novelty often score well. Your feed is a mirror of your past behavior, tuned by the company\'s goals.',
    'Thinking your feed shows what\'s popular or important. It shows what\'s predicted to keep you watching.',
    ['Name one way to teach a feed to show you better content.', 'Use "not interested," unfollow accounts that make you feel worse, follow ones you learn from, and avoid lingering on rage-bait.'],
    ['pers-variable', 'Feeds hook you with unpredictable rewards.'],
    ['Recommender system', 'Attention economy'], 'stolen-focus', 'ai:15'),
  'tech-compound': d(
    'Compound interest means you earn interest on your interest. In year one, $100 at 10% becomes $110. In year two, you earn 10% of $110, not just of $100. That snowball is slow at first and powerful later, which is why starting early matters more than starting big. It works against you with debt the same way.',
    'Underestimating time. Waiting 10 years to start can cost more than saving twice as much later.',
    ['$100 grows at 10% a year, compounded yearly. How much after 2 years?', '$121. Year one: $110. Year two: $110 + $11.'],
    ['math-rule72', 'The rule of 72 is the shortcut for compound growth.'],
    ['Compound interest', 'Exponential growth'], 'psychology-money', 'economics:11'),
  'tech-internet': d(
    'The internet is a network of networks. When you load a page, your data is chopped into small packets, each labeled with where it is going. Routers pass the packets along, often by different paths, and your device puts them back together. Shared rules called protocols (like TCP/IP) make it work across billions of devices made by different companies.',
    'Thinking the internet is "in the air" or "in the cloud." It mostly runs through physical cables, including huge cables under the ocean.',
    ['Why does breaking data into packets help?', 'Packets can take different routes around traffic or broken links, and only lost pieces need to be resent.'],
    ['tech-dns', 'DNS turns website names into the addresses packets need.'],
    ['Internet', 'Internet protocol suite'], 'code-petzold', 'compsci:29'),
  'tech-dns': d(
    'Computers find each other using numeric IP addresses, but people remember names like wikipedia.org. The Domain Name System (DNS) translates names into addresses, like a giant phone book spread across servers worldwide. Your device asks a DNS server, gets the address and connects. Results are cached so repeat lookups are fast.',
    'Thinking a website\'s name is its address. The name points to an address, which can change behind the scenes.',
    ['What does DNS do when you type a website name?', 'It looks up the website\'s IP address so your device knows where to send the request.'],
    ['tech-internet', 'DNS is the first step before packets can travel.'],
    ['Domain Name System', 'IP address'], 'code-petzold', 'compsci:29'),
  'tech-encryption': d(
    'Encryption scrambles information so only someone with the right key can read it. The Caesar cipher shifts every letter by a fixed amount, which is easy to break. Modern encryption uses math so hard to reverse that even powerful computers can\'t crack it in practice. It protects your messages, passwords and payments.',
    'Thinking encryption means nobody can see anything. It protects the content, but often not who you talked to or when.',
    ['Decode this Caesar cipher (shift of 3): "KHOOR".', 'HELLO. Shift each letter back by 3.'],
    ['tech-publickey', 'Public-key cryptography solves the problem of sharing a secret key with a stranger.'],
    ['Encryption', 'Caesar cipher'], 'code-book', 'compsci:33'),
  'tech-publickey': d(
    'Public-key cryptography uses a pair of keys: a public key anyone can use to lock (encrypt) a message, and a private key only the owner has to unlock it. That solves a big old problem: how to communicate securely with someone you have never met. It powers HTTPS (the lock icon in your browser), secure messaging and digital signatures.',
    'Thinking the lock icon means a site is trustworthy. It means the connection is encrypted, not that the owner is honest.',
    ['If someone has your public key, can they read messages sent to you?', 'No. They can lock messages for you, but only your private key unlocks them.'],
    ['tech-phishing', 'Scam sites can have the lock icon too, so check the address.'],
    ['Public-key cryptography', 'HTTPS'], 'code-book', 'compsci:33'),
  'tech-passwords': d(
    'Long passwords are much harder to crack than short complicated ones, because each extra character multiplies the possibilities. A few random words strung together are strong and easy to remember. Using a different password for each account stops one leak from unlocking everything, and a password manager makes that practical. Two-factor authentication (2FA) adds a second check, like a code.',
    'Reusing one password everywhere. When one site leaks, attackers try it on all your other accounts.',
    ['Which is stronger: "P@ss1!" or "river-pencil-orbit-cactus"? Why?', 'The four random words. Length adds far more possibilities than a few symbols.'],
    ['tech-phishing', '2FA helps even if a phishing page steals your password.'],
    ['Multi-factor authentication', 'Password manager'], 'code-book', 'compsci:31'),
  'tech-phishing': d(
    'Phishing is a scam message that pretends to be from someone you trust, a bank, a game, a school or a friend, to get you to click a link, enter a password or send money. It usually adds urgency or fear. The best defense is to go to the real site or app yourself instead of using the message\'s link, and to be suspicious of unexpected requests.',
    'Thinking only careless people fall for it. Good phishing is convincing. Checking is a habit, not a skill level.',
    ['A text says your game account will be deleted in 1 hour unless you log in at the link. What are the red flags?', 'Urgency, a threat, and a link to log in. Open the game or its official site yourself instead.'],
    ['pers-fearappeal', 'Phishing runs on fear appeals.'],
    ['Phishing', 'Social engineering (security)'], 'code-book', 'compsci:32'),
  'tech-binary': d(
    'Computers store everything as bits, 1s and 0s, because electronics can reliably tell "on" from "off." Binary is a number system with only two digits, where each place is worth double the one to its right: 1, 2, 4, 8, 16 and so on. Eight bits make a byte, which can hold 256 different values, enough for one letter or a shade of color.',
    'Thinking binary is a code only computers understand. It\'s just counting with two digits instead of ten.',
    ['What is 1011 in binary as a regular number?', '11: 8 + 0 + 2 + 1.'],
    ['tech-moore', 'Moore\'s law is about cramming more of these on/off switches onto chips.'],
    ['Binary number', 'Byte'], 'code-petzold', 'compsci:4'),
  'tech-moore': d(
    'In 1965, Gordon Moore noticed that the number of transistors on a chip was doubling regularly, later stated as about every two years. That steady doubling made computers dramatically faster, cheaper and smaller for decades. It is an observation about industry progress, not a law of physics, and it has slowed as transistors approach the size of atoms.',
    'Thinking it was a law of nature. It was a trend driven by engineering and investment.',
    ['If a chip has 1 billion transistors and the count doubles every two years, about how many will a chip have in 6 years?', 'About 8 billion: 2, then 4, then 8.'],
    ['tech-compound', 'Moore\'s law is exponential growth, like compound interest.'],
    ['Moore\'s law', 'Transistor'], 'code-petzold', 'compsci:17'),
  'tech-cloud': d(
    '"The cloud" means using computers that belong to someone else, accessed over the internet. Your photos, email and apps often live in huge data centers full of servers. That lets you reach your stuff from any device and lets companies scale up quickly. It also means your data depends on that company\'s security, policies and staying in business.',
    'Thinking cloud data is floating nowhere. It\'s on physical machines in specific buildings.',
    ['Name one advantage and one risk of keeping your photos only in the cloud.', 'Advantage: you can reach them from any device and they survive a lost phone. Risk: you depend on the company and your account staying safe.'],
    ['tech-internet', 'The cloud is only as reachable as your internet connection.'],
    ['Cloud computing', 'Data center'], 'code-petzold'),
  'tech-gps': d(
    'GPS satellites constantly broadcast their position and the exact time from onboard atomic clocks. Your phone measures how long each signal took to arrive, which gives its distance from each satellite. With signals from at least four satellites, it can work out its position. The timing is so precise that engineers must correct for effects from Einstein\'s relativity.',
    'Thinking your phone sends a signal up to the satellites. GPS is receive-only; satellites don\'t know where you are.',
    ['Why does GPS need extremely accurate clocks?', 'Signals travel at the speed of light, so tiny timing errors become big distance errors.'],
    ['tech-binary', 'GPS signals carry their timing and position data in binary.'],
    ['Global Positioning System', 'Trilateration'], 'code-petzold'),
  'tech-deepfakes': d(
    'Deepfakes are fake images, audio or video made with AI to show people saying or doing things they never did. They can be used for jokes and movies, but also for scams, harassment and misinformation. Detection is getting harder, so the best defense is checking the source: who posted it first, and do trusted outlets report it?',
    'Trusting a video because "you saw it with your own eyes." Video can be faked convincingly now.',
    ['A shocking clip of a celebrity spreads fast with no source. What should you do before sharing?', 'Look for the original source and check whether reliable news outlets have confirmed it. If not, don\'t share.'],
    ['logic-confirmation', 'Fakes spread fastest when they confirm what people already believe.'],
    ['Deepfake', 'Media literacy'], 'calling-bs', 'navdigital:7'),
  'tech-aibias': d(
    'AI systems learn from data, and data reflects the world it came from, including its gaps and unfairness. If a face-recognition system is trained mostly on some faces, it may work worse on others. If a hiring model learns from past hiring, it can repeat past patterns. Testing models on different groups and improving the data can reduce bias.',
    'Thinking computers are automatically objective. They can scale up human bias.',
    ['A voice assistant trained mostly on adult voices struggles with kids. What would help?', 'Training and testing it on many more kids\' voices.'],
    ['tech-learn', 'Bias comes from the examples a model learns from.'],
    ['Algorithmic bias', 'Training, validation, and test data sets'], 'look-like-thing', 'ai:18'),
  'tech-opensource': d(
    'Open-source software has its source code published so anyone can read, use, change and share it, under a license. Huge parts of the internet run on open source, including Linux, which powers most web servers and Android. Many people can find and fix bugs, and anyone can build on it. It is often maintained by volunteers and companies working together.',
    'Thinking open source means no rules. Licenses set conditions, like keeping credit or sharing changes.',
    ['Name one benefit of open-source code for security.', 'Many people can inspect it, so problems can be spotted and fixed in the open.'],
    ['tech-cloud', 'Most cloud servers run open-source software.'],
    ['Open source', 'Linux'], 'code-petzold', 'compsci:16'),
  'tech-cookies': d(
    'A cookie is a small file a website saves in your browser. First-party cookies remember things like your login and cart. Third-party cookies, set by other companies embedded in the page, can follow you across many sites to build an advertising profile. Browsers increasingly block third-party cookies, and most let you clear or limit them.',
    'Clicking "Accept all" on every banner. "Reject" or "Necessary only" usually works fine.',
    ['What\'s the difference between a first-party and a third-party cookie?', 'First-party comes from the site you\'re on (like your login). Third-party comes from another company on that page, often to track you across sites.'],
    ['pers-personal', 'Tracking cookies help power targeted ads.'],
    ['HTTP cookie', 'Web tracking'], 'stolen-focus'),
  'tech-search': d(
    'Search engines send programs called crawlers to visit pages and build an index, like a giant book index of the web. When you search, they rank results using many signals: how well a page matches your words, how many trustworthy pages link to it (the idea behind Google\'s original PageRank), freshness and your location. Ads appear at the top too.',
    'Thinking the top result is the most true. It\'s the highest-ranked, and sometimes it\'s an ad.',
    ['Why might a page with many links from trusted sites rank higher?', 'Links act like votes of confidence, and votes from trusted sites count more.'],
    ['tech-algorithm', 'Ranking is a set of algorithms working together.'],
    ['PageRank', 'Search engine optimization'], 'algorithms-live', 'ai:17'),
  'tech-camera': d(
    'Phone cameras have tiny sensors, so they lean on software. When you tap the shutter, the phone often captures several frames and merges them: brightening shadows, keeping skies from blowing out (HDR), reducing noise and sharpening detail. Portrait mode estimates depth to blur the background. Much of a phone photo is computed, not just captured.',
    'Thinking a photo is an untouched record. Even unfiltered phone photos are heavily processed.',
    ['Why does night mode ask you to hold still for a few seconds?', 'It\'s capturing many frames to combine into one brighter, cleaner image.'],
    ['tech-deepfakes', 'If ordinary photos are computed, it\'s easier to see how fully fake ones are possible.'],
    ['Computational photography', 'High-dynamic-range imaging'], 'code-petzold', 'compsci:35'),
  'tech-battery': d(
    'A lithium-ion battery moves lithium ions from one side to the other through a liquid when charging, and back when powering your device. Over hundreds of cycles, the materials wear and capacity slowly drops. Heat speeds up that wear. Keeping devices cool and avoiding long stretches at 0% or 100% helps batteries last longer.',
    'Leaving your phone charging in a hot car or under a pillow. Heat is the battery\'s biggest enemy.',
    ['Why might a 3-year-old phone not last as long on a charge?', 'The battery has gone through many charge cycles, so its capacity has slowly worn down.'],
    ['tech-moore', 'Chips got faster quickly; battery chemistry improves much more slowly.'],
    ['Lithium-ion battery', 'Rechargeable battery'], 'code-petzold'),
  'tech-prompting': d(
    'AI can be a great tutor or a way to skip learning entirely. The difference is how you use it. Asking it to quiz you, explain a step you\'re stuck on, give hints, or check your work builds understanding. Asking it to write your answers skips the effort your brain needs to learn. Many schools also have rules about AI use, so check them.',
    'Using AI to finish faster and calling it studying. If your brain didn\'t work, it didn\'t learn.',
    ['Rewrite "Write my essay about photosynthesis" as a learning prompt.', 'For example: "Ask me five questions about photosynthesis one at a time, and tell me what I got wrong after each."'],
    ['neuro-retrieval', 'Getting quizzed by AI is retrieval practice, one of the best ways to learn.'],
    ['Prompt engineering', 'Testing effect'], 'make-it-stick', 'ai:14'),
  'tech-qr': d(
    'A QR code stores data in a grid of black and white squares. The three big squares in the corners help the camera find and line up the code. QR codes include error correction, so they still work even if part of the code is damaged or covered. Because a QR code can hide any link, it\'s worth checking where it leads before opening it.',
    'Scanning random QR codes and tapping through without looking at the address.',
    ['Why can a QR code still scan with a small sticker covering part of it?', 'It has built-in error correction, extra data that lets the missing part be rebuilt.'],
    ['tech-phishing', 'Fake QR codes are a growing way to deliver phishing links.'],
    ['QR code', 'Reed–Solomon error correction'], 'code-petzold'),
};
