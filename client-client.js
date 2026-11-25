(() => {
  "use strict";

  const amountInput = document.querySelector("#calc-amount");
  const rateInput = document.querySelector("#calc-rate");
  const resultValue = document.querySelector("#calc-result");
  const copyButton = document.querySelector("#calc-copy");
  const hint = document.querySelector("#calc-hint");
  const toast = document.querySelector("#toast");
  const formatter = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  let resultText = "";

  function parseNumber(value, isPercent = false) {
    let normalized = value.trim().replace(/[\s\u00a0\u202f]/g, "").replace(/[₽$]/g, "");
    if (isPercent) normalized = normalized.replace(/%/g, "");
    normalized = normalized.replace(",", ".");
    if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;
    return Number(normalized);
  }

  function formatMoney(number) {
    return formatter.format(number).replace(/\u00a0|\u202f/g, " ");
  }

  function setHint(message, isError = false) {
    hint.textContent = message;
    hint.classList.toggle("is-error", isError);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function calculate() {
    const amountRaw = amountInput.value.trim();
    const rateRaw = rateInput.value.trim();
    const amount = parseNumber(amountRaw);
    const rate = parseNumber(rateRaw, true);
    const amountCard = amountInput.closest(".calculator-input");
    const rateCard = rateInput.closest(".calculator-input");

    amountCard.classList.toggle("is-invalid", Boolean(amountRaw) && (amount === null || amount <= 0));
    rateCard.classList.toggle("is-invalid", Boolean(rateRaw) && (rate === null || rate > 100));

    if (!amountRaw && !rateRaw) {
      resultText = "";
      resultValue.textContent = "—";
      resultValue.classList.remove("has-value");
      copyButton.disabled = true;
      setHint("Введите сумму и процент — расчёт выполнится автоматически");
      return;
    }

    if (amount === null || amount <= 0) {
      resultText = "";
      resultValue.textContent = "—";
      resultValue.classList.remove("has-value");
      copyButton.disabled = true;
      setHint("Введите сумму сделки числом больше нуля", true);
      return;
    }

    if (rate === null || rate > 100) {
      resultText = "";
      resultValue.textContent = "—";
      resultValue.classList.remove("has-value");
      copyButton.disabled = true;
      setHint("Введите процент комиссии от 0 до 100", true);
      return;
    }

    const commission = Math.round((amount * rate / 100 + Number.EPSILON) * 100) / 100;
    resultText = formatMoney(commission);
    resultValue.textContent = resultText;
    resultValue.classList.add("has-value");
    copyButton.disabled = false;
    setHint(`${formatMoney(amount)} × ${String(rate).replace(".", ",")}% = ${resultText}`);
  }

  copyButton.addEventListener("click", async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(resultText);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = resultText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    showToast("Комиссия скопирована");
  });

  amountInput.addEventListener("input", calculate);
  rateInput.addEventListener("input", calculate);
  calculate();
})();
