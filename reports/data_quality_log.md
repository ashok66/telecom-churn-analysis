# Data-quality log

3004 rows before cleaning, 3000 after.

| Column | What was wrong | Rows | What I did |
|---|---|---|---|
| customerID | The same customer twice | 4 | Kept the first row: the copies are identical |
| Contract | Written in small letters | 30 | One spelling for each contract |
| TotalCharges | Blank | 6 | Set to 0: all 6 have tenure 0, so nothing was billed yet. Dropping them would hide new customers |
| TotalCharges | Not close to tenure x MonthlyCharges | 0 | Nothing to do |
