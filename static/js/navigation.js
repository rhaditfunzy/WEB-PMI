(() => {
    "use strict";

    const desktopQuery = window.matchMedia("(min-width: 851px)");
    const mobileQuery = window.matchMedia("(max-width: 850px)");

    // Desktop: navbar mengecil menjadi satu tombol menu, lalu melebar kembali.
    const floatingNav = document.querySelector("[data-floating-nav]");
    const expandButton = document.querySelector("[data-nav-expand]");
    const compactNavWidth = 60;

    const animateNavWidth = (fromWidth, toWidth) => {
        if (!floatingNav) return;
        floatingNav.style.width = `${Math.round(fromWidth)}px`;
        // Memaksa browser membaca layout agar transisi dimulai dari lebar saat ini.
        void floatingNav.offsetWidth;
        window.requestAnimationFrame(() => {
            floatingNav.style.width = `${Math.round(toWidth)}px`;
        });
    };

    const enterCompactNav = (animate = true) => {
        if (!floatingNav) return;
        const currentWidth = floatingNav.getBoundingClientRect().width;
        floatingNav.classList.add("is-compact");
        floatingNav.classList.remove("is-expanded");
        if (expandButton) {
            expandButton.setAttribute("aria-expanded", "false");
            expandButton.setAttribute("aria-label", "Perluas navigasi");
            expandButton.setAttribute("title", "Perluas navigasi");
        }
        if (animate) animateNavWidth(currentWidth, compactNavWidth);
        else floatingNav.style.width = `${compactNavWidth}px`;
    };

    const leaveCompactNav = (animate = true) => {
        if (!floatingNav) return;
        const currentWidth = floatingNav.getBoundingClientRect().width;
        floatingNav.classList.remove("is-compact", "is-expanded");
        floatingNav.style.width = "max-content";
        const expandedWidth = floatingNav.getBoundingClientRect().width;
        floatingNav.style.width = `${Math.round(currentWidth)}px`;
        if (animate) animateNavWidth(currentWidth, expandedWidth);
        else floatingNav.style.width = "";
        if (expandButton) {
            expandButton.setAttribute("aria-expanded", "false");
            expandButton.setAttribute("aria-label", "Perluas navigasi");
            expandButton.setAttribute("title", "Perluas navigasi");
        }
    };

    const expandCompactNav = () => {
        if (!floatingNav) return;
        const currentWidth = floatingNav.getBoundingClientRect().width;
        floatingNav.classList.add("is-expanded");
        floatingNav.style.width = "max-content";
        const expandedWidth = floatingNav.getBoundingClientRect().width;
        floatingNav.style.width = `${Math.round(currentWidth)}px`;
        animateNavWidth(currentWidth, expandedWidth);
        if (expandButton) {
            expandButton.setAttribute("aria-expanded", "true");
            expandButton.setAttribute("aria-label", "Ciutkan navigasi");
            expandButton.setAttribute("title", "Ciutkan navigasi");
        }
    };

    const collapseCompactNav = () => {
        if (!floatingNav) return;
        const currentWidth = floatingNav.getBoundingClientRect().width;
        floatingNav.classList.remove("is-expanded");
        animateNavWidth(currentWidth, compactNavWidth);
        if (expandButton) {
            expandButton.setAttribute("aria-expanded", "false");
            expandButton.setAttribute("aria-label", "Perluas navigasi");
            expandButton.setAttribute("title", "Perluas navigasi");
        }
    };

    const syncFloatingNav = (animate = true) => {
        if (!floatingNav) return;
        if (!desktopQuery.matches) {
            floatingNav.classList.remove("is-compact", "is-expanded");
            floatingNav.style.width = "";
            if (expandButton) expandButton.setAttribute("aria-expanded", "false");
            return;
        }

        const shouldBeCompact = window.scrollY > 88;
        const isCompact = floatingNav.classList.contains("is-compact");

        if (shouldBeCompact && !isCompact) {
            enterCompactNav(animate);
        } else if (!shouldBeCompact && isCompact) {
            leaveCompactNav(animate);
        } else if (shouldBeCompact && isCompact && !animate) {
            // Hitung ulang lebar saat ukuran jendela berubah, tanpa memutus transisi klik.
            floatingNav.style.width = floatingNav.classList.contains("is-expanded")
                ? "max-content"
                : `${compactNavWidth}px`;
        } else if (!shouldBeCompact) {
            floatingNav.style.width = "";
        }
    };

    if (floatingNav) {
        window.addEventListener("scroll", () => syncFloatingNav(true), { passive: true });
        window.addEventListener("resize", () => syncFloatingNav(false), { passive: true });
        syncFloatingNav(false);
    }

    expandButton?.addEventListener("click", () => {
        if (!floatingNav || !floatingNav.classList.contains("is-compact")) return;
        if (floatingNav.classList.contains("is-expanded")) {
            collapseCompactNav();
        } else {
            expandCompactNav();
        }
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
