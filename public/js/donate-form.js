(function initUlDonateFormDelegation() {
    if (window.__ulDonateFormDelegated) {
        return;
    }
    window.__ulDonateFormDelegated = true;

    document.addEventListener("change", (e) => {
        const t = e.target;
        if (!t || t.name !== "donate-amount" || t.tagName !== "INPUT") {
            return;
        }
        const customInput = document.querySelector(".ul-donate-form-custom-input");
        if (!customInput || t.id === "custom-amount") {
            return;
        }
        const next = t.nextElementSibling;
        if (next) {
            customInput.value = next.textContent.replace("$", "").trim();
        }
    });

    document.addEventListener("focusin", (e) => {
        const t = e.target;
        if (!t || !t.classList || !t.classList.contains("ul-donate-form-custom-input")) {
            return;
        }
        const selectedRadio = document.querySelector('input[name="donate-amount"]:checked');
        if (selectedRadio && selectedRadio.id !== "custom-amount") {
            selectedRadio.checked = true;
        }
    });
})();

function syncUlDonateFormDefaults() {
    const customInput = document.querySelector(".ul-donate-form-custom-input");
    if (!customInput) {
        return;
    }
    const defaultSelected = document.querySelector('input[name="donate-amount"]:checked');
    if (defaultSelected && defaultSelected.id !== "donate-amount-custom") {
        const next = defaultSelected.nextElementSibling;
        if (next) {
            customInput.value = next.textContent.replace("$", "").trim();
        }
    }
}

document.addEventListener("DOMContentLoaded", syncUlDonateFormDefaults);
window.syncUlDonateFormDefaults = syncUlDonateFormDefaults;
