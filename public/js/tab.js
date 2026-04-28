(function initUlTabsDelegation() {
    "use strict";
    if (window.__ulTabsDelegated) {
        return;
    }
    window.__ulTabsDelegated = true;

    document.addEventListener("click", (e) => {
        const raw = e.target;
        const el =
            raw && raw.nodeType === Node.ELEMENT_NODE
                ? raw
                : raw && raw.parentElement;
        if (!el || typeof el.closest !== "function") {
            return;
        }
        const button = el.closest(".tab-nav");
        if (!button) {
            return;
        }
        const group = button.closest(".tab-group");
        if (!group) {
            return;
        }
        const tabId = button.getAttribute("data-tab");
        if (!tabId) {
            return;
        }

        group.querySelectorAll(".ul-tab").forEach((tab) => {
            tab.classList.toggle("active", tab.id === tabId);
        });
        group.querySelectorAll(".tab-nav").forEach((btn) => {
            btn.classList.toggle("active", btn === button);
        });
    });
})();
