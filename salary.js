"use strict";

const salaryFactors = { gross: 1.12, basic: 0.6, allowance: 0.4, ctc: 1.17 };

function calculateIncomeTax(taxableIncome) {
  if (!Number.isFinite(taxableIncome) || taxableIncome < 0) {
    throw new RangeError("Enter valid, non-negative taxable income.");
  }
  const bands = [
    [1000000, 1500000, 0.1],
    [1500000, 2500000, 0.2],
    [2500000, 4000000, 0.27],
    [4000000, Infinity, 0.29],
  ];
  return bands.reduce((tax, [lower, upper, rate]) =>
    tax + Math.max(0, Math.min(taxableIncome, upper) - lower) * rate, 0);
}

function calculateSalary(source, amount) {
  if (!Object.hasOwn(salaryFactors, source)) {
    throw new RangeError("Unknown salary component.");
  }
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError("Enter a valid, non-negative amount.");
  }
  const salary = amount / salaryFactors[source];
  const basic = salary * 0.6;
  const allowance = salary * 0.4;
  const employerSsf = basic * 0.2;
  const employeeSsf = basic * 0.11;
  const totalSsf = employerSsf + employeeSsf;
  const gross = salary + employerSsf;
  const monthlyBonus = basic / 12;
  const ctc = gross + monthlyBonus;
  const takeHome = salary - employeeSsf;
  const annualCtc = ctc * 12;
  const annualTotalSsf = totalSsf * 12;
  const retirementDeduction = Math.min(annualTotalSsf, 500000, annualCtc / 3);
  const taxableIncome = Math.max(0, annualCtc - retirementDeduction);
  const annualTax = calculateIncomeTax(taxableIncome);
  const monthlyTax = annualTax / 12;
  const netTakeHome = takeHome - monthlyTax;
  const values = {
    salary, gross, basic, allowance, employerSsf, employeeSsf, monthlyBonus, ctc, takeHome,
    bonus: basic,
    totalSsf,
    annualSalary: salary * 12,
    annualTotalSsf,
    annualBasic: basic * 12,
    annualAllowance: allowance * 12,
    annualGross: gross * 12,
    annualEmployerSsf: employerSsf * 12,
    annualEmployeeSsf: employeeSsf * 12,
    annualCtc,
    annualTakeHome: takeHome * 12,
    retirementDeduction, taxableIncome, annualTax, monthlyTax, netTakeHome,
    annualNetTakeHome: netTakeHome * 12,
    annualNetWithBonus: takeHome * 12 + basic - annualTax,
  };
  if (!Object.values(values).every(Number.isFinite)) {
    throw new RangeError("This amount is too large to calculate. Enter a smaller amount.");
  }
  return values;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateSalary, calculateIncomeTax };
}

if (typeof document !== "undefined") {
  const inputs = Array.from(document.querySelectorAll("input"));
  const outputs = Array.from(document.querySelectorAll("[data-value]"));
  const error = document.getElementById("error");
  const formatter = new Intl.NumberFormat("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function update(source, preserveInput = true) {
    inputs.forEach((input) => input.removeAttribute("aria-invalid"));
    const amount = source.valueAsNumber;
    let values;
    try {
      values = calculateSalary(source.id, amount);
    } catch (failure) {
      if (!(failure instanceof RangeError)) throw failure;
      error.textContent = source.value === "" && !source.validity.badInput
        ? "Enter an amount to calculate your package."
        : failure.message;
      source.setAttribute("aria-invalid", "true");
      inputs.forEach((input) => { if (input !== source) input.value = ""; });
      outputs.forEach((output) => { output.textContent = "--"; });
      return;
    }
    error.textContent = "";
    inputs.forEach((input) => {
      if (!preserveInput || input !== source) input.value = values[input.id].toFixed(2);
    });
    outputs.forEach((output) => {
      output.textContent = formatter.format(values[output.dataset.value]);
    });
  }

  function reset() {
    const grossInput = document.getElementById("gross");
    grossInput.value = "112000";
    update(grossInput, false);
  }

  inputs.forEach((input) => input.addEventListener("input", () => update(input)));
  document.getElementById("reset").addEventListener("click", reset);
  reset();
}
