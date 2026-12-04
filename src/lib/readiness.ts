// Purchase readiness: backend only. Never return any of this to the browser.
// Weights: timeline 30, payment clarity 10, financing readiness 30, buying stage 30.
// An unanswered part is left out of both the score and its maximum; it is never guessed.
import { randomBytes } from 'node:crypto';

export const buyingStages = ['just-exploring', 'actively-searching', 'shortlisting', 'ready-to-view', 'ready-to-offer'] as const;
export const financingSteps = ['pre-approved', 'pre-qualified', 'speaking-with-lenders', 'not-started'] as const;
export const timelines = ['0-3-months', '3-6-months', '6-12-months', 'exploring'] as const;
export const payments = ['cash', 'mortgage', 'undecided'] as const;

const timelinePts: Record<(typeof timelines)[number], number> = { '0-3-months': 30, '3-6-months': 20, '6-12-months': 10, exploring: 0 };
const paymentPts: Record<(typeof payments)[number], number> = { cash: 10, mortgage: 10, undecided: 0 };
const financingPts: Record<(typeof financingSteps)[number], number> = { 'pre-approved': 30, 'pre-qualified': 22, 'speaking-with-lenders': 12, 'not-started': 4 };
const stagePts: Record<(typeof buyingStages)[number], number> = { 'just-exploring': 5, 'actively-searching': 12, shortlisting: 20, 'ready-to-view': 26, 'ready-to-offer': 30 };

type Answers = { timeline?: (typeof timelines)[number]; payment?: (typeof payments)[number]; financing?: (typeof financingSteps)[number]; stage?: (typeof buyingStages)[number] };

export function readiness(a: Answers) {
  const parts: [string, number, number][] = [];
  if (a.timeline) parts.push(['timeline', timelinePts[a.timeline], 30]);
  if (a.payment) parts.push(['payment', paymentPts[a.payment], 10]);
  // Cash needs no financing; undecided payment scores zero; mortgage scores only when the buyer answered.
  if (a.payment === 'cash') parts.push(['financing', 30, 30]);
  else if (a.payment === 'undecided') parts.push(['financing', 0, 30]);
  else if (a.payment === 'mortgage' && a.financing) parts.push(['financing', financingPts[a.financing], 30]);
  if (a.stage) parts.push(['stage', stagePts[a.stage], 30]);
  const score = parts.reduce((s, p) => s + p[1], 0), max = parts.reduce((s, p) => s + p[2], 0);
  const missing = ['timeline', 'payment', 'financing', 'stage'].filter(k => !parts.some(p => p[0] === k));
  return `${score}/${max}${missing.length ? ` (not answered: ${missing.join(', ')})` : ''}`;
}

const alphabet = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const buyerIntentId = () => 'BHI-' + [...randomBytes(6)].map(b => alphabet[b % alphabet.length]).join('');
export const buyerIntentIdPattern = /^BHI-[0-9A-HJ-NP-Z]{6}$/;
