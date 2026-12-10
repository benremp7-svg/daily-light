import plansJson from './plans.json';

export type PlanReading = {
  title: string; refs: string[]; intro: string; question: string;
  passages: { ref: string; verses: { c: number; v: number; t: string }[] }[];
};
export type Plan = { id: string; title: string; blurb: string; readings: PlanReading[] };

export const PLANS = plansJson as Plan[];
export const planById = (id: string) => PLANS.find((p) => p.id === id);
