const SL = String.fromCharCode(47);
const SL2 = SL + SL;
const h4 = n => (((n % 65536) + 65536) % 65536).toString(16).toUpperCase().padStart(4, '0');
const uh = s => parseInt(s, 16);
const rv = s => s.split('').reverse().join('');
const fl = s => s.toUpperCase().replace(/[0-9A-F]/g, c => 'FEDCBA9876543210'['0123456789ABCDEF'.indexOf(c)]);
const m8 = h => [0,1,2,3].map(i => Math.floor(Math.random()*10) + h[i]).join('');
const um8 = b => { const c = b.replace(/[^0-9A-Fa-f]/g,''); return c.length < 8 ? c : c[1]+c[3]+c[5]+c[7]; };

function enc(t, p) {
  if (!t) return '';
  const a = Array.from(t).map(c => h4(c.charCodeAt(0)));

  if (p === 31) return a.map(c => c.slice(0,2) + '00A0' + c.slice(2)).join(SL);
  if (p === 32) return a.map(c => c + SL + h4(uh(c)+5) + SL + c).join(' ' + SL2 + ' ');
  if (p === 33) return a.map(c => c + SL + '0420' + SL + '0336').join(SL);
  if (p === 34) return a.map(c => '26' + c.slice(2)).join(SL);
  if (p === 35) return t.split(' ').map(w => {
    const L = w.length;
    return Array.from(w).map(ch => h4(ch.charCodeAt(0) + L)).join(SL);
  }).join(' ' + SL2 + ' ');
  if (p === 36) return a.map((c, i) => {
    const base = parseInt(c.slice(0,2), 16);
    return (base + i).toString(16).toUpperCase().padStart(2,'0') + c.slice(2);
  }).join(SL);
  if (p === 37) return ['041F','0420','0418','0412','0415','0422','0020','25A0'].concat(a, ['25A1','0020','041F','041E','041A','0410']).join(SL);
  if (p === 38) {
    let keys = '';
    const res = a.map((c, i) => {
      const pos = i % 4;
      keys += c[pos];
      return c.slice(0, pos) + '?' + c.slice(pos + 1);
    });
    return res.join(SL) + ' ' + SL2 + ' ' + keys.padStart(4, '0');
  }
  if (p === 39) {
    const d = a.length % 2 ? [...a, '0020'] : a, r = [];
    for (let i = 0; i < d.length; i += 2) {
      r.push(d[i+1].slice(0,2) + d[i].slice(2));
      r.push(rv(d[i].slice(0,2) + d[i+1].slice(2)));
    }
    return r.join(SL);
  }
  if (p === 40) return a.map(c => m8(fl('26' + c.slice(2)))).join(SL);

  if (p === 41) return a.map((c, i) => '0x' + ((i+1)*16).toString(16).toUpperCase() + ':' + c).join(SL);
  if (p === 42) {
    const odd = a.filter((_,i) => i%2 === 0);
    const even = a.filter((_,i) => i%2 === 1).reverse();
    return odd.join(SL) + ' ' + SL2 + ' ' + even.join(SL);
  }
  if (p === 43) return a.map(c => {
    const s = c.slice(1);
    const cnt = (s.match(/[0-9]/g) || []).length;
    return s + cnt;
  }).join(SL);
  if (p === 44) return 'Я ' + a.map(c => '200C' + c + '200C').join(' СЛОВО ') + ' ЗДЕСЬ';
  if (p === 45) return [...a].reverse().join(SL) + ' ' + SL2 + '0000' + SL2 + ' ' + a.map(c => h4(uh(c)+2)).join(SL);
  if (p === 46) return a.map(c => 'ERR_0x' + c.slice(0,2) + '_' + c.slice(2)).join(SL);
  if (p === 47) return a.map(c => c[2] + c[1] + c[0] + c[3] + c[1]).join(SL);
  if (p === 48) {
    const tape = a.join('');
    const shifted = tape.slice(1) + tape[0];
    return (shifted.match(/.{1,4}/g) || []).join(SL);
  }
  if (p === 49) return a.map(c => h4(uh(c)-1) + ':' + h4(uh(c)+1)).join(SL);
  if (p === 50) {
    const p43 = a.map(c => c.slice(1) + (c.slice(1).match(/[0-9]/g)||[]).length).join('');
    const p48 = p43.slice(1) + p43[0];
    return (p48.match(/.{1,4}/g) || []).map(b => 'ERR_0x' + b.slice(0,2) + '_' + b.slice(2)).join(SL);
  }
  return '';
}

function dec(raw, p) {
  if (!raw) return '';
  const ts = a => a.map(h => isNaN(uh(h)) ? '' : String.fromCharCode(uh(h))).join('');

  if (p === 31) return ts(raw.split(SL).map(b => b.replace(/00A0/gi, '')));
  if (p === 32) return ts(raw.split(SL2).map(tr => tr.trim().split(SL)[0]));
  if (p === 33) {
    const pt = raw.split(SL);
    const clean = [];
    for (let i = 0; i < pt.length; i++) {
      if (pt[i+1] === '0336') { i++; continue; }
      clean.push(pt[i]);
    }
    return ts(clean);
  }
  if (p === 34) return ts(raw.split(SL).map(c => '04' + c.slice(2)));
  if (p === 35) return raw.split(SL2).map(w => {
    const pt = w.trim().split(SL).filter(Boolean);
    return ts(pt.map(c => h4(uh(c) - pt.length)));
  }).join(' ');
  if (p === 36) return ts(raw.split(SL).map((c, i) => {
    const base = parseInt(c.slice(0,2), 16);
    return (base - i).toString(16).toUpperCase().padStart(2,'0') + c.slice(2);
  }));
  if (p === 37) {
    const pt = raw.split(SL);
    const i1 = pt.indexOf('25A0'), i2 = pt.indexOf('25A1');
    return (i1 >= 0 && i2 > i1) ? ts(pt.slice(i1 + 1, i2)) : 'Маркеры 25A0...25A1 не найдены';
  }
  if (p === 38) {
    const parts = raw.split(SL2);
    const left = (parts[0] || '').trim();
    const right = (parts[1] || '').trim();
    const pt = left.split(SL);
    const keys = right.slice(-pt.length);
    return ts(pt.map((c, i) => c.replace('?', keys[i] || '0')));
  }
  if (p === 39) {
    const pt = raw.split(SL), r = [];
    for (let i = 0; i < pt.length; i += 2) {
      if (!pt[i+1]) break;
      const b2 = rv(pt[i+1]);
      r.push(b2.slice(0,2) + pt[i].slice(2));
      r.push(pt[i].slice(0,2) + b2.slice(2));
    }
    return ts(r).trim();
  }
  if (p === 40) return ts(raw.split(SL).map(b => '04' + fl(um8(b)).slice(2)));

  if (p === 41) return ts(raw.split(SL).map(b => b.split(':')[1] || ''));
  if (p === 42) {
    const parts = raw.split(SL2);
    const l = (parts[0] || '').trim().split(SL).filter(Boolean);
    const even = (parts[1] || '').trim().split(SL).filter(Boolean).reverse();
    const res = [];
    for (let i = 0; i < l.length; i++) { res.push(l[i]); if (even[i]) res.push(even[i]); }
    return ts(res);
  }
  if (p === 43) return ts(raw.split(SL).map(b => '0' + b.slice(0,3)));
  if (p === 44) {
    const m = raw.match(/200C([0-9A-Fa-f]{4})200C/gi) || [];
    return ts(m.map(x => x.slice(4,8)));
  }
  if (p === 45) {
    const left = raw.split(SL2 + '0000' + SL2)[0].trim().split(SL).reverse();
    return ts(left);
  }
  if (p === 46) return ts(raw.split(SL).map(b => b.replace(/ERR_0x|_/gi, '')));
  if (p === 47) return ts(raw.split(SL).map(b => b[2] + b[1] + b[0] + b[3]));
  if (p === 48) {
    const tape = raw.split(SL).join('');
    const orig = tape.slice(-1) + tape.slice(0, -1);
    return ts(orig.match(/.{1,4}/g) || []);
  }
  if (p === 49) return ts(raw.split(SL).map(pair => h4(uh(pair.split(':')[0]) + 1)));
  if (p === 50) {
    const tape = raw.split(SL).map(b => b.replace(/ERR_0x|_/gi, '')).join('');
    const unshifted = tape.slice(-1) + tape.slice(0, -1);
    const blocks = unshifted.match(/.{1,4}/g) || [];
    return ts(blocks.map(b => '0' + b.slice(0,3)));
  }
  return '';
}

function runApp(mode) {
  const p = +document.getElementById('sel').value;
  const inp = document.getElementById('inp').value;
  document.getElementById('out').value = mode === 'enc' ? enc(inp, p) : dec(inp, p);
}
function copyOut() {
  const o = document.getElementById('out');
  if (o.value) { o.select(); navigator.clipboard.writeText(o.value); }
}
function clearOut() {
  document.getElementById('inp').value = '';
  document.getElementById('out').value = '';
}
