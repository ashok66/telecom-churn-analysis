# Who leaves, and whom to keep first

**In short.** 545 of 3,000 customers left (18.2%), and with them 43,233 of 203,219 in monthly revenue (21.3%). Those who left paid more than the average. A monthly contract, the first year and fiber internet go with leaving. 279 customers have all three, and 55.9% of them left. I would start with them.

**Data.** The customers are generated for practice, so the numbers say nothing about a real company. I removed 4 customers who were there twice and gave 30 contracts one spelling. 6 values of TotalCharges were blank. All 6 customers had tenure 0, so nothing had been billed yet, and I set 0. Dropping them would have hidden new customers. As a check I compared TotalCharges with tenure times MonthlyCharges: no row was off. The revenue lost is the same when I add it up by contract.

**What goes with leaving.** I ranked five drivers by Cramér's V, because with 3,000 customers nearly every difference has a small p-value.

| Driver | Highest | Lowest | Cramér's V |
|---|---|---|---|
| Contract | Month-to-month 29.3% | Two year 2.6% | 0.322 |
| Tenure | 0-12 months 32.1% | over 48 months 8.4% | 0.238 |
| Internet | Fiber optic 27.3% | No 4.9% | 0.232 |
| Tech support | No 23.9% | No internet service 4.9% | 0.191 |
| Payment | Electronic check 21.7% | Bank transfer 14.9% | 0.071 |

I first thought that fiber only looks bad because more of its customers are new. So I compared only new customers with a monthly contract: 55.9% left on fiber and 29.6% on DSL. Being new doesn't explain it.

**Segments.**

| Segment | Customers | Left | Monthly revenue lost |
|---|---|---|---|
| New on fiber, monthly contract | 279 | 55.9% | 14,276 |
| Settled on fiber, monthly contract | 500 | 34.2% | 15,756 |
| Monthly contract, no fiber | 879 | 18.0% | 8,380 |
| Contract of one or two years | 1,342 | 4.5% | 4,821 |

**Risk score.** One point each for a monthly contract, the first 12 months, fiber, no tech support and electronic check. 4 or 5 points are High, 2 or 3 Medium. High has 350 customers, 50.9% of whom left: 2.8 times the average. It finds 32.7% of all who left. 60.6% are in Medium, so the score is good for choosing whom to call first, not for finding everybody. I gave every sign one point so that a call agent can count it. A weighted score could do better, because payment is a much weaker sign than the contract.

**What I recommend, in this order.**

1. Offer the 279 new fiber customers a contract of one year before month 12. Measure how many of them leave in the next 6 months, against a group that gets no offer.
2. Ask fiber customers what bothers them, starting with the 500 settled ones: together they lost the most revenue. Measure complaints and leaving by month.
3. Give customers in the High tier tech support free for three months. Measure whether those who use it stay longer.

**Limits.** The data is one moment in time, so it shows what goes together, not what causes what. The score was made and measured on the same customers, so 2.8 is probably a bit too good.
