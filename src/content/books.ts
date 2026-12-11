import type { TopicKey } from './concepts/types';

/** The built-in reading list. Every url is the book's own Goodreads page (not a search page). Each was opened and its title checked. */
export type CatalogBook = { key: string; topic: TopicKey; title: string; author: string; why: string; url: string };

const gr = (id: string) => `https://www.goodreads.com/book/show/${id}`;
const b = (key: string, topic: TopicKey, title: string, author: string, id: string, why: string): CatalogBook => ({ key, topic, title, author, why, url: gr(id) });

export const BOOKS: CatalogBook[] = [
  b('secrets-mental-math', 'math', 'Secrets of Mental Math', 'Arthur Benjamin', '83585', 'A math magician teaches the shortcuts behind fast calculation, step by step.'),
  b('how-not-wrong', 'math', 'How Not to Be Wrong', 'Jordan Ellenberg', '18693884', 'Shows how math thinking helps with everyday decisions, news and sports.'),
  b('joy-of-x', 'math', 'The Joy of x', 'Steven Strogatz', '13356649', 'Short, friendly chapters that make big math ideas feel simple.'),
  b('innumeracy', 'math', 'Innumeracy', 'John Allen Paulos', '186749', 'Why being bad with numbers leads to bad choices, and how to fix it.'),

  b('thank-you-arguing', 'logic', 'Thank You for Arguing', 'Jay Heinrichs', '151751', 'A fun guide to arguing well, with examples from movies, family and history.'),
  b('bad-arguments', 'logic', 'An Illustrated Book of Bad Arguments', 'Ali Almossawi', '18753581', 'One page per fallacy with a picture. Quick to read and easy to remember.'),
  b('scout-mindset', 'logic', 'The Scout Mindset', 'Julia Galef', '42041926', 'How to want to see things as they are, even when it is uncomfortable.'),
  b('demon-haunted', 'logic', 'The Demon-Haunted World', 'Carl Sagan', '17349', 'A classic on thinking like a scientist and spotting nonsense.'),
  b('calling-bs', 'logic', 'Calling Bullshit', 'Carl T. Bergstrom & Jevin D. West', '48889983', 'Two professors show how misleading numbers and charts fool people.'),

  b('sophies-world', 'philosophy', "Sophie's World", 'Jostein Gaarder', '10959', 'A mystery novel that walks you through the history of philosophy.'),
  b('meditations', 'philosophy', 'Meditations', 'Marcus Aurelius', '28139847', 'A Roman emperor\'s private notes on staying calm and doing your duty.'),
  b('daily-stoic', 'philosophy', 'The Daily Stoic', 'Ryan Holiday & Stephen Hanselman', '29093292', 'One page of Stoic wisdom for every day of the year.'),
  b('justice', 'philosophy', 'Justice: What\'s the Right Thing to Do?', 'Michael J. Sandel', '6452731', 'Real moral dilemmas that make you test what you believe is fair.'),
  b('myth-sisyphus', 'philosophy', 'The Myth of Sisyphus', 'Albert Camus', '91950', 'A short, famous essay on finding meaning in a world that offers none.'),

  b('influence', 'persuasion', 'Influence', 'Robert B. Cialdini', '28815', 'The classic on why people say yes, so you can notice when it is used on you.'),
  b('thinking-fast-slow', 'persuasion', 'Thinking, Fast and Slow', 'Daniel Kahneman', '11468377', 'A Nobel winner explains the two systems behind your choices and their blind spots.'),
  b('nudge', 'persuasion', 'Nudge', 'Richard H. Thaler & Cass R. Sunstein', '3450744', 'How defaults and choice design steer decisions, for good and bad.'),
  b('stolen-focus', 'persuasion', 'Stolen Focus', 'Johann Hari', '57933306', 'Why it is so hard to pay attention now, and what helps.'),

  b('brain-story', 'neuro', 'The Brain: The Story of You', 'David Eagleman', '25776132', 'A clear tour of how your brain builds your reality and your choices.'),
  b('make-it-stick', 'neuro', 'Make It Stick', 'Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel', '18770267', 'The science of learning, turned into study habits that work.'),
  b('mindset', 'neuro', 'Mindset', 'Carol S. Dweck', '40745', 'The research behind the idea that abilities can grow with effort and strategy.'),
  b('power-of-habit', 'neuro', 'The Power of Habit', 'Charles Duhigg', '12609433', 'Stories and science on how habits form and how to change them.'),

  b('naked-economics', 'civics', 'Naked Economics', 'Charles Wheelan', '40180021', 'Economics explained in plain English, with no graphs or equations.'),
  b('federalist', 'civics', 'The Federalist Papers', 'Alexander Hamilton, James Madison & John Jay', '36166009', 'The essays that explained how the U.S. Constitution was meant to work.'),
  b('psychology-money', 'civics', 'The Psychology of Money', 'Morgan Housel', '41881472', 'Short stories about why money decisions are more about behavior than math.'),
  b('freakonomics', 'civics', 'Freakonomics', 'Steven D. Levitt & Stephen J. Dubner', '1202', 'Surprising questions answered with data, showing how incentives shape behavior.'),

  b('code-petzold', 'tech', 'Code', 'Charles Petzold', '44882', 'Builds up how computers work, from flashlights and switches to processors.'),
  b('code-book', 'tech', 'The Code Book', 'Simon Singh', '17994', 'The exciting history of secret codes, from ancient ciphers to modern encryption.'),
  b('algorithms-live', 'tech', 'Algorithms to Live By', 'Brian Christian & Tom Griffiths', '25666050', 'Computer science ideas applied to everyday choices like scheduling and sorting.'),
  b('look-like-thing', 'tech', 'You Look Like a Thing and I Love You', 'Janelle Shane', '44286534', 'A funny, honest look at how AI works and why it gets things weirdly wrong.'),

  b('moonwalking', 'fun', 'Moonwalking with Einstein', 'Joshua Foer', '6346975', 'A journalist trains for a year and wins the U.S. Memory Championship.'),
  b('memory-book', 'fun', 'The Memory Book', 'Harry Lorayne & Jerry Lucas', '349426', 'The classic how-to for remembering names, numbers and lists.'),
  b('mark-wilson-magic', 'fun', 'Mark Wilson\'s Complete Course in Magic', 'Mark Wilson', '1204156', 'Clear, illustrated lessons for card, coin and close-up tricks.'),
];

const BY_KEY = new Map(BOOKS.map((x) => [x.key, x]));
export const bookByKey = (key: string): CatalogBook | undefined => BY_KEY.get(key);

/** Bump when BOOKS gains titles, so existing users get the new ones once. */
export const BOOKS_VERSION = 1;

/** The old starter list used Goodreads search pages. These map each old starter id to its catalog entry. */
export const STARTER_TO_KEY: Record<string, string> = {
  'starter-0': 'secrets-mental-math', 'starter-1': 'sophies-world', 'starter-2': 'influence', 'starter-3': 'brain-story', 'starter-4': 'thank-you-arguing',
};
