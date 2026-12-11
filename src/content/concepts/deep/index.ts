import type { Deep } from '../types';
import { MATH_DEEP } from './math';
import { PHILOSOPHY_DEEP } from './philosophy';
import { PERSUASION_DEEP } from './persuasion';
import { NEURO_DEEP } from './neuro';
import { CIVICS_DEEP } from './civics';
import { TECH_DEEP } from './tech';
import { FUN_DEEP } from './fun';
import { LOGIC_DEEP } from './logic';

/** The "go deeper" layer, keyed by concept id. Every concept has one (checked by the tests). */
export const DEEP: Record<string, Deep> = {
  ...MATH_DEEP, ...PHILOSOPHY_DEEP, ...PERSUASION_DEEP, ...NEURO_DEEP, ...CIVICS_DEEP, ...TECH_DEEP, ...FUN_DEEP, ...LOGIC_DEEP,
};
