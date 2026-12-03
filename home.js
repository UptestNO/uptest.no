(function () {
    const bgSlides = document.querySelectorAll('.bg-slide');
    const slideTexts = document.querySelectorAll('.slide-text');
    const prevBtns = document.querySelectorAll('.prev-slide-btn');
    const nextBtns = document.querySelectorAll('.next-slide-btn');

    const currentNumEls = document.querySelectorAll('.current-num');
    const totalNumEls = document.querySelectorAll('.total-num');
    const slideProgressEls = document.querySelectorAll('.slide-progress');

    const heroSlider = document.getElementById('hero-slider');

    if (!bgSlides.length) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentSlide = 0;
    let slideTimer = null;
    let isPaused = prefersReducedMotion;
    const slideIntervalTime = 5000;

    totalNumEls.forEach(el => {
        el.textContent = String(bgSlides.length).padStart(2, '0');
    });

    function loadSlideImage(index) {
        const slide = bgSlides[index];
        if (!slide) return;
        const img = slide.querySelector('img[data-src]');
        if (img) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        }
    }

    function preloadAdjacentSlides(index) {
        loadSlideImage((index + 1) % bgSlides.length);
        loadSlideImage((index - 1 + bgSlides.length) % bgSlides.length);
    }

    function updateSlideClasses() {
        loadSlideImage(currentSlide);
        preloadAdjacentSlides(currentSlide);

        bgSlides.forEach((slide, index) => {
            slide.classList.toggle('opacity-100', index === currentSlide);
            slide.classList.toggle('opacity-0', index !== currentSlide);
        });

        slideTexts.forEach((textBlock, index) => {
            const isActive = index === currentSlide;
            textBlock.classList.toggle('opacity-100', isActive);
            textBlock.classList.toggle('opacity-0', !isActive);
            textBlock.classList.toggle('pointer-events-none', !isActive);
            textBlock.setAttribute('aria-hidden', isActive ? 'false' : 'true');
            if (isActive) {
                textBlock.removeAttribute('inert');
            } else {
                textBlock.setAttribute('inert', '');
            }
        });

        const currentStr = String(currentSlide + 1).padStart(2, '0');
        currentNumEls.forEach(el => {
            el.textContent = currentStr;
        });
    }

    function freezeProgress() {
        slideProgressEls.forEach(bar => {
            if (!bar) return;
            const computedWidth = window.getComputedStyle(bar).width;
            bar.style.transition = 'none';
            bar.style.width = computedWidth;
        });
    }

    function startProgress() {
        if (isPaused || document.hidden) return;
        slideProgressEls.forEach(bar => {
            if (!bar) return;
            bar.style.transition = 'none';
            bar.style.width = '0%';
            void bar.offsetWidth;
            bar.style.transition = `width ${slideIntervalTime}ms linear`;
            bar.style.width = '100%';
        });
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % bgSlides.length;
        updateSlideClasses();
        startProgress();
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + bgSlides.length) % bgSlides.length;
        updateSlideClasses();
        startProgress();
    }

    function resetTimer() {
        clearInterval(slideTimer);
        slideTimer = null;
        startProgress();
        if (!isPaused && !document.hidden) {
            slideTimer = setInterval(nextSlide, slideIntervalTime);
        }
    }

    function togglePlayPause() {
        isPaused = !isPaused;

        if (isPaused) {
            clearInterval(slideTimer);
            slideTimer = null;
            freezeProgress();
        } else {
            nextSlide();
            resetTimer();
        }
    }

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            nextSlide();
            resetTimer();
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            prevSlide();
            resetTimer();
        });
    });

    if (heroSlider) {
        heroSlider.addEventListener('click', (e) => {
            // Jei paspausta ant bet kokios nuorodos (įskaitant korteles) arba mygtuko - nieko nedarom
            if (e.target.closest('a') || e.target.closest('button')) return;
            togglePlayPause();
        });
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            clearInterval(slideTimer);
            slideTimer = null;
            freezeProgress();
        } else if (!isPaused) {
            resetTimer();
        }
    });

    if (document.readyState === 'complete') {
        preloadAdjacentSlides(currentSlide);
    } else {
        window.addEventListener('load', () => preloadAdjacentSlides(currentSlide), { once: true });
    }

    if (!isPaused) {
        slideTimer = setInterval(nextSlide, slideIntervalTime);
        startProgress();
    }
})();
