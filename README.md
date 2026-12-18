# Salary Studio

A dependency-free, responsive salary calculator. Open `index.html` in a browser;
keep `salary.js` alongside it. No build, account, or internet connection is needed.

Edit gross, basic, allowance, or monthly CTC to recalculate the package. All
amounts are NPR. "Gross pay" uses the payslip definition, including employer SSF.
The initial salary subtotal of 100,000 (payslip gross of 112,000) is an example.

## Company-specific rules

- Salary subtotal is basic + allowance. Basic is 60% of this subtotal;
  allowance is 40%.
- Employer SSF is 20% of basic, not gross.
- Employee SSF is 11% of basic, not gross.
- Payslip gross = salary subtotal + employer SSF = subtotal * 1.12.
- The payslip deducts both SSF contributions together: 31% of basic.
- Annual Dashain bonus equals one month's basic.
- Monthly CTC = payslip gross + basic / 12 = subtotal * 1.17. Do not add employer
  SSF again: it is already in payslip gross.
- Regular take-home before tax = payslip gross - combined SSF
  = subtotal - employee SSF = subtotal * 0.934; it excludes the annual bonus.

Annual amounts are based on 12 identical months. These are the supplied
company SSF rules, not an interpretation of statutory SSF rules. SSF accounting
matches the supplied payslip; the Dashain rule remains as originally supplied
because the payslip does not show a bonus.

## Estimated income tax (FY 2083/84)

Assumes a resident employee enrolled in SSF for a full year:

- Annual assessable income = annual payslip gross + one basic-salary bonus.
- Eligible retirement deduction = the lowest of combined annual employer and
  employee SSF, NPR 500,000, and one-third of annual assessable income.
- Taxable income = assessable income - eligible retirement deduction.
- First NPR 1,000,000 is exempt for SSF contributors. Marginal rates on the next
  bands are 10% to 1,500,000; 20% to 2,500,000; 27% to 4,000,000; 29% above.
- Monthly estimated tax = annual tax / 12, including the tax on Dashain bonus.
- Regular after-tax take-home excludes bonus cash. Annual net including bonus
  adds that bonus once and subtracts annual tax once.

No other income, deductions, rebates or additional SSF on the bonus are assumed.
Actual payroll withholding can differ. Tax figures are estimates, not filing advice.
Published secondary guidance:
[tax slabs](https://cma.com.np/knowledge-centre/articles/fy-2083-84-individual-income-tax-rates-in-nepal.html)
and [SSF deduction treatment](https://www.sundargautam.com.np/blog/nepal-salary-tax-calculation-2083-84/).
Confirm applicability with payroll; other fiscal years are not supported.

Derived amounts are displayed to two decimal places; calculations use unrounded
values. Salary data stays in the browser and is not stored.

Run calculation tests with `node --test salary.test.cjs`.

To serve locally, run `python3 -m http.server 8080 --bind 127.0.0.1` from this
directory and open `http://localhost:8080`.
