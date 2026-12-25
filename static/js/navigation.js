(() => {
    "use strict";

    const desktopQuery = window.matchMedia("(min-width: 851px)");
    const mobileQuery = window.matchMedia("(max-width: 850px)");

    // Desktop: floating pill menyusut menjadi ikon saat halaman digulir.
    const floatingNav = document.querySelector("[data-floating-nav]");
    const expandButton = document.querySelector("[data-nav-expand]");

    const syncFloatingNav = () => {
        if (!floatingNav) return;
        if (!desktopQuery.matches) {
            floatingNav.classList.remove("is-compact", "is-expanded");
            if (expandButton) expandButton.setAttribute("aria-expanded", "false");
            return;
        }
        if (window.scrollY > 88) {
            floatingNav.classList.add("is-compact");
        } else {
            floatingNav.classList.remove("is-compact", "is-expanded");
            if (expandButton) expandButton.setAttribute("aria-expanded", "false");
        }
    };

    if (floatingNav) {
        window.addEventListener("scroll", syncFloatingNav, { passive: true });
        window.addEventListener("resize", syncFloatingNav, { passive: true });
        syncFloatingNav();
    }

    expandButton?.addEventListener("click", () => {
        if (!floatingNav) return;
        const expanded = floatingNav.classList.toggle("is-expanded");
        expandButton.setAttribute("aria-expanded", String(expanded));
        expandButton.setAttribute("aria-label", expanded ? "Ciutkan navigasi" : "Perluas navigasi");
        expandButton.setAttribute("title", expanded ? "Ciutkan navigasi" : "Perluas navigasi");
    });

    // Mobile: tab Lainnya membuka empat halaman sekunder.
    const moreToggle = document.querySelector("[data-mobile-more-toggle]");
    const morePanel = document.querySelector("[data-mobile-more]");

    const closeMorePanel = () => {
        if (!moreToggle || !morePanel) return;
        morePanel.hidden = true;
        moreToggle.setAttribute("aria-expanded", "false");
    };

    moreToggle?.addEventListener("click", () => {
        if (!morePanel) return;
        const willOpen = morePanel.hidden;
        morePanel.hidden = !willOpen;
        moreToggle.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("pointerdown", (event) => {
        if (!morePanel || morePanel.hidden) return;
        if (!morePanel.contains(event.target) && !moreToggle?.contains(event.target)) {
            closeMorePanel();
        }
    });

    // Command palette: Ctrl+K (Windows/Linux) atau Cmd+K (macOS).
    const dialog = document.querySelector("[data-command-dialog]");
    const openButton = document.querySelector("[data-command-open]");
    const closeButton = document.querySelector("[data-command-close]");
    const searchInput = document.querySelector("#command-search");
    const resultList = document.querySelector("#command-results");
    const emptyState = document.querySelector("[data-command-empty]");
    const allOptions = resultList ? Array.from(resultList.querySelectorAll("[data-command-item]")) : [];
    let visibleOptions = allOptions;
    let activeIndex = 0;
    let previousFocus = null;

    const setActiveOption = (index) => {
        if (!visibleOptions.length) {
            activeIndex = -1;
            searchInput?.removeAttribute("aria-activedescendant");
            return;
        }
        activeIndex = (index + visibleOptions.length) % visibleOptions.length;
        visibleOptions.forEach((option, optionIndex) => {
            const selected = optionIndex === activeIndex;
            option.setAttribute("aria-selected", String(selected));
            if (selected) {
                searchInput?.setAttribute("aria-activedescendant", option.id);
                option.scrollIntoView({ block: "nearest" });
            }
        });
    };

    const filterOptions = () => {
        if (!searchInput || !resultList) return;
        const query = searchInput.value.trim().toLocaleLowerCase("id-ID");
        visibleOptions = allOptions.filter((option) => {
            const searchable = `${option.textContent} ${option.dataset.keywords || ""}`.toLocaleLowerCase("id-ID");
            const match = !query || searchable.includes(query);
            option.hidden = !match;
            return match;
        });
        if (emptyState) emptyState.hidden = visibleOptions.length !== 0;
        resultList.hidden = visibleOptions.length === 0;
        setActiveOption(0);
    };

    const openPalette = () => {
        if (!dialog || !desktopQuery.matches || dialog.open) return;
        previousFocus = document.activeElement;
        closeMorePanel();
        dialog.showModal();
        if (searchInput) {
            searchInput.value = "";
            filterOptions();
            window.requestAnimationFrame(() => searchInput.focus());
        }
    };

    const closePalette = () => {
        if (dialog?.open) dialog.close();
    };

    openButton?.addEventListener("click", openPalette);
    closeButton?.addEventListener("click", closePalette);
    searchInput?.addEventListener("input", filterOptions);

    searchInput?.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveOption(activeIndex + 1);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveOption(activeIndex - 1);
        } else if (event.key === "Enter" && visibleOptions[activeIndex]) {
            event.preventDefault();
            window.location.assign(visibleOptions[activeIndex].href);
        }
    });

    visibleOptions.forEach((option) => {
        option.addEventListener("mouseenter", () => setActiveOption(visibleOptions.indexOf(option)));
    });

    dialog?.addEventListener("click", (event) => {
        if (event.target === dialog) closePalette();
    });

    dialog?.addEventListener("close", () => {
        if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    });

    document.addEventListener("keydown", (event) => {
        const isPaletteShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
        if (isPaletteShortcut && desktopQuery.matches) {
            event.preventDefault();
            if (dialog?.open) closePalette();
            else openPalette();
            return;
        }
        if (event.key === "Escape") closeMorePanel();
    });

    // Jangan biarkan dialog desktop tertinggal saat ukuran layar berubah ke ponsel.
    const syncResponsiveOverlays = () => {
        if (mobileQuery.matches) {
            closePalette();
            closeMorePanel();
        }
    };
    window.addEventListener("resize", syncResponsiveOverlays, { passive: true });
})();
