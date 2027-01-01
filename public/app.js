import { City } from './city.js';
const $ = q => document.querySelector(q), F = n => n.toLocaleString('en-IN'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const load = async () => { for (const u of ['https://raw.githubusercontent.com/Anikesh0001/lit-windows/data/jobs.json', '/jobs.json']) try { const r = await fetch(u, { signal: AbortSignal.timeout(6000) }); if (r.ok) { const d = await r.json(); if (d.jobs?.length > 500) return d; } } catch { } throw 0; };
let D, city, years = 0, town = '', word = '', fresh = 0, savedView = false, pan = 0, shown = 12, intro = false, raf = 0, glow = 0;
const cv = $('#city'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
const fits = j => (!town || j.p.split(', ').includes(town)) && (!word || (j.t + ' ' + j.c).toLowerCase().includes(word)), top = () => years >= 15 ? 99 : years;
const lit = j => j.n != null && j.n <= top() && fits(j);
const yr = n => n === 0 ? 'zero experience' : n >= 15 ? '15 or more years' : n === 1 ? '1 year' : n + ' years';
const ago = h => { const d = (Date.now() / 36e5 - h) / 24; return d < 1 ? 'today' : d < 2 ? 'yesterday' : d < 60 ? `${d | 0} days ago` : `${d / 30.4 | 0} months ago`; };
const freshLabel = d => d === 7 ? 'past week' : d === 30 ? 'past month' : 'past 3 months';
const syncURL = () => { const p = new URLSearchParams(); if (years) p.set('y', years); if (town) p.set('city', town); if (word) p.set('q', word); if (fresh) p.set('posted', fresh); const s = p.toString(); try { history.replaceState(null, '', s ? '?' + s : location.pathname); } catch { } };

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
  let L, nl;
  if (savedView) {
    L = D.jobs.filter(j => saved[j.i]).sort((a, b) => b.h - a.h); nl = L.length;
    $('#lh').textContent = nl ? `${F(nl)} saved ${nl === 1 ? 'job' : 'jobs'}` : 'No saved jobs yet';
    $('#ln').textContent = nl ? 'Newest first. Tap “★ Saved” on a job to remove it. Saved only on this device.' : 'Tap “☆ Save” on any job and it waits for you here. Nothing leaves this device.';
  } else {
    const cut = fresh ? Date.now() / 36e5 - fresh * 24 : 0; L = D.jobs.filter(j => lit(j) && (!fresh || j.h >= cut)).sort((a, b) => b.h - a.h); nl = L.length;
    $('#lh').textContent = nl ? `${F(nl)} ${nl === 1 ? 'job says' : 'jobs say'} yes to ${yr(years)}` : fresh && n ? `Nothing posted that recently` : 'No window is lit here';
    const by = {}; L.forEach(j => by[j.c] = (by[j.c] || 0) + 1); const e = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; $('#ln').textContent = nl ? `Newest first.${fresh ? ` Only jobs from the ${freshLabel(fresh)}.` : ''} ${nl > 12 && e[1] / nl > .25 ? `${e[1]} of them are at ${e[0]}. ` : ''}Every link goes to the company’s own post.` : 'Try another city, another word, a wider time, or one more year.';
  }
  const m = Object.keys(mine).length; $('#mine').hidden = !m; $('#mine').textContent = m === 1 ? 'You applied to 1 job. Its window is green.' : `You applied to ${F(m)} jobs. Their windows are green.`; $('#get').hidden = ext || !desk;
  $('#jobs').replaceChildren(...L.slice(0, shown).map(item)); $('#more').hidden = L.length <= shown;
}
// ---------- applying. The extension fills the form; without it the same button just opens the form.
const FORM = { gh: j => `https://job-boards.greenhouse.io/embed/job_app?for=${j.b}&token=${j.i.slice(2)}`, lv: j => j.u + '/apply', ab: j => j.u + '/application' }, formOf = j => FORM[j.i.slice(0, 2)]?.(j) || j.u;
let mine = {}, asked = new Set(), ext = false; try { mine = JSON.parse(localStorage.applied || '{}'); } catch { }
let saved = {}; try { saved = JSON.parse(localStorage.saved || '{}'); } catch { }
const savedCount = () => { const n = Object.keys(saved).length, b = $('#saved'); if (b) b.textContent = n ? `★ Saved (${F(n)})` : '★ Saved'; };
const mkSave = j => { const s = el('button', 'save'), set = () => { const on = !!saved[j.i]; s.textContent = on ? '★ Saved' : '☆ Save'; s.className = on ? 'save on' : 'save'; s.setAttribute('aria-pressed', on ? 'true' : 'false'); }; set(); s.onclick = e => { e.preventDefault(); if (saved[j.i]) delete saved[j.i]; else saved[j.i] = Date.now(); try { localStorage.saved = JSON.stringify(saved); } catch { } set(); savedCount(); if (savedView) tell(); }; return s; };
const keep = () => { try { localStorage.applied = JSON.stringify(mine); } catch { } }, green = () => { D?.jobs.forEach(j => j.a = !!mine[j.i]); if (city?.b) paint(); }, desk = matchMedia('(hover: hover) and (pointer: fine)').matches;
function acts(j) { const d = el('div', 'acts'); if (mine[j.i]) { d.append(el('b', 'did', 'You applied')); const u = el('button', 'undo', 'Undo'); u.onclick = () => { delete mine[j.i]; gone[j.i] = 1; try { localStorage.unapplied = JSON.stringify(gone); } catch { } changed(j); }; d.append(u, mkSave(j)); return d; }
  const a = el('a', 'apply', 'Apply'); a.href = formOf(j); a.target = '_blank'; a.rel = 'noopener'; a.dataset.job = j.i; a.setAttribute('aria-label', `Apply: ${j.t}, ${j.c}`); a.addEventListener('click', () => { asked.add(j.i); setTimeout(() => changed(j), 400); }); d.append(a);
  if (asked.has(j.i)) { const y = el('button', '', 'I applied'); y.onclick = () => { mine[j.i] = Date.now(); delete gone[j.i]; try { localStorage.unapplied = JSON.stringify(gone); } catch { } changed(j); }; d.append(y); } else { const r = el('a', 'read', 'Read the post'); r.href = j.u; r.target = '_blank'; r.rel = 'noopener'; d.append(r); } d.append(mkSave(j)); return d; }
let gone = {}; try { gone = JSON.parse(localStorage.unapplied || '{}'); } catch { }
function changed(j) { keep(); green(); tell(); if (!$('#card').hidden && $('#card').dataset.job === j?.i) card(j); }
document.addEventListener('lit-apply', e => { ext = true; let n = 0; try { for (const i of JSON.parse(e.detail)) if (typeof i === 'string' && !mine[i] && !gone[i]) { mine[i] = Date.now(); n++; } } catch { } if (!D) return; if (n) { keep(); green(); } $('#card').hidden || acting(); tell(); });
const acting = () => { const j = D.jobs.find(j => j.i === $('#card').dataset.job); if (j) $('#ca').replaceChildren(acts(j)); };
const item = j => { const li = el('li'), a = el('a', 'job'); a.href = j.u; a.target = '_blank'; a.rel = 'noopener'; const meta = el('p', 'meta'); meta.textContent = `${j.c} · ${j.p} · posted ${ago(j.h)}`; if (Date.now() / 36e5 - j.h < 72) meta.append(' ', el('span', 'new', 'New')); a.append(el('h3', '', j.t), meta, el('p', 'q', j.w ? `“${j.w}”` : j.n === 0 ? 'Internship or trainee job. The post gives no number of years.' : '')); li.append(a, acts(j)); return li; };
const update = ms => { shown = 12; syncURL(); tell(); run(ms); };

function card(j) { const on = lit(j); $('#card').className = on ? '' : 'off'; $('#cc').textContent = `${j.c} · ${j.p} · posted ${ago(j.h)}`; $('#ct').textContent = j.t; $('#cq').textContent = j.w ? `“${j.w}”` : j.n === 0 ? 'Internship or trainee job. The post gives no number of years.' : 'The post does not say how many years it wants.'; $('#card').dataset.job = j.i; $('#ca').replaceChildren(acts(j)); $('#card').hidden = false; }
$('#cx').onclick = () => $('#card').hidden = true;
{ let sx, p0, moved, down = false; cv.onpointerdown = e => { down = true; sx = e.clientX; p0 = pan; moved = 0; }; cv.onpointermove = e => { if (!down) return; const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d)); if (moved > 6) { pan = Math.max(0, Math.min(Math.max(0, city.wide - city.W), p0 - d)); paint(); } }; cv.onpointercancel = () => down = false; cv.onpointerup = e => { down = false; if (moved > 6 || !city) return; const b = cv.getBoundingClientRect(), j = city.at(e.clientX - b.left, e.clientY - b.top, pan); j ? card(j) : $('#card').hidden = true; }; }
const exitSaved = () => { if (savedView) { savedView = false; $('#saved').classList.remove('on'); } };
$('#yrs').oninput = e => { if (!D) return; intro = false; exitSaved(); years = +e.target.value; update(520); };
$('#town').onchange = e => { intro = false; exitSaved(); town = e.target.value; update(); }; let tq; $('#q').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { if (!D) return; intro = false; exitSaved(); word = e.target.value.trim().toLowerCase(); update(); }, 250); };
$('#when').onclick = e => { const b = e.target.closest('button[data-d]'); if (!b || !D) return; exitSaved(); fresh = +b.dataset.d; intro = false; [...$('#when').children].forEach(c => c.classList.toggle('on', c === b)); update(); };
$('#saved').onclick = () => { if (!D) return; savedView = !savedView; $('#saved').classList.toggle('on', savedView); intro = false; update(); };
$('#more').onclick = () => { shown += 24; tell(); }; let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => city && size(), 150); });

// ---------- the picture to share
const words = () => { const n = D.jobs.filter(lit).length, all = D.jobs.filter(fits).length; return `I have ${yr(years)}. ${F(n)} of ${F(all)} open jobs ${town && town !== 'Remote' ? 'in ' + town : 'in India'} are open to me.\n\nHow many windows light up for you?\nhttps://litwindows.pages.dev`; };
export function picture(c, W = 1080, H = 1350) { const q = c.getContext('2d'), n = D.jobs.filter(lit).length, all = D.jobs.filter(fits).length, keep = D.jobs.map(j => j.v); D.jobs.forEach(j => j.v = lit(j) ? 1 : 0); q.setTransform(1, 0, 0, 1, 0, 0); const k = new City(D.jobs.map(j => ({ ...j }))); k.jobs.forEach((j, i) => j.v = D.jobs[i].v); D.jobs.forEach((j, i) => j.v = keep[i]); k.few = n < 400; k.layout(W, H, W - 24, 74, .58); k.base(q, 1); k.draw(q, 1, 0, n / D.jobs.length);
  q.textAlign = 'center'; q.fillStyle = '#ffcf70'; q.font = '700 250px B, sans-serif'; q.fillText(F(n), W / 2, 290); q.fillStyle = '#eef0ff'; q.font = 'italic 400 58px S, serif'; q.fillText(`of ${F(all)} open jobs ${town && town !== 'Remote' ? 'in ' + town : 'in India'}`, W / 2, 380, W - 90); q.fillText(`are open to someone with ${yr(years)}`, W / 2, 448, W - 90); const a = Object.keys(mine).length; if (a) { q.fillStyle = '#4dffa0'; q.font = '700 40px B, sans-serif'; q.fillText(a === 1 ? 'Green: the one I applied to' : `Green: the ${F(a)} I applied to`, W / 2, 516, W - 90); } q.fillStyle = '#04061a'; q.fillRect(0, H - 74, W, 74); q.fillStyle = '#ffcf70'; q.font = '700 34px B, sans-serif'; q.fillText('Every window is a real job.  litwindows.pages.dev', W / 2, H - 27, W - 60); }
$('#share').onclick = async () => { if (!D) return; await document.fonts.load('700 30px B'); await document.fonts.load('italic 400 30px S'); picture($('#pic')); $('#shot').hidden = false; $('#send').focus(); }; $('#sx').onclick = () => $('#shot').hidden = true; addEventListener('keydown', e => { if (e.key === 'Escape') $('#shot').hidden = $('#card').hidden = true; });
$('#copy').onclick = async e => { try { await navigator.clipboard.writeText(words()); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Could not copy'; } setTimeout(() => e.target.textContent = 'Copy text', 1800); };
$('#link').onclick = async e => { syncURL(); try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link copied'; } catch { e.target.textContent = 'Could not copy'; } setTimeout(() => e.target.textContent = 'Copy link', 1800); };
$('#send').onclick = () => $('#pic').toBlob(async b => { const f = new File([b], 'lit-windows.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f], text: words() }); } catch (e) { if (e.name === 'AbortError') return; } const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'lit-windows.png'; l.click(); });

try {
  D = await load(); city = new City(D.jobs); green(); savedCount();
  try { const last = +localStorage.litVisit || 0; if (last) { const nw = D.jobs.filter(j => j.h * 36e5 > last).length; if (nw) { const s = $('#since'); s.textContent = `${F(nw)} new ${nw === 1 ? 'job' : 'jobs'} since you were last here.`; s.hidden = false; } } localStorage.litVisit = Date.now(); } catch { }
  const c = {}; D.jobs.forEach(j => j.p.split(', ').forEach(t => c[t] = (c[t] || 0) + 1)); $('#town').append(new Option('All of India', ''), ...Object.entries(c).filter(([t, n]) => n > 15 && t !== 'India').sort((a, b) => b[1] - a[1]).map(([t, n]) => new Option(`${t} (${F(n)})`, t)));
  const jr = D.jobs.filter(j => j.j && j.n >= 2 && /\b(junior|jr)\b/i.test(j.t)).sort((a, b) => b.h - a.h); $('#junior').hidden = !jr.length; $('#jr').replaceChildren(...jr.slice(0, 8).map(item));
  $('#howt').textContent = `${F(D.boards)} companies’ own job boards were read, last at ${new Date(D.at).toLocaleString('en-IN', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}. They list ${F(D.jobs.length)} jobs in India. ${F(D.old)} more were left out because they were posted over a year ago and are still up. The boards are read again every two hours.`;
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); const P = new URLSearchParams(location.search), h = P.get('y'); if (h && +h >= 0 && +h <= 15) { years = +h; $('#yrs').value = years; }
  const pc = P.get('city'); if (pc && [...$('#town').options].some(o => o.value === pc)) { town = pc; $('#town').value = pc; } const pq = P.get('q'); if (pq) { word = pq.trim().toLowerCase(); $('#q').value = pq; } const pp = +P.get('posted'); if ([7, 30, 90].includes(pp)) { fresh = pp; [...$('#when').children].forEach(c => c.classList.toggle('on', +c.dataset.d === pp)); } if (years || town || word || fresh) intro = false;
  const preset = !!(years || town || word || fresh); if (calm || preset) { size(); update(1); } else { intro = true; tell(); size(); run(1100); setTimeout(() => { if (intro) { intro = false; update(1500); } }, 2500); }
} catch (e) { $('#line').textContent = 'The jobs did not load. Check your connection and refresh.'; console.error(e); }
document.dispatchEvent(new Event('lit-hello')); // an installed extension answers with the list of jobs applied to
