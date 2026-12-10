// Reading plans. Text is fetched from the World English Bible by scripts/build-plans.js.
// Each reading: t = title, r = references, i = a short plain-words intro, q = something to think about.
module.exports = [
  {
    id: 'starting', title: 'Starting Out', days: 7,
    blurb: 'Seven short readings for anyone curious. No background needed.',
    readings: [
      { t: 'The shepherd', r: ['Psalm 23'], i: 'A short poem that people have read in hard times for 3,000 years. Picture someone who looks out for you.', q: 'Which line here would you want to hear on a hard day?' },
      { t: 'Who is happy?', r: ['Matthew 5:1-12'], i: 'Jesus starts his most famous talk by saying the people who are hurting, gentle, or left out are the ones God sees first.', q: 'Which of these surprised you?' },
      { t: 'The son who came home', r: ['Luke 15:11-24'], i: 'A story Jesus told about a son who wastes everything and a dad who runs to meet him anyway.', q: 'What does the dad in this story tell you about how God sees people?' },
      { t: 'Why he came', r: ['John 3:16-17'], i: 'Maybe the most quoted verses in the Bible. Notice the second one too.', q: 'What stands out to you about the word "loved"?' },
      { t: 'Known all the way through', r: ['Psalm 139:1-14'], i: 'A poem about being completely known, and not being rejected for it.', q: 'How does it feel to think someone knows you that well?' },
      { t: 'Do not worry', r: ['Matthew 6:25-34'], i: 'Jesus talks about birds, flowers and tomorrow. It is practical advice for an anxious mind.', q: 'What worry could you leave for tomorrow?' },
      { t: 'Nothing can separate', r: ['Romans 8:31-39'], i: 'Paul makes a list of everything that might come between you and God’s love, and crosses each one off.', q: 'Which item on the list feels most real to you right now?' },
    ],
  },
  {
    id: 'psalms', title: 'Psalms for Hard Days', days: 7,
    blurb: 'Honest songs for when things feel heavy. They don’t pretend.',
    readings: [
      { t: 'How long?', r: ['Psalm 13'], i: 'It starts with a complaint and ends with trust. Both are allowed.', q: 'What would you write in your own "How long?"' },
      { t: 'Through the dark valley', r: ['Psalm 23'], i: 'Notice the shepherd does not skip the dark valley. He walks through it with you.', q: 'Where do you need company right now?' },
      { t: 'Close to the brokenhearted', r: ['Psalm 34:1-18'], i: 'Written by someone who had just been through a scary time.', q: 'Has anyone been close to you when you were hurting?' },
      { t: 'Why so down?', r: ['Psalm 42'], i: 'The writer talks to their own sad heart, kindly. You can do that too.', q: 'What would you say to your own heart today?' },
      { t: 'Be still', r: ['Psalm 46'], i: 'Everything is shaking in this poem. And then: be still.', q: 'What helps you be still?' },
      { t: 'Pour out your heart', r: ['Psalm 62:1-8'], i: 'An invitation to say everything, not just the polite parts.', q: 'What do you need to pour out today?' },
      { t: 'Where help comes from', r: ['Psalm 121'], i: 'A short song travelers sang on long journeys. It is about being watched over.', q: 'Where do you look for help?' },
    ],
  },
  {
    id: 'jesus', title: 'Who Was Jesus?', days: 10,
    blurb: 'Ten readings through Mark, the shortest account of his life.',
    readings: [
      { t: 'It begins', r: ['Mark 1:1-20'], i: 'Mark wastes no time. Jesus shows up and starts inviting ordinary people to follow him.', q: 'Why do you think the fishermen just went?' },
      { t: 'Healing and touching', r: ['Mark 1:29-45'], i: 'Jesus touches a man with a skin disease. Nobody touched people like that.', q: 'What does it mean that he touched him first?' },
      { t: 'Friends who carry you', r: ['Mark 2:1-17'], i: 'Four friends cut a hole in a roof. Then Jesus eats with people nobody approves of.', q: 'Who are the friends who would carry you?' },
      { t: 'The storm', r: ['Mark 4:35-41'], i: 'The disciples are terrified in a storm while Jesus sleeps.', q: 'What storm are you in right now?' },
      { t: 'Two daughters', r: ['Mark 5:21-43'], i: 'A desperate dad and a woman who had been sick for twelve years. Jesus stops for both.', q: 'Why do you think Jesus stopped to find the woman?' },
      { t: 'Enough for everyone', r: ['Mark 6:30-44'], i: 'Jesus is tired and wants rest, but feeds a crowd anyway.', q: 'What small thing could you offer this week?' },
      { t: 'Who do you say I am?', r: ['Mark 8:27-38'], i: 'Jesus asks his friends the big question. It is a good one for us too.', q: 'Who do you think he is, right now?' },
      { t: 'Kids and a rich man', r: ['Mark 10:13-27'], i: 'Jesus welcomes kids and gently tells a rich man what is holding him back.', q: 'What would be hard for you to let go of?' },
      { t: 'The garden', r: ['Mark 14:32-50'], i: 'Jesus is honest that he is overwhelmed. His friends fall asleep.', q: 'What does it mean to you that Jesus felt this way?' },
      { t: 'The cross and the empty tomb', r: ['Mark 15:33-39', 'Mark 16:1-8'], i: 'The end of Mark is quiet and strange. It ends with fear, wonder, and an empty tomb.', q: 'If this is true, what changes?' },
    ],
  },
  {
    id: 'courage', title: 'Courage', days: 5,
    blurb: 'Five stories about being scared and doing it anyway.',
    readings: [
      { t: 'Be strong', r: ['Joshua 1:1-9'], i: 'Joshua has to take over from a legend. God tells him the same thing three times.', q: 'What would you do this week if you were a little braver?' },
      { t: 'The underdog', r: ['1 Samuel 17:32-50'], i: 'A teenager faces a giant everyone else is scared of.', q: 'What is your giant right now?' },
      { t: 'For such a time as this', r: ['Esther 4:10-16'], i: 'Esther has to risk everything to speak up for her people.', q: 'Is there something you are in the right place to speak up about?' },
      { t: 'Even if not', r: ['Daniel 3:13-28'], i: 'Three friends refuse to bow, and say they will stay faithful even if they are not rescued.', q: 'What does "even if not" mean to you?' },
      { t: 'Walking on water', r: ['Matthew 14:22-33'], i: 'Peter steps out of the boat, starts sinking, and gets caught.', q: 'Where are you being asked to step out of the boat?' },
    ],
  },
];
