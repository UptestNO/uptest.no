(function () {
    const bgSlides = document.querySelectorAll('.bg-slide');
    const slideTexts = document.querySelectorAll('.slide-text');
    const prevBtns = document.querySelectorAll('.prev-slide-btn');
    const nextBtns = document.querySelectorAll('.next-slide-btn');
    const togglePlayBtns = document.querySelectorAll('.toggle-play-btn');

    const currentNumEls = document.querySelectorAll('.current-num');
    const totalNumEls = document.querySelectorAll('.total-num');
    const slideProgressEls = document.querySelectorAll('.slide-progress');

    const heroSlider = document.getElementById('hero-slider');

    if (!bgSlides.length) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentSlide = 0;
    let slideTimer = null;
    let leaveCleanupTimer = null;
    let isPaused = prefersReducedMotion;
    const slideIntervalTime = 6000;
    const transitionDuration = 1150;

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

    function restartKenBurns(slide) {
        const img = slide.querySelector('.bg-slide-img');
        if (!img) return;
        img.style.animation = 'none';
        void img.offsetWidth;
        img.style.animation = '';
    }

    function updateSlideClasses(prevIndex, direction) {
        loadSlideImage(currentSlide);
        preloadAdjacentSlides(currentSlide);

        if (heroSlider) {
            heroSlider.classList.add('has-transitioned');
        }

        clearTimeout(leaveCleanupTimer);

        const enterClass = direction < 0 ? 'is-entering-prev' : 'is-entering-next';
        const leaveClass = direction < 0 ? 'is-leaving-prev' : 'is-leaving-next';

        bgSlides.forEach((slide, index) => {
            slide.classList.remove('is-entering-next', 'is-entering-prev', 'is-leaving', 'is-leaving-next', 'is-leaving-prev');
            if (index !== currentSlide && index !== prevIndex) {
                slide.classList.remove('is-active');
            }
        });

        const outgoing = prevIndex !== currentSlide ? bgSlides[prevIndex] : null;
        const incoming = bgSlides[currentSlide];

        if (outgoing) {
            outgoing.classList.remove('is-active');
            outgoing.classList.add('is-leaving');
        }

        if (incoming) {
            incoming.classList.remove('is-active');
            incoming.classList.add(enterClass);
            restartKenBurns(incoming);
            void incoming.offsetWidth;
            incoming.classList.remove(enterClass);
            incoming.classList.add('is-active');
        }

        if (outgoing) {
            outgoing.classList.add(leaveClass);
            leaveCleanupTimer = setTimeout(() => {
                outgoing.classList.remove('is-leaving', 'is-leaving-next', 'is-leaving-prev');
            }, transitionDuration + 50);
        }

        slideTexts.forEach((textBlock, index) => {
            const isActive = index === currentSlide;
            textBlock.classList.toggle('is-active', isActive);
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

    function syncPlayPauseUI() {
        if (heroSlider) {
            heroSlider.classList.toggle('is-paused', isPaused);
        }
        togglePlayBtns.forEach(btn => {
            const pauseIcon = btn.querySelector('.icon-pause');
            const playIcon = btn.querySelector('.icon-play');
            if (pauseIcon) pauseIcon.classList.toggle('hidden', isPaused);
            if (playIcon) playIcon.classList.toggle('hidden', !isPaused);
            btn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
            const label = isPaused ? btn.dataset.playLabel : btn.dataset.pauseLabel;
            if (label) btn.setAttribute('aria-label', label);
        });
    }

    function resetProgress() {
        slideProgressEls.forEach(bar => {
            if (!bar) return;
            bar.style.transition = 'none';
            bar.style.width = '0%';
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
        if (isPaused || document.hidden) {
            resetProgress();
            return;
        }
        slideProgressEls.forEach(bar => {
            if (!bar) return;
            bar.style.transition = 'none';
            bar.style.width = '0%';
            void bar.offsetWidth;
            bar.style.transition = `width ${slideIntervalTime}ms linear`;
            bar.style.width = '100%';
        });
    }

    function goToSlide(index, direction) {
        const prevIndex = currentSlide;
        currentSlide = (index + bgSlides.length) % bgSlides.length;
        updateSlideClasses(prevIndex, direction);
    }

    function nextSlide() {
        goToSlide(currentSlide + 1, 1);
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

    function manualNext() {
        goToSlide(currentSlide + 1, 1);
        resetTimer();
    }

    function manualPrev() {
        goToSlide(currentSlide - 1, -1);
        resetTimer();
    }

    function togglePlayPause() {
        isPaused = !isPaused;
        syncPlayPauseUI();

        if (isPaused) {
            clearInterval(slideTimer);
            slideTimer = null;
            freezeProgress();
        } else {
            resetTimer();
        }
    }

    nextBtns.forEach(btn => {
        btn.addEventListener('click', manualNext);
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', manualPrev);
    });

    togglePlayBtns.forEach(btn => {
        btn.addEventListener('click', togglePlayPause);
    });

    if (heroSlider) {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchStartTime = 0;
        let isTrackingTouch = false;

        heroSlider.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) {
                isTrackingTouch = false;
                return;
            }
            const touch = e.touches[0];
            if (touch.clientX < 20 || touch.clientX > window.innerWidth - 20) {
                isTrackingTouch = false;
                return;
            }
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            touchStartTime = Date.now();
            isTrackingTouch = true;
        }, { passive: true });

        heroSlider.addEventListener('touchcancel', () => {
            isTrackingTouch = false;
        }, { passive: true });

        heroSlider.addEventListener('touchend', (e) => {
            if (!isTrackingTouch || e.changedTouches.length !== 1) return;
            isTrackingTouch = false;

            const touch = e.changedTouches[0];
            const dx = touch.clientX - touchStartX;
            const dy = touch.clientY - touchStartY;
            const dt = Date.now() - touchStartTime;

            if (dt <= 800 && Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx < 0) {
                    manualNext();
                } else {
                    manualPrev();
                }
            }
        }, { passive: true });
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

    syncPlayPauseUI();
    if (!isPaused) {
        slideTimer = setInterval(nextSlide, slideIntervalTime);
        startProgress();
    } else {
        resetProgress();
    }
})();
