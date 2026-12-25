(() => {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Parallax hanya aktif pada hero di beranda. Elemen lain tetap menggulir normal.
    const hero = document.querySelector(".home-page .hero");
    const parallaxLayer = hero?.querySelector(".hero-parallax");

    if (hero && parallaxLayer && !reduceMotion) {
        let scheduled = false;

        const updateParallax = () => {
            const bounds = hero.getBoundingClientRect();
            const offset = Math.max(-70, Math.min(125, -bounds.top * 0.22));
            parallaxLayer.style.setProperty("--parallax-offset", `${offset.toFixed(1)}px`);
            scheduled = false;
        };

        const requestParallaxUpdate = () => {
            if (!scheduled) {
                window.requestAnimationFrame(updateParallax);
                scheduled = true;
            }
        };

        window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
        window.addEventListener("resize", requestParallaxUpdate, { passive: true });
        updateParallax();
    }

    // Tombol hanya menggeser deretan foto; gulir halaman tetap vertikal.
    const galleryScroller = document.querySelector("[data-gallery-scroller]");
    if (galleryScroller) {
        document.querySelectorAll("[data-gallery-scroll]").forEach((button) => {
            button.addEventListener("click", () => {
                const direction = Number(button.dataset.galleryScroll) || 1;
                const distance = Math.min(galleryScroller.clientWidth * 0.82, 420);
                galleryScroller.scrollBy({
                    left: direction * distance,
                    behavior: reduceMotion ? "auto" : "smooth",
                });
            });
        });
    }
})();
