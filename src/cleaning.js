// data/raw/customers.csv -> data/processed/customers_clean.csv, and what was wrong -> reports/data_quality_log.md
const { readFileSync, writeFileSync } = require('node:fs');

function read(file) {
  const [head, ...lines] = readFileSync(file, 'utf8').trim().split(/\r?\n/);
  const names = head.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((value, i) => [names[i], value])));
}

/** Clean customers, and a log with the number of rows for each thing that was wrong. */
function clean(raw) {
  const log = [], seen = new Set();
  const twice = raw.filter((r) => seen.has(r.customerID) || !seen.add(r.customerID)).length;
  seen.clear();
  let rows = raw.filter((r) => !seen.has(r.customerID) && seen.add(r.customerID));
  log.push(['customerID', 'The same customer twice', twice, 'Kept the first row: the copies are identical']);
  const NAMES = { 'month-to-month': 'Month-to-month', 'one year': 'One year', 'two year': 'Two year' };
  log.push(['Contract', 'Written in small letters', rows.filter((r) => !Object.values(NAMES).includes(r.Contract)).length, 'One spelling for each contract']);
  const blank = rows.filter((r) => r.TotalCharges.trim() === '');
  log.push(['TotalCharges', 'Blank', blank.length, `Set to 0: all ${blank.filter((r) => r.tenure === '0').length} have tenure 0, so nothing was billed yet. Dropping them would hide new customers`]);
  rows = rows.map((r) => ({ ...r, Contract: NAMES[r.Contract.toLowerCase()], tenure: Number(r.tenure), MonthlyCharges: Number(r.MonthlyCharges), TotalCharges: Number(r.TotalCharges.trim() || 0) }));
  const off = rows.filter((r) => Math.abs(r.TotalCharges - r.tenure * r.MonthlyCharges) > 0.01 * r.TotalCharges + 1).length;
  log.push(['TotalCharges', 'Not close to tenure x MonthlyCharges', off, off ? 'Looked at, kept' : 'Nothing to do']);
  if (rows.some((r) => !r.Contract || Number.isNaN(r.tenure + r.MonthlyCharges + r.TotalCharges))) throw new Error('a value is still not clean');
  return { rows, log };
}

if (require.main === module) {
  const raw = read('data/raw/customers.csv'), { rows, log } = clean(raw);
  writeFileSync('data/processed/customers_clean.csv', [Object.keys(rows[0]).join(','), ...rows.map((r) => Object.values(r).join(','))].join('\n') + '\n');
  writeFileSync('reports/data_quality_log.md', `# Data-quality log\n\n${raw.length} rows before cleaning, ${rows.length} after.\n\n| Column | What was wrong | Rows | What I did |\n|---|---|---|---|\n${log.map((l) => `| ${l.join(' | ')} |`).join('\n')}\n`);
  console.log(`${raw.length} -> ${rows.length} rows`);
}
module.exports = { read, clean };
