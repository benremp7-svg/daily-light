import type { Concept, TopicKey } from './types';
import { MATH } from './math';
import { PHILOSOPHY } from './philosophy';
import { PERSUASION } from './persuasion';
import { NEURO } from './neuro';
import { CIVICS } from './civics';
import { TECH } from './tech';
import { FUN } from './fun';
import { LOGIC } from './logic';

export * from './types';

export const CONCEPTS: Concept[] = [...MATH, ...PHILOSOPHY, ...PERSUASION, ...NEURO, ...CIVICS, ...TECH, ...FUN, ...LOGIC];

const BY_ID = new Map(CONCEPTS.map((c) => [c.id, c]));
export const conceptById = (id: string): Concept | undefined => BY_ID.get(id);

export const BY_TOPIC: Record<TopicKey, Concept[]> = {
  math: MATH, philosophy: PHILOSOPHY, persuasion: PERSUASION, neuro: NEURO, civics: CIVICS, tech: TECH, fun: FUN, logic: LOGIC,
};
