import { City } from './city.js';
const $ = q => document.querySelector(q), F = n => n.toLocaleString('en-IN'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const load = async () => { for (const u of ['https://raw.githubusercontent.com/Anikesh0001/lit-windows/data/jobs.json', '/jobs.json']) try { const r = await fetch(u, { signal: AbortSignal.timeout(6000) }); if (r.ok) { const d = await r.json(); if (d.jobs?.length > 500) return d; } } catch { } throw 0; };
let D, city, years = 0, town = '', word = '', pan = 0, shown = 12, intro = false, raf = 0, glow = 0;
const cv = $('#city'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
const fits = j => (!town || j.p.split(', ').includes(town)) && (!word || (j.t + ' ' + j.c).toLowerCase().includes(word)), top = () => years >= 15 ? 99 : years;
const lit = j => j.n != null && j.n <= top() && fits(j);
const yr = n => n === 0 ? 'zero experience' : n >= 15 ? '15 or more years' : n === 1 ? '1 year' : n + ' years';
const ago = h => { const d = (Date.now() / 36e5 - h) / 24; return d < 1 ? 'today' : d < 2 ? 'yesterday' : d < 60 ? `${d | 0} days ago` : `${d / 30.4 | 0} months ago`; };

function size() { const b = cv.getBoundingClientRect(); cv.width = b.width * dpr; cv.height = b.height * dpr; city.layout(b.width, b.height, b.width < 700 ? b.width * 1.75 : b.width - 20, 26, b.width < 700 ? .43 : .485); city.base(g, dpr); pan = Math.max(0, (city.wide - b.width) / 2); paint(); }
function paint() { g.setTransform(dpr, 0, 0, dpr, 0, 0); city.draw(g, dpr, pan, glow); city.names(g, pan); }
let from = [];
function run(ms = 900) { // windows switch one by one, never all at once
  const t0 = performance.now(); from = D.jobs.map(j => [j.v, intro || lit(j) ? 1 : 0]); const want = from.reduce((n, f) => n + f[1], 0), was = shownNum, goal = want; city.few = want < 400; const g1 = Math.min(1, want / D.jobs.length), g0 = glow; cancelAnimationFrame(raf); if (calm) ms = 1;
  const step = t => { const u = Math.min(1, (t - t0) / ms); D.jobs.forEach((j, i) => { const [a, b] = from[i]; if (a !== b) { const k = Math.max(0, Math.min(1, (u - j.z * .75) / .25)); j.v = a + (b - a) * k; } else j.v = b; }); glow = g0 + (g1 - g0) * u; number(Math.round(was + (goal - was) * (1 - (1 - u) ** 3))); paint(); if (u < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
}
let shownNum = 0; const number = n => { shownNum = n; $('#num').textContent = F(n); };
function tell() {
  const all = D.jobs.filter(fits).length, n = D.jobs.filter(lit).length; $('#out').textContent = years === 0 ? '0 years' : years >= 15 ? '15+ years' : years === 1 ? '1 year' : years + ' years'; $('#yrs').style.setProperty('--p', years / 15 * 100 + '%'); $('#yrs').setAttribute('aria-valuetext', yr(years));
  $('#line').textContent = intro ? `open jobs in India. One window each.` : `of ${F(all)} jobs ${town && town !== 'Remote' ? 'in ' + town : town ? 'marked remote' : 'in India'} are open to someone with ${yr(years)}`;
  const L = D.jobs.filter(lit).sort((a, b) => b.n - a.n || b.h - a.h); if (years === 0) L.sort((a, b) => b.h - a.h); $('#lh').textContent = n ? `${F(n)} ${n === 1 ? 'job says' : 'jobs say'} yes to ${yr(years)}` : 'No window is lit here';
  const by = {}; L.forEach(j => by[j.c] = (by[j.c] || 0) + 1); const e = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; $('#ln').textContent = n ? (n > 12 && e[1] / n > .25 ? `${e[1]} of them are at ${e[0]}. ` : '') + 'Every link goes to the company’s own post.' : 'Try another city, another word, or one more year.';
  $('#jobs').replaceChildren(...L.slice(0, shown).map(item)); $('#more').hidden = L.length <= shown;
}
const item = j => { const li = el('li'), a = el('a', 'job'); a.href = j.u; a.target = '_blank'; a.rel = 'noopener'; a.append(el('h3', '', j.t), el('p', 'meta', `${j.c} · ${j.p} · posted ${ago(j.h)}`), el('p', 'q', j.w ? `“${j.w}”` : j.n === 0 ? 'Internship or trainee job. The post gives no number of years.' : '')); li.append(a); return li; };
const update = ms => { shown = 12; tell(); run(ms); };

function card(j) { const on = lit(j); $('#card').className = on ? '' : 'off'; $('#cc').textContent = `${j.c} · ${j.p} · posted ${ago(j.h)}`; $('#ct').textContent = j.t; $('#cq').textContent = j.w ? `“${j.w}”` : j.n === 0 ? 'Internship or trainee job. The post gives no number of years.' : 'The post does not say how many years it wants.'; $('#cu').href = j.u; $('#card').hidden = false; }
$('#cx').onclick = () => $('#card').hidden = true;
{ let sx, p0, moved, down = false; cv.onpointerdown = e => { down = true; sx = e.clientX; p0 = pan; moved = 0; }; cv.onpointermove = e => { if (!down) return; const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d)); if (moved > 6) { pan = Math.max(0, Math.min(Math.max(0, city.wide - city.W), p0 - d)); paint(); } }; cv.onpointercancel = () => down = false; cv.onpointerup = e => { down = false; if (moved > 6 || !city) return; const b = cv.getBoundingClientRect(), j = city.at(e.clientX - b.left, e.clientY - b.top, pan); j ? card(j) : $('#card').hidden = true; }; }
$('#yrs').oninput = e => { if (!D) return; intro = false; years = +e.target.value; update(520); };
$('#town').onchange = e => { intro = false; town = e.target.value; update(); }; let tq; $('#q').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { if (!D) return; intro = false; word = e.target.value.trim().toLowerCase(); update(); }, 250); };
$('#more').onclick = () => { shown += 24; tell(); }; let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => city && size(), 150); });

// ---------- the picture to share
const words = () => { const n = D.jobs.filter(lit).length, all = D.jobs.filter(fits).length; return `I have ${yr(years)}. ${F(n)} of ${F(all)} open jobs ${town && town !== 'Remote' ? 'in ' + town : 'in India'} are open to me.\n\nHow many windows light up for you?\nhttps://litwindows.pages.dev`; };
export function picture(c, W = 1080, H = 1350) { const q = c.getContext('2d'), n = D.jobs.filter(lit).length, all = D.jobs.filter(fits).length, keep = D.jobs.map(j => j.v); D.jobs.forEach(j => j.v = lit(j) ? 1 : 0); q.setTransform(1, 0, 0, 1, 0, 0); const k = new City(D.jobs.map(j => ({ ...j }))); k.jobs.forEach((j, i) => j.v = D.jobs[i].v); D.jobs.forEach((j, i) => j.v = keep[i]); k.few = n < 400; k.layout(W, H, W - 24, 74, .58); k.base(q, 1); k.draw(q, 1, 0, n / D.jobs.length);
  q.textAlign = 'center'; q.fillStyle = '#ffcf70'; q.font = '700 250px B, sans-serif'; q.fillText(F(n), W / 2, 290); q.fillStyle = '#eef0ff'; q.font = 'italic 400 58px S, serif'; q.fillText(`of ${F(all)} open jobs ${town && town !== 'Remote' ? 'in ' + town : 'in India'}`, W / 2, 380, W - 90); q.fillText(`are open to someone with ${yr(years)}`, W / 2, 448, W - 90); q.fillStyle = '#04061a'; q.fillRect(0, H - 74, W, 74); q.fillStyle = '#ffcf70'; q.font = '700 34px B, sans-serif'; q.fillText('Every window is a real job.  litwindows.pages.dev', W / 2, H - 27, W - 60); }
$('#share').onclick = async () => { if (!D) return; await document.fonts.load('700 30px B'); await document.fonts.load('italic 400 30px S'); picture($('#pic')); $('#shot').hidden = false; $('#send').focus(); }; $('#sx').onclick = () => $('#shot').hidden = true; addEventListener('keydown', e => { if (e.key === 'Escape') $('#shot').hidden = $('#card').hidden = true; });
$('#copy').onclick = async e => { try { await navigator.clipboard.writeText(words()); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Could not copy'; } setTimeout(() => e.target.textContent = 'Copy text', 1800); };
$('#send').onclick = () => $('#pic').toBlob(async b => { const f = new File([b], 'lit-windows.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f], text: words() }); } catch (e) { if (e.name === 'AbortError') return; } const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'lit-windows.png'; l.click(); });

try {
  D = await load(); city = new City(D.jobs); const c = {}; D.jobs.forEach(j => j.p.split(', ').forEach(t => c[t] = (c[t] || 0) + 1)); $('#town').append(new Option('All of India', ''), ...Object.entries(c).filter(([t, n]) => n > 15 && t !== 'India').sort((a, b) => b[1] - a[1]).map(([t, n]) => new Option(`${t} (${F(n)})`, t)));
  const jr = D.jobs.filter(j => j.j && j.n >= 2 && /\b(junior|jr)\b/i.test(j.t)).sort((a, b) => b.n - a.n); $('#junior').hidden = !jr.length; $('#jr').replaceChildren(...jr.slice(0, 8).map(item));
  $('#howt').textContent = `${F(D.boards)} companies’ own job boards were read, last at ${new Date(D.at).toLocaleString('en-IN', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}. They list ${F(D.jobs.length)} jobs in India. ${F(D.old)} more were left out because they were posted over a year ago and are still up. The boards are read again every two hours.`;
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); const h = new URLSearchParams(location.search).get('y'); if (h && +h >= 0 && +h <= 15) { years = +h; $('#yrs').value = years; }
  if (calm) { size(); update(1); } else { intro = true; tell(); size(); run(1100); setTimeout(() => { if (intro) { intro = false; update(1500); } }, 2500); }
} catch (e) { $('#line').textContent = 'The jobs did not load. Check your connection and refresh.'; console.error(e); }
