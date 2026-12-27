// One point for each sign that somebody may leave. Simple on purpose: a call agent can count it by hand.
const SIGNS = {
  'Month-to-month contract': (c) => c.Contract === 'Month-to-month',
  'First 12 months': (c) => c.tenure <= 12,
  'Fiber optic': (c) => c.InternetService === 'Fiber optic',
  'No tech support': (c) => c.TechSupport === 'No',
  'Pays by electronic check': (c) => c.PaymentMethod === 'Electronic check',
};
const points = (c) => Object.values(SIGNS).filter((sign) => sign(c)).length;
const tier = (c) => (points(c) >= 4 ? 'High' : points(c) >= 2 ? 'Medium' : 'Low');
module.exports = { SIGNS, points, tier };
