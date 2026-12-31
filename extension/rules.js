// Which question gets which saved detail. Anything not clearly recognised is left for the person.
const LIT = (() => {
  const norm = s => String(s || '').replace(/[*✱]|\(?(required|optional)\)?/gi, ' ').replace(/[\s\u00a0]+/g, ' ').trim().replace(/\s*:$/, '');
  const PRIVATE = /gender|\bsex\b|race|ethnic|hispanic|latino|disab|veteran|religio|caste|orientation|transgender|pronoun|age (group|range)|date of birth|\bdob\b|marital|pregnan|aadha?ar|\bpan\b|passport|criminal|convict|medical|health|bank|password/i; // never filled, never remembered
  const RULES = [ // [question, detail, not when]
    [/^(legal )?first name|^given name/i, 'first'], [/^(legal )?(last|family) name|^surname/i, 'last'], [/^preferred (first )?name/i, 'first'], [/^(full |your |legal |candidate )?name$|^full (legal )?name/i, 'full'],
    [/^(your |personal |primary )?e-?mail( address| id)?$/i, 'email'], [/^(your |primary |contact |mobile )?(phone|mobile|contact|whatsapp)( number| no\.?)?$/i, 'phone'],
    [/linked ?in/i, 'linkedin'], [/git ?hub/i, 'github'], [/^(your )?(portfolio|personal (web)?site|website)( (url|link|website))?$/i, 'site'],
    [/^(current |your )?(location|city|current city)( ?\((city|current)\))?$|^where (do you|are you) (currently )?(live|located|based|reside)/i, 'city'], [/^country( of residence)?$/i, 'country'],
    [/^(name of )?(your )?current (company|employer|organi[sz]ation|firm)|name of your current (employer|company)|^most recent (employer|company)$/i, 'company', /salary|ctc|reason|how long|since|contract|bond|notice|agree|restrict/i], [/^(what is )?(your )?(current|most recent) (job )?(title|role|designation|position)( and role)?\??$/i, 'title'],
    [/^(what('s| is) (your )?)?(the )?(your )?(current|present) (annual |yearly |fixed |total )*(ctc|compensation|salary|package)\b/i, 'ctc', /expect|variable|breakup|split/i], [/(expected|desired|target) (annual |yearly |fixed |total |base )*(ctc|compensation|salary|package)\b|^(ctc|salary|compensation) expectation/i, 'ectc', /current|bonus|variable/i],
    [/notice period/i, 'notice', /buy ?-?out|negotiable|serving|last working/i], [/^(how many )?(total )?(number of )?years of (total |overall |work |professional |full-time )*(work )?experience( do you have)?( in total)?( \(in years\))?\??$|^(what is your )?(total|overall) (years of )?(work |professional |ft |full-time )*experience\??( \(?in years\)?)?$/i, 'years'],
    [/(legally )?(authori[sz]ed|eligible|entitled|right) to work/i, 'work', /united states|\bu\.?s\.?a?\b|\buk\b|united kingdom|canada|europe|\beu\b|singapore|australia/i], [/require.{0,30}(sponsor|visa)|(need|require).{0,40}sponsorship/i, 'visa', /united states|\bu\.?s\.?a?\b|\buk\b|united kingdom|canada|europe|\beu\b|singapore|australia/i],
  ];
  const which = q => { q = norm(q); if (!q || q.length > 170 || PRIVATE.test(q)) return null; for (const [r, k, not] of RULES) if (r.test(q) && !not?.test(q)) return k; return null; };
  const value = (me, k, numeric) => { if (!me) return ''; if (k === 'full') return [me.first, me.last].filter(Boolean).join(' '); if (k === 'ctc' || k === 'ectc') { const v = parseFloat(me[k]); return !Number.isFinite(v) ? '' : numeric ? String(Math.round(v * 1e5)) : v + ' LPA'; } if (k === 'notice') return me.notice === '' || me.notice == null ? '' : numeric ? String(me.notice) : +me.notice === 0 ? 'Immediate (0 days)' : me.notice + ' days'; return me[k] == null ? '' : String(me[k]); };
  // Picks the one option that truly matches, or -1.
  function option(me, k, list) {
    const o = list.map(s => norm(s).toLowerCase()), v = String(value(me, k, true)).toLowerCase(); if (!v) return -1; const one = f => { const m = o.map((s, i) => f(s) ? i : -1).filter(i => i >= 0); return m.length === 1 ? m[0] : -1; };
    if (k === 'work' || k === 'visa') return one(s => new RegExp('^' + v + '\\b').test(s));
    if (k === 'notice' || k === 'years') { const n = parseFloat(v), hit = o.map((s, i) => { if (/immediate/.test(s) && !/\d/.test(s)) return k === 'notice' && n === 0 ? i : -1; let m = (s.match(/\d+(\.\d+)?/g) || []).map(Number); if (!m.length) return -1; if (k === 'notice' && /month/.test(s)) m = m.map(x => x * 30); if (/(more than|over|above|>|\+)/.test(s)) return n > m[0] || (/\+/.test(s) && n === m[0]) ? i : -1; if (/(less than|under|below|<|up ?to|within)/.test(s)) return n < m[0] || (/up ?to|within/.test(s) && n === m[0]) ? i : -1; return (m.length > 1 ? n >= m[0] && n <= m[1] : n === m[0]) ? i : -1; }).filter(i => i >= 0); return hit.length === 1 ? hit[0] : -1; }
    const e = one(s => s === v); if (e >= 0) return e; return one(s => s.startsWith(v + ' ') || s.startsWith(v + ',') || s.startsWith(v + '+'));
  }
  return { norm, which, value, option, PRIVATE };
})(); if (typeof module !== 'undefined') module.exports = LIT;
