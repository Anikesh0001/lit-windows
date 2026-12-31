// Reads public job boards that companies publish themselves. Nothing behind a login.
const UA = { 'user-agent': 'zero-years-crawler/1.0 (public job boards)' };
export const bad = {}; const busy = {}, wait = ms => new Promise(r => setTimeout(r, ms)), CAP = { 'boards-api.greenhouse.io': 6 };
// One polite reader: few at a time per site, waits when told to slow down, and never reports a failure as "no jobs".
async function get(u, o = {}) {
  const h = new URL(u).host; while ((busy[h] || 0) >= (CAP[h] || 12)) await wait(25); busy[h] = (busy[h] || 0) + 1;
  try { for (let k = 0; k < 4; k++) { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(25000), ...o }); if (r.ok) return await r.json(); if (r.status === 404 || r.status === 400) return null; bad[h + ' ' + r.status] = (bad[h + ' ' + r.status] || 0) + 1; await wait((Number(r.headers.get('retry-after')) || 2 + k * 4) * 1000); } catch (e) { bad[h + ' ' + e.name] = (bad[h + ' ' + e.name] || 0) + 1; await wait(1000); } } throw new Error('failed ' + u); }
  finally { busy[h]--; }
}
export const text = h => String(h || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/<(li|p|br|h\d|div|ul|tr)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&#39;|&rsquo;|&#x27;/g, "'").replace(/&[a-z#0-9]+;/gi, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*/g, '\n').trim();
const CITY = /\b(india|bengaluru|bangalore|mumbai|pune|hyderabad|chennai|delhi|gurgaon|gurugram|noida|kolkata|ahmedabad|jaipur|kochi|cochin|indore|coimbatore|chandigarh|mohali|lucknow|bhubaneswar|nagpur|thiruvananthapuram|trivandrum|mysuru|mysore|mangalore|vadodara|surat|visakhapatnam|vizag|goa|patna|bhopal)\b/i;
export const inIndia = l => CITY.test(l) && !/indiana/i.test(l.replace(/\bindia\b/ig, ''));
export const boards = {
  gh: { probe: s => get(`https://boards-api.greenhouse.io/v1/boards/${s}/jobs`).then(d => d?.jobs?.length || 0),
    list: async s => ((await get(`https://boards-api.greenhouse.io/v1/boards/${s}/jobs?content=true`))?.jobs || []).map(j => ({ id: 'gh' + j.id, title: j.title, loc: [j.location?.name, ...(j.offices || []).map(o => o.location || o.name)].filter(Boolean).join('; '), at: Date.parse(j.first_published || j.updated_at), exact: !!j.first_published, url: j.absolute_url, body: text(text(j.content)), co: j.company_name })) },
  lv: { probe: s => get(`https://api.lever.co/v0/postings/${s}?mode=json&limit=1`).then(d => d?.length || 0),
    list: async s => ((await get(`https://api.lever.co/v0/postings/${s}?mode=json`)) || []).map(j => ({ id: 'lv' + j.id, title: j.text, loc: [j.categories?.location, ...(j.categories?.allLocations || [])].join('; '), at: j.createdAt, exact: true, url: j.hostedUrl, body: [j.descriptionPlain, ...(j.lists || []).map(l => l.text + '\n' + text(l.content)), j.additionalPlain].join('\n'), type: j.categories?.commitment })) },
  ab: { probe: s => get(`https://api.ashbyhq.com/posting-api/job-board/${s}`).then(d => d?.jobs?.length || 0),
    list: async s => ((await get(`https://api.ashbyhq.com/posting-api/job-board/${s}`))?.jobs || []).map(j => ({ id: 'ab' + j.id, title: j.title, loc: [j.location, ...(j.secondaryLocations || []).map(l => l.location), j.address?.postalAddress?.addressCountry].filter(Boolean).join('; '), at: Date.parse(j.publishedAt), exact: true, url: j.jobUrl, body: j.descriptionPlain || text(j.descriptionHtml), type: j.employmentType })) },
  wk: { probe: s => get(`https://apply.workable.com/api/v1/widget/accounts/${s}`).then(d => d?.jobs?.length || 0),
    list: async s => ((await get(`https://apply.workable.com/api/v1/widget/accounts/${s}?details=true`)) || {}).jobs?.map(j => ({ id: 'wk' + j.shortcode, title: j.title, loc: [j.city, j.state, j.country].filter(Boolean).join(', '), at: Date.parse(j.published_on || j.created_at), exact: true, url: j.url, body: text(j.description), type: j.employment_type })) || [] },
  sr: { probe: s => get(`https://api.smartrecruiters.com/v1/companies/${s}/postings?country=in&limit=1`).then(d => d?.totalFound || 0),
    list: async s => { const o = []; for (let k = 0; k < 500; k += 100) { const d = await get(`https://api.smartrecruiters.com/v1/companies/${s}/postings?country=in&limit=100&offset=${k}`); if (!d?.content?.length) break; o.push(...d.content); if (o.length >= d.totalFound) break; } return o.map(j => ({ id: 'sr' + j.id, title: j.name, loc: (j.location?.city || '') + ', India', at: Date.parse(j.releasedDate), exact: true, ref: `https://api.smartrecruiters.com/v1/companies/${s}/postings/${j.id}`, url: `https://jobs.smartrecruiters.com/${s}/${j.id}`, co: j.company?.name, lvl: j.experienceLevel?.id, body: '' })); },
    detail: async j => { const d = await get(j.ref), x = d?.jobAd?.sections || {}; return text([x.jobDescription?.text, x.qualifications?.text, x.additionalInformation?.text].join('\n')); } },
};
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10 }, N = '(\\d{1,2}(?:\\.\\d)?|one|two|three|four|five|six|seven|eight|ten)', v = s => NUM[s?.toLowerCase()] ?? parseFloat(s);
// What the posting itself says about experience: { min, line } or null when it says nothing.
export function years(body) {
  const L = body.replace(/[\u200b\u00ad\ufeff]/g, '').replace(/[\u2000-\u200a\u202f]/g, ' ').split(/\n|(?<=[.;!?])\s+/).map(s => s.trim()).filter(Boolean); let hits = [];
  for (const s of L) {
    if (/\b(founded|established|history|over the (past|last)|years? (ago|old|of (age|innovation|excellence|service|trust))|in business|vesting|warranty|bond|contract|agreement|commitment|passout|pass-out|anniversary|for (over|more than))\b/i.test(s) && !/experience/i.test(s)) continue;
    const r = new RegExp(`(?<![\\d,.])${N}\\s*(?:\\+|plus)?\\s*(?:(?:-|–|—|‑|‐|−|to|/)\\s*${N}\\s*\\+?\\s*)?(?:\\([^)]*\\)\\s*)?(years?|yrs?|months?)\\b`, 'ig'); let m;
    while ((m = r.exec(s))) { if (!/e?xp|work|background|hands|industry|role|track record|develop|engineer|sales|relevant|minimum|at least|\+/i.test(s) && !m[2] && s.length > 45) continue; if (/\b(our|we|company)\b.{0,40}\b(experience|years)/i.test(s) && !/you|candidate|require|minimum|must/i.test(s)) continue; let a = v(m[1]); if (/month/i.test(m[3])) a /= 12; if (a <= 20) hits.push({ min: a, line: s, opt: /prefer|nice|plus\b|bonus|ideal|desir/i.test(s) }); }
  }
  const must = hits.filter(h => !h.opt), pick = (must.length ? must : hits).sort((a, b) => b.min - a.min)[0];
  return pick ? { min: pick.min, line: pick.line, opt: pick.opt } : null;
}
const OPEN = /\b(freshers?\b(?! (produce|food|fruit))|no (prior |previous |work |relevant )*experience (is )?(required|needed|necessary)|recent(ly)? (graduates?|graduated)|new grad(uate)?s?|fresh graduates?|final[- ]year|pre-final year|penultimate|currently (pursuing|enrolled)|campus hire|entry[- ]level|(2026|2027) (batch|graduat\w+|pass\w*)|(batch|class) of 202[67])\b/i;
export const START = /\b(intern(ship)?s?|fresher|trainee|apprentice(ship)?|campus|new grad|graduate (engineer )?trainee)\b/i, JUNK = /\b(test job|demo job|dummy|do not apply|test posting|sample job|talent (pool|community|network)|general application|future opportunit)/i;
export const JUNIOR = /\b(intern(ship)?s?|junior|jr\.?|fresher|trainee|graduate|entry[- ]level|apprentice|campus|new grad)\b/i, SENIOR = /\b(senior|sr\.?|lead|principal|staff|head|director|manager|architect|vp|chief|expert|specialist ii|ii|iii|iv)\b/i;
export const openLine = body => body.split(/\n|(?<=[.;!?])\s+/).map(s => s.trim()).find(s => OPEN.test(s) && s.length > 12 && !/not (for|open to|suitable|eligible)|mentor|coach|manag|guide|who joined|onboard|train(ing)? (new|fresh)|hiring (of )?fresh|hire fresh/i.test(s));
export async function pool(items, n, f) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); }
