// Weekly challenges: one gentle theme per week, done on as many days as you like.
export type Challenge = { title: string; detail: string; sports?: boolean };

export const CHALLENGES: Challenge[] = [
  { title: 'Phone-free first 20', detail: 'Keep your phone away for the first 20 minutes after you wake up.' },
  { title: 'One kind text a day', detail: 'Send one person a short, kind message each day.' },
  { title: 'Lights out on time', detail: 'Be in bed by your bedtime every night this week.' },
  { title: 'Ten-minute walk', detail: 'Take a 10-minute walk outside, no headphones, each day.' },
  { title: 'Three good things', detail: 'Before bed, name three good things from the day.' },
  { title: 'Drink the water', detail: 'Finish a full water bottle before dinner each day.' },
  { title: 'Ask a real question', detail: 'Each day, ask someone a question and actually listen to the answer.' },
  { title: 'Clean slate', detail: 'Spend five minutes resetting your room or bag each night.' },
  { title: 'Read for 15', detail: 'Read something that isn’t a screen for 15 minutes.' },
  { title: 'Compliment out loud', detail: 'Give one honest compliment, out loud, each day.' },
  { title: 'Stretch it out', detail: 'Five minutes of stretching each day.', sports: true },
  { title: 'Visualize it', detail: 'Spend two minutes picturing yourself playing your best before practice or a round.', sports: true },
  { title: 'Hands off the scroll', detail: 'No scrolling in bed this week.' },
  { title: 'Help without being asked', detail: 'Do one helpful thing at home before anyone asks.' },
  { title: 'Sit with someone new', detail: 'Talk to someone you don’t usually talk to.' },
  { title: 'Quiet minute', detail: 'One minute of silence, eyes closed, each day. Pray or just breathe.' },
  { title: 'Fuel up', detail: 'Eat a real breakfast every day this week.', sports: true },
  { title: 'Write it down', detail: 'Journal a few lines every night.' },
  { title: 'Teammate shout-out', detail: 'Point out something a teammate or classmate did well each day.', sports: true },
  { title: 'Outside time', detail: 'Get 20 minutes of daylight each day.' },
  { title: 'Single-task homework', detail: 'Do homework with your phone in another room.' },
  { title: 'Thank-you week', detail: 'Thank someone specific for something specific each day.' },
];
