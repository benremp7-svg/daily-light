// Starter books, videos, "learn from people" ideas and writing prompts for Daily Growth.

export const STARTER_BOOKS = [
  { title: 'Secrets of Mental Math', author: 'Arthur Benjamin', url: 'https://www.goodreads.com/search?q=Secrets+of+Mental+Math+Arthur+Benjamin' },
  { title: "Sophie's World", author: 'Jostein Gaarder', url: 'https://www.goodreads.com/search?q=Sophie%27s+World+Jostein+Gaarder' },
  { title: 'Influence', author: 'Robert Cialdini', url: 'https://www.goodreads.com/search?q=Influence+Robert+Cialdini' },
  { title: 'The Brain: The Story of You', author: 'David Eagleman', url: 'https://www.goodreads.com/search?q=The+Brain+The+Story+of+You+David+Eagleman' },
  { title: 'Thank You for Arguing', author: 'Jay Heinrichs', url: 'https://www.goodreads.com/search?q=Thank+You+for+Arguing+Jay+Heinrichs' },
];

export const CRASH_COURSE = { name: 'Crash Course', url: 'https://www.youtube.com/@crashcourse', sub: 'Philosophy, government, economics, psychology' };

/** A Crash Course search for a concept's subject. Only the topic word is sent, nothing personal. */
export const crashCourseUrl = (subject: string) => `https://www.youtube.com/@crashcourse/search?query=${encodeURIComponent(subject)}`;

export const PEOPLE_IDEAS = [
  'Ask a coach one question about something they are really good at.',
  'Ask a teacher what got them interested in their subject.',
  'Ask an older relative about a hard decision they made at your age.',
  'Watch a short interview with an expert in something you are curious about.',
  'Join a conversation where you mostly listen and ask questions.',
  'Ask someone with a job you find interesting what a normal day looks like.',
  'Ask a teammate who is great at one skill how they practice it.',
  'Ask a grandparent what changed the most since they were a teenager.',
  'Find someone who disagrees with you on something small and ask them why.',
  'Ask a librarian or teacher for one book recommendation.',
  'Ask a parent what they wish they had learned earlier.',
  'Listen to a podcast episode with someone who knows a lot about one topic.',
];

export const WRITING_PROMPTS = [
  'What is something you changed your mind about this year?',
  'Describe a skill you are getting better at, and how.',
  'What would you teach a younger kid about your favorite sport?',
  'Write about a book, show or video that made you think.',
  'What is a question you have been wondering about lately?',
  'Describe a time you were wrong and what you learned.',
  'What is one thing about the way the world works that still confuses you?',
  'If you could ask any expert one question, who and what would it be?',
];

export const WORD_LEVELS = [200, 300, 500, 750, 1000];
