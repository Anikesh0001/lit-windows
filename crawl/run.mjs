import fs from 'fs'; import { boards, pool, inIndia, years, openLine, JUNIOR, SENIOR, START, JUNK, bad } from './lib.mjs';
const D = new URL('../data/', import.meta.url), B = JSON.parse(fs.readFileSync(new URL('boards.json', D))), t0 = Date.now(), all = []; const failed = []; let total = 0, dead = 0;
await pool(B, 14, async b => { let l; try { l = await boards[b.k].list(b.s); } catch { failed.push(b.s); return; } total += l.length; if (!l.length) dead++; for (const j of l) if (inIndia(j.loc)) all.push({ ...j, slug: b.s, co: j.co || b.s }); });
// SmartRecruiters needs one more request per job: for the text
await pool(all.filter(j => j.ref).slice(0, 3000), 14, async j => { try { j.body = await boards.sr.detail(j); } catch { failed.push(j.id); } });
const MANY = 365, seen = new Set(), now = Date.now(), age = j => (now - j.at) / 864e5, stats = { junk: 0, dup: 0, old: 0 };
const kept = all.filter(j => { if (['hackerrank', 'example'].includes(j.slug) || JUNK.test(j.title) || !/[aeiou].*[ aeiou]/i.test(j.title) || j.body.length < 250) return stats.junk++, false; if (seen.has(j.id)) return stats.dup++, false; seen.add(j.id); if (!(age(j) <= MANY)) return stats.old++, false; return true; });
// n: fewest years the posting asks for. null: it does not say. why: its own sentence.
for (const j of kept) { const y = years(j.body), o = openLine(j.body), st = START.test(j.title) && !SENIOR.test(j.title);
  if (y && y.min < 1 && (y.min === 0 || o || st)) { j.n = 0; j.why = o && y.min ? o : y.line; } else if (y) { j.n = Math.max(1, Math.ceil(y.min)); j.why = y.line; if (o && j.n <= 1 && !SENIOR.test(j.title)) { j.n = 0; j.why = o; } } else if (o && !SENIOR.test(j.title)) { j.n = 0; j.why = o; } else if (st) { j.n = 0; j.why = ''; } else { j.n = null; j.why = ''; }
  j.jr = JUNIOR.test(j.title) && !SENIOR.test(j.title); }
// ---------- publish
const OUT = process.argv[2] || new URL('../public/jobs.json', import.meta.url), NAMES = { groww: 'Groww', paytm: 'Paytm', cred: 'CRED', meesho: 'Meesho', swiggy: 'Swiggy', openai: 'OpenAI', elevenlabs: 'ElevenLabs', hevodata: 'Hevo Data', fampay: 'FamPay', nielseniq: 'NielsenIQ', dozee: 'Dozee', towerresearchcapital: 'Tower Research Capital', boschgroup: 'Bosch', avery: 'Avery Dennison' };
const nice = j => { const k = j.slug.toLowerCase(); if (NAMES[k]) return NAMES[k]; const c = String(j.co).replace(/\s*(job board|careers|jobs)\s*$/i, '').trim(); return c === j.slug && !/[A-Z ]/.test(c) ? c.replace(/[-_]+/g, ' ').replace(/\b\w/g, x => x.toUpperCase()) : c; };
const TOWN = [['Bengaluru', /bengaluru|bangalore/i], ['Hyderabad', /hyderabad/i], ['Mumbai', /mumbai|thane/i], ['Pune', /pune/i], ['Delhi NCR', /delhi|gurgaon|gurugram|noida|faridabad|ghaziabad/i], ['Chennai', /chennai/i], ['Kolkata', /kolkata/i], ['Coimbatore', /coimbatore/i], ['Ahmedabad', /ahmedabad/i], ['Kochi', /kochi|cochin/i], ['Remote', /remote/i]];
const towns = l => { const t = TOWN.filter(([, r]) => r.test(l)).map(([n]) => n); return t.length ? t.slice(0, 4).join(', ') : (l.split(';').find(inIndia) || 'India').split(',')[0].trim().slice(0, 30) || 'India'; };
const cut = s => { s = s.replace(/^[\s•●·*\-–—o]+(?=\S)/, '').replace(/\s+/g, ' ').trim(); return s.length > 190 ? s.slice(0, 187).replace(/\s\S*$/, '') + '…' : s; };
const jobs = kept.map(j => ({ i: j.id, c: nice(j), t: j.title.replace(/\s+/g, ' ').trim().slice(0, 110), p: towns(j.loc), h: Math.round(j.at / 36e5), n: j.n, w: cut(j.why || ''), u: j.url, j: j.jr ? 1 : 0, b: j.slug })).filter(j => /^https:\/\//.test(j.u));
let prev = null; try { prev = JSON.parse(fs.readFileSync(OUT)); } catch { }
if (prev && failed.length) { const f = new Set(failed), have = new Set(jobs.map(j => j.i)); jobs.push(...prev.jobs.filter(j => (f.has(j.b) || f.has(j.i)) && !have.has(j.i))); } // a board that did not answer keeps its last known jobs
if (prev && jobs.length < prev.jobs.length * .7) { console.error('only', jobs.length, 'jobs against', prev.jobs.length, 'last time. Not publishing.'); process.exit(1); }
jobs.sort((a, b) => b.h - a.h); const zero = jobs.filter(j => j.n === 0).length, day = new Date().toISOString().slice(0, 10), hist = (prev?.hist || []).filter(h => h[0] !== day).slice(-120); hist.push([day, jobs.length, zero]);
fs.writeFileSync(OUT, JSON.stringify({ at: now, boards: B.length, read: total, old: stats.old, hist, jobs }));
if (!process.env.CI) fs.writeFileSync(new URL('raw.json', D), JSON.stringify(kept)); const by = {}; kept.forEach(j => by[j.n ?? 'silent'] = (by[j.n ?? 'silent'] || 0) + 1); const Z = kept.filter(j => j.n === 0);
console.log(JSON.stringify({ secs: (now - t0) / 1000 | 0, boards: B.length, dead, failed: failed.length, bad, total, india: all.length, kept: kept.length, ...stats, companies: new Set(kept.map(j => j.slug)).size, by, zero: Z.length, zeroCo: new Set(Z.map(j => j.slug)).size, zero7d: Z.filter(j => age(j) < 7).length, zero30d: Z.filter(j => age(j) < 30).length, juniorAsking2: kept.filter(j => j.jr && j.n >= 2).length }, null, 1));
