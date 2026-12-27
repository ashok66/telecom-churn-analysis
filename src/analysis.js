// KPIs, drivers, tests, segments and the risk score: tables in reports/, charts in reports/figures/, dashboard/index.html
const { writeFileSync } = require('node:fs');
const { read, clean } = require('./cleaning');
const { tier } = require('./scoring');
const { rows } = clean(read('data/raw/customers.csv'));

const left = (list) => list.filter((c) => c.Churn === 'Yes');
const rate = (list) => (list.length ? left(list).length / list.length : 0);
const sum = (list) => list.reduce((n, c) => n + c.MonthlyCharges, 0);
const percent = (n) => `${(n * 100).toFixed(1)}%`;
const band = (c) => (c.tenure <= 12 ? '0-12 months' : c.tenure <= 24 ? '13-24 months' : c.tenure <= 48 ? '25-48 months' : 'over 48 months');
const group = (key) => {
  const all = new Map();
  for (const c of rows) all.set(key(c), [...(all.get(key(c)) ?? []), c]);
  return [...all].sort((a, b) => rate(b[1]) - rate(a[1]));
};

// Chi-square against "leaving has nothing to do with it", and Cramér's V (0 none, 1 complete) for how strong it is.
function chi(groups) {
  const overall = rate(rows);
  let x = 0;
  for (const [, list] of groups) for (const [seen, expected] of [[left(list).length, list.length * overall], [list.length - left(list).length, list.length * (1 - overall)]]) x += (seen - expected) ** 2 / expected;
  return { x, df: groups.length - 1, v: Math.sqrt(x / rows.length) };
}
const LIMIT = { 1: 10.83, 2: 13.82, 3: 16.27 }; // above it p < 0.001

const DRIVERS = { Contract: (c) => c.Contract, 'Tenure band': band, 'Internet service': (c) => c.InternetService, 'Tech support': (c) => c.TechSupport, 'Payment method': (c) => c.PaymentMethod };
const drivers = Object.entries(DRIVERS).map(([name, key]) => ({ name, groups: group(key), ...chi(group(key)) })).sort((a, b) => b.v - a.v);
writeFileSync('reports/drivers.csv', ['driver,highest_group,highest_rate,lowest_group,lowest_rate,chi_square,df,p,cramers_v', ...drivers.map((d) => [d.name, d.groups[0][0], percent(rate(d.groups[0][1])), d.groups.at(-1)[0], percent(rate(d.groups.at(-1)[1])), d.x.toFixed(1), d.df, d.x > LIMIT[d.df] ? '<0.001' : '>=0.001', d.v.toFixed(3)].join(','))].join('\n') + '\n');

const SEGMENTS = {
  'New on fiber, monthly contract': (c) => c.Contract === 'Month-to-month' && c.InternetService === 'Fiber optic' && c.tenure <= 12,
  'Settled on fiber, monthly contract': (c) => c.Contract === 'Month-to-month' && c.InternetService === 'Fiber optic' && c.tenure > 12,
  'Monthly contract, no fiber': (c) => c.Contract === 'Month-to-month' && c.InternetService !== 'Fiber optic',
  'Contract of one or two years': (c) => c.Contract !== 'Month-to-month',
};
const segments = Object.entries(SEGMENTS).map(([name, is]) => { const list = rows.filter(is); return { name, n: list.length, rate: rate(list), lost: sum(left(list)) }; });
writeFileSync('reports/segments.csv', ['segment,customers,churn_rate,monthly_revenue_lost', ...segments.map((s) => [`"${s.name}"`, s.n, percent(s.rate), s.lost.toFixed(0)].join(','))].join('\n') + '\n');

const tiers = ['High', 'Medium', 'Low'].map((t) => { const list = rows.filter((c) => tier(c) === t); return { t, n: list.length, rate: rate(list), lift: rate(list) / rate(rows), share: left(list).length / left(rows).length }; });
writeFileSync('reports/risk_tiers.csv', ['tier,customers,churn_rate,lift,share_of_all_churners', ...tiers.map((t) => [t.t, t.n, percent(t.rate), t.lift.toFixed(2), percent(t.share)].join(','))].join('\n') + '\n');

function chart(file, title, bars) {
  const most = Math.max(...bars.map((b) => b[1])), H = 60 + bars.length * 42;
  writeFileSync(`reports/figures/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${H}" font-family="sans-serif" font-size="14"><rect width="720" height="${H}" fill="#fff"/><text x="16" y="28" font-size="17" font-weight="bold">${title}</text>${bars.map(([name, value], i) => `<text x="250" y="${72 + i * 42}" text-anchor="end">${name}</text><rect x="260" y="${54 + i * 42}" width="${((value / most) * 380).toFixed(1)}" height="26" fill="#2b6cb0"/><text x="${(268 + (value / most) * 380).toFixed(1)}" y="${72 + i * 42}">${percent(value)}</text>`).join('')}</svg>\n`);
}
for (const d of drivers) chart(d.name.toLowerCase().replaceAll(' ', '_'), `Churn rate by ${d.name.toLowerCase()}`, d.groups.map(([name, list]) => [name, rate(list)]));
chart('segments', 'Churn rate by segment', segments.map((s) => [s.name, s.rate]));
chart('risk_tiers', 'Churn rate by risk tier', tiers.map((t) => [t.t, t.rate]));

// The dashboard is one file without a server: open it in a browser.
const data = JSON.stringify(rows.map((c) => [c.Contract, c.InternetService, band(c), tier(c), c.MonthlyCharges, c.Churn === 'Yes' ? 1 : 0]));
writeFileSync('dashboard/index.html', `<!doctype html><html lang="en"><meta charset="utf-8"><title>Churn dashboard</title><style>body{font:16px sans-serif;margin:2rem auto;max-width:50rem}select{font:inherit;margin-right:1rem}.k{display:flex;gap:1rem;margin:1rem 0}.k div{border:1px solid #ccc;border-radius:8px;padding:1rem;flex:1}.k b{display:block;font-size:1.6rem}.bar{background:#2b6cb0;height:1.2rem}</style>
<h1>Who leaves?</h1><p>Generated data, for practice.</p><div id="f"></div><div class="k" id="k"></div><h2>Churn rate by risk tier</h2><div id="t"></div>
<script>const D=${data},F=['Contract','Internet','Tenure'];
f.innerHTML=F.map((n,i)=>'<label>'+n+' <select><option value="">All</option>'+[...new Set(D.map(r=>r[i]))].sort().map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('');
const S=[...document.querySelectorAll('select')],p=l=>l.length?(100*l.filter(r=>r[5]).length/l.length).toFixed(1)+'%':'-';
function show(){const l=D.filter(r=>S.every((s,i)=>!s.value||r[i]===s.value));k.innerHTML=[['Customers',l.length],['Churn rate',p(l)],['Monthly revenue lost',Math.round(l.filter(r=>r[5]).reduce((n,r)=>n+r[4],0)).toLocaleString('en')]].map(x=>'<div>'+x[0]+'<b>'+x[1]+'</b></div>').join('');t.innerHTML=['High','Medium','Low'].map(n=>{const g=l.filter(r=>r[3]===n);return '<p>'+n+' ('+g.length+'): '+p(g)+'</p><div class="bar" style="width:'+(g.length?p(g):0)+'"></div>'}).join('')}
S.forEach(s=>s.onchange=show);show()</script></html>\n`);

const lost = sum(left(rows)), again = group((c) => c.Contract).reduce((n, [, list]) => n + sum(left(list)), 0);
if (Math.abs(lost - again) > 0.01) throw new Error('the revenue lost does not add up');
console.log(`customers ${rows.length}, left ${left(rows).length} (${percent(rate(rows))}), monthly revenue ${sum(rows).toFixed(0)}, lost ${lost.toFixed(0)} (${percent(lost / sum(rows))})`);
const [fiber, dsl] = ['Fiber optic', 'DSL'].map((s) => rows.filter((c) => c.InternetService === s && c.Contract === 'Month-to-month' && c.tenure <= 12));
console.log(`new and monthly: fiber ${percent(rate(fiber))} of ${fiber.length}, DSL ${percent(rate(dsl))} of ${dsl.length}`);
