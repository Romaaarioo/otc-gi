(() => {
  "use strict";

  const currentOptions = document.querySelector("#current-tariff-options");
  const newOptions = document.querySelector("#new-tariff-options");
  const draftText = document.querySelector("#draft-text");
  const copyButton = document.querySelector("#copy-button");
  const toast = document.querySelector("#toast");

  let currentTariff = "Personal Broker";
  let newTariff = "Investor";

  function render() {
    if (!currentTariff || !newTariff) {
      draftText.textContent = "Выберите текущий и новый тариф.";
      copyButton.disabled = true;
      return;
    }

    if (currentTariff === newTariff) {
      draftText.textContent = "Новый тариф должен отличаться от текущего.";
      copyButton.disabled = true;
      return;
    }

    draftText.textContent =
      `Прошу сменить текущий тарифный план ${currentTariff} на новый тарифный план ${newTariff}.`;
    copyButton.disabled = false;
  }

  function bindTariffGroup(group, onSelect) {
    group.querySelectorAll(".tariff-choice").forEach((button) => {
      button.addEventListener("click", () => {
        group.querySelectorAll(".tariff-choice").forEach((item) => {
          item.setAttribute("aria-pressed", String(item === button));
        });
        onSelect(button.dataset.tariff);
        render();
      });
    });
  }

  bindTariffGroup(currentOptions, (value) => {
    currentTariff = value;
  });

  bindTariffGroup(newOptions, (value) => {
    newTariff = value;
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draftText.textContent);
      toast.textContent = "Текст поручения скопирован";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(draftText);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      toast.textContent = "Выделите и скопируйте текст вручную";
    }
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2200);
  });

  render();
})();
