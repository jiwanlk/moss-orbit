const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateSalary, calculateIncomeTax } = require("./salary.js");

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-12,
    `${actual} should equal ${expected}`);
}

test("all four editable components derive the same package", () => {
  for (const [source, amount] of Object.entries({
    gross: 112000, basic: 60000, allowance: 40000, ctc: 117000,
  })) {
    const salary = calculateSalary(source, amount);
    for (const [key, expected] of Object.entries({
      salary: 100000, gross: 112000, basic: 60000, allowance: 40000,
      employerSsf: 12000, employeeSsf: 6600, monthlyBonus: 5000,
      ctc: 117000, takeHome: 93400, bonus: 60000, totalSsf: 18600,
      annualSalary: 1200000, annualTotalSsf: 223200,
      annualBasic: 720000, annualAllowance: 480000, annualGross: 1344000,
      annualEmployerSsf: 144000, annualEmployeeSsf: 79200,
      annualCtc: 1404000, annualTakeHome: 1120800,
    })) close(salary[key], expected);
  }
});

test("fractional values maintain the split and count the bonus once annually", () => {
  const salary = calculateSalary("ctc", 123456.78);
  close(salary.ctc, 123456.78);
  close(salary.basic + salary.allowance, salary.salary);
  close(salary.basic / salary.salary, 0.6);
  close(salary.annualCtc, salary.annualGross + salary.bonus);
  close(salary.takeHome, salary.gross - salary.totalSsf);
  close(salary.annualTakeHome, salary.takeHome * 12);
});

test("matches payslip accounting from every editable component", () => {
  for (const [source, amount] of Object.entries({
    gross: 78400, basic: 42000, allowance: 28000, ctc: 81900,
  })) {
    const salary = calculateSalary(source, amount);
    for (const [key, expected] of Object.entries({
      salary: 70000, gross: 78400, basic: 42000, allowance: 28000,
      employerSsf: 8400, employeeSsf: 4620, totalSsf: 13020,
      takeHome: 65380, monthlyBonus: 3500, ctc: 81900, annualCtc: 982800,
    })) close(salary[key], expected);
    close(salary.gross - salary.totalSsf, salary.takeHome);
  }
});

test("zero is a valid package", () => {
  for (const source of ["gross", "basic", "allowance", "ctc"]) {
    assert.ok(Object.values(calculateSalary(source, 0)).every((amount) => amount === 0));
  }
});

test("invalid amounts, unknown components and overflow are rejected", () => {
  for (const amount of [-1, NaN, Infinity, -Infinity, "1000", Number.MAX_VALUE]) {
    assert.throws(() => calculateSalary("gross", amount), RangeError);
  }
  for (const source of ["unknown", "toString", "__proto__"]) {
    assert.throws(() => calculateSalary(source, 1000), RangeError);
  }
});

test("SSF exemption and progressive tax at every bracket boundary", () => {
  for (const [income, expected, nextRate] of [
    [0, 0, 0], [1000000, 0, 0.1], [1500000, 50000, 0.2],
    [2500000, 250000, 0.27], [4000000, 655000, 0.29],
  ]) {
    close(calculateIncomeTax(income), expected);
    close(calculateIncomeTax(income + 1), expected + nextRate);
  }
  close(calculateIncomeTax(5000000), 945000);
  close(calculateIncomeTax(1200000.5), 20000.05);
  for (const value of [-1, NaN, Infinity, "1000"]) {
    assert.throws(() => calculateIncomeTax(value), RangeError);
  }
});

test("tax includes bonus and deducts combined SSF without double-counting employer SSF", () => {
  const values = calculateSalary("basic", 60000);
  close(values.retirementDeduction, 223200);
  close(values.taxableIncome, 1180800);
  close(values.annualTax, 18080);
  close(values.monthlyTax, 18080 / 12);
  close(values.netTakeHome, 93400 - 18080 / 12);
  close(values.annualNetWithBonus, 1120800 + 60000 - 18080);
  close(values.annualNetTakeHome + values.bonus, values.annualNetWithBonus);
  const payslip = calculateSalary("basic", 42000);
  close(payslip.taxableIncome, 826560);
  close(payslip.annualTax, 0);
  close(payslip.netTakeHome, 65380);
});

test("retirement deduction is capped for high salary, tax remains progressive", () => {
  const values = calculateSalary("basic", 180000);
  close(values.annualTotalSsf, 669600);
  close(values.retirementDeduction, 500000);
  close(values.taxableIncome, 3712000);
  close(values.annualTax, 577240);
  close(values.netTakeHome, values.takeHome - values.annualTax / 12);
});
