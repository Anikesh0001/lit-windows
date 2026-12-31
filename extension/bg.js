// Remembers which job was clicked on Lit Windows, so only a real click there starts a fill. Nothing is sent anywhere.
const S = chrome.storage;
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
chrome.runtime.onInstalled.addListener(d => { if (d.reason === 'install') chrome.runtime.openOptionsPage(); });
const formKey = u => { try { const x = new URL(u); return x.hostname.includes('greenhouse') ? 'gh' + (x.searchParams.get('token') || x.pathname.match(/\d{6,}/)?.[0] || '') : x.pathname.toLowerCase().split('/').find(p => /^[0-9a-f-]{36}$/.test(p)) || x.pathname.split('/')[2]?.split('-')[0] || ''; } catch { return ''; } };
const site = s => s.url?.startsWith('https://litwindows.pages.dev/');
let line = Promise.resolve(); // one at a time, so two quick clicks cannot overwrite each other
chrome.runtime.onMessage.addListener((m, from, reply) => { line = line.then(async () => {
  if (m.t === 'expect' && site(from)) { const { expect = {} } = await S.session.get('expect'); const now = Date.now(); for (const k in expect) if (now - expect[k].at > 6e5) delete expect[k]; expect[formKey(m.url)] = { id: m.id, at: now }; await S.session.set({ expect }); return reply(1); }
  if (m.t === 'hello') { const { expect = {} } = await S.session.get('expect'), e = expect[formKey(from.url)]; const d = await S.local.get(['me', 'answers']); return reply({ me: d.me || null, answers: d.answers || {}, id: e && Date.now() - e.at < 6e5 ? e.id : null }); }
  if (m.t === 'resume') return reply((await S.local.get('resume')).resume || null);
  if (m.t === 'answers') { const { answers = {} } = await S.local.get('answers'); Object.assign(answers, m.add); const k = Object.keys(answers); while (k.length > 300) delete answers[k.shift()]; await S.local.set({ answers }); return reply(1); }
  if (m.t === 'applied' && typeof m.id === 'string') { const { applied = {} } = await S.local.get('applied'); applied[m.id] = Date.now(); await S.local.set({ applied }); return reply(1); }
  if (m.t === 'list' && site(from)) return reply(Object.keys((await S.local.get('applied')).applied || {}));
  if (m.t === 'open') { chrome.runtime.openOptionsPage(); return reply(1); }
  reply(null);
}).catch(() => reply(null)); return true; });
