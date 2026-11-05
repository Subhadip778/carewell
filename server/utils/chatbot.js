// Rule-based symptom -> specialty matcher. Swap analyse() for Rasa/Dialogflow/LLM later.
const MAP = {
  'Cardiologist': /(?:chest (?:pain|tightness|pressure)|palpitat|heart ?(?:beat|race|racing)|blood pressure|swollen (?:ankle|leg))/i,
  'Dermatologist': /(?:rash|itch(?:ing)?|acne|eczema|hives|hair loss|\bmole\b|skin allergy|red itchy skin)/i,
  'Neurologist': /(?:headache|migraine|dizz|numb|tingl|seizure|memory loss|tremor|vertigo)/i,
  'Orthopedist': /(?:joint|knee|back pain|shoulder|fracture|sprain|neck pain|\bbone\b|hip pain|muscle pain)/i,
  'ENT Specialist': /(?:\bears?\b|earache|sore throat|sinus|hearing|nose ?bleed|tonsil|runny nose|hoarse)/i,
  'Gastroenterologist': /(?:stomach|abdominal|belly|acid|heartburn|nausea|vomit|diarrh|constipat|bloat|indigestion)/i,
  'Pulmonologist': /(?:cough|breath|wheez|asthma|phlegm)/i,
  'Pediatrician': /(?:\bchild\b|\bbaby\b|infant|toddler|my (?:son|daughter)|\bkid\b)/i,
  'Gynecologist': /(?:period|pregnan|menstrual|pelvic|menopause)/i,
  'Psychiatrist': /(?:anxi|depress|panic|insomnia|can't sleep|stress|low mood|hopeless)/i,
  'Ophthalmologist': /(?:\beyes?\b|vision|blurr|red eye)/i,
  'Endocrinologist': /(?:thyroid|diabet|blood sugar|weight gain|always thirsty|hormon)/i,
  'General Physician': /(?:fever|\bcold\b|\bflu\b|fatigue|body ache|tired|weakness|chills)/i,
};
const EMERGENCY = /can't breathe|cannot breathe|struggling to breathe|severe chest pain|chest pain.*(arm|jaw|sweat)|unconscious|stroke|face droop|slurred speech|heavy bleeding|overdose|suicid|kill myself|want to die|end my life/;
const norm = (s) => s.toLowerCase().replace(/’/g, "'");
const matches = (text, re) => {
  const rx = new RegExp(re.source, 'gi');
  return [...new Set((text.match(rx) || []).map((x) => x.toLowerCase()))];
};
const fmtDate = (s) => {
  if (!s) return '';
  const [y, m, d] = s.split('-');
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};
const article = (s) => /^[aeiou]/i.test(s) ? 'an' : 'a';

export function analyse(text, recent = [], slots = []) {
  if (EMERGENCY.test(norm(text))) return { emergency: true, specialties: [], reply:
    'This may be an emergency. Please call your local emergency number now (911 in the US) or go to the nearest emergency department. If you are thinking of harming yourself, call or text 988 in the US or contact a local crisis line.' };
  const ctx = norm([...recent, text].join(' '));
  let res = Object.entries(MAP).map(([s, re]) => {
    const k = matches(ctx, re);
    return { s, k, c: k.length };
  }).filter((r) => r.c);
  const specific = res.filter((r) => r.s !== 'General Physician');
  if (specific.length) res = specific;
  res.sort((a, b) => b.c - a.c || a.s.localeCompare(b.s));
  const slotText = slots.length ? ` Available slots: ${slots.slice(0, 3).map((s) => `${fmtDate(s.date)} at ${s.time}`).join('; ')}.` : '';
  if (!res.length) return { specialties: ['General Physician'], reply:
    `I am not sure which specialty fits yet. Tell me where it hurts, what you notice and how long it has lasted. Meanwhile, a General Physician is a good first stop.${slotText}` };
  const top = res.slice(0, 2);
  const primary = top[0];
  const secondary = top[1] && top[1].c > 1 && top[1].c >= primary.c ? top[1] : null;
  const suggested = [primary, secondary].filter(Boolean);
  return { specialties: suggested.map((r) => r.s), reply:
    `Based on what you described, I suggest ${article(primary.s)} ${primary.s}${secondary ? ` (or ${article(secondary.s)} ${secondary.s})` : ''}. Matched on: ${primary.k.slice(0, 4).join(', ')}. This is a suggestion, not a diagnosis.${slotText} Pick a slot to book.` };
}
