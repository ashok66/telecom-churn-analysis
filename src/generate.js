// Makes data/raw/customers.csv: 3,000 invented customers with the columns that matter in the Telco churn data.
// The same seed gives the same file. Mistakes are put in on purpose, so that there is something to clean.
const { writeFileSync } = require('node:fs');
let seed = 20261227;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (pairs) => {
  let r = random();
  for (const [value, share] of pairs) if ((r -= share) < 0) return value;
  return pairs.at(-1)[0];
};
const rows = [];
for (let i = 1; i <= 3000; i++) {
  const contract = pick([['Month-to-month', 0.55], ['One year', 0.21], ['Two year', 0.24]]);
  const tenure = i % 430 === 0 ? 0 : 1 + Math.floor(random() ** (contract === 'Month-to-month' ? 1.8 : 0.8) * 72);
  const internet = pick([['Fiber optic', 0.44], ['DSL', 0.34], ['No', 0.22]]);
  const support = internet === 'No' ? 'No internet service' : pick([['Yes', 0.37], ['No', 0.63]]);
  const payment = pick([['Electronic check', 0.34], ['Mailed check', 0.22], ['Bank transfer', 0.22], ['Credit card', 0.22]]);
  const monthly = { 'Fiber optic': 80, DSL: 48, No: 20 }[internet] + (support === 'Yes' ? 5 : 0) + random() * 20;
  let risk = -2.6 + { 'Month-to-month': 1.6, 'One year': 0, 'Two year': -1.3 }[contract] - tenure * 0.022;
  risk += { 'Fiber optic': 0.95, DSL: 0, No: -0.7 }[internet] + (support === 'No' ? 0.45 : 0) + (payment === 'Electronic check' ? 0.45 : 0);
  const churn = tenure > 0 && random() < 1 / (1 + Math.exp(-risk)) ? 'Yes' : 'No';
  rows.push([`C${String(i).padStart(5, '0')}`, tenure, i % 97 === 0 ? contract.toLowerCase() : contract, internet, support, payment, monthly.toFixed(2), tenure === 0 ? ' ' : (monthly * tenure).toFixed(2), churn]);
}
for (const n of [120, 960, 1800, 2400]) rows.push(rows[n]); // four customers are there twice
writeFileSync('data/raw/customers.csv', ['customerID,tenure,Contract,InternetService,TechSupport,PaymentMethod,MonthlyCharges,TotalCharges,Churn', ...rows.map((r) => r.join(','))].join('\n') + '\n');
console.log(`${rows.length} rows written`);
