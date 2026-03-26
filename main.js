/**
 * BBShots - Main JavaScript
 * Handles header scroll, mobile menu, parallax, category hover, equipment carousel
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // Header scroll effect
    // ==========================================
    const header = document.getElementById('header');

    if (header) {
        const handleHeaderScroll = () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        };

        window.addEventListener('scroll', handleHeaderScroll, { passive: true });
        handleHeaderScroll();
    }

    // ==========================================
    // Mobile Menu Toggle
    // ==========================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            mobileMenu.classList.toggle('active');

            if (mobileMenu.classList.contains('active')) {
                document.body.dataset.scrollY = window.scrollY;
                document.body.classList.add('scroll-locked');
                document.body.style.top = `-${window.scrollY}px`;
            } else {
                const scrollY = parseInt(document.body.dataset.scrollY || '0');
                document.body.classList.remove('scroll-locked');
                document.body.style.top = '';
                window.scrollTo(0, scrollY);
            }
        });

        const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                mobileMenuBtn.classList.remove('active');
                const scrollY = parseInt(document.body.dataset.scrollY || '0');
                document.body.classList.remove('scroll-locked');
                document.body.style.top = '';
                window.scrollTo(0, scrollY);
            });
        });
    }

    // ==========================================
    // Hero Parallax Effect (True Parallax)
    // Images move slower than scroll, creating depth
    // ==========================================
    const heroSection = document.querySelector('.hero');
    const heroImages = document.querySelectorAll('.hero-image');

    if (heroSection && heroImages.length > 0) {
        let ticking = false;

        const updateParallax = () => {
            const scrollY = window.scrollY;
            const heroHeight = heroSection.offsetHeight;
            const isMobile = window.innerWidth < 768;

            // Only apply parallax when hero is in view
            if (scrollY < heroHeight * 1.5) {
                // True parallax: images move slower than scroll (negative direction relative to scroll)
                // This creates the illusion that images are further away
                const parallaxSpeed = isMobile ? 0.3 : 0.5;

                heroImages.forEach((img, index) => {
                    // Each image moves at slightly different speed for depth effect
                    const speed = parallaxSpeed - (index * 0.05);
                    // Move images UP (negative Y) as user scrolls DOWN
                    // This is the classic parallax effect - background moves slower
                    const yPos = -(scrollY * speed);
                    img.style.transform = `translate3d(0, ${yPos}px, 0) scale(1.1)`;
                });
            }

            ticking = false;
        };

        // Initial scale to prevent gaps during parallax
        heroImages.forEach(img => {
            img.style.transform = 'translate3d(0, 0, 0) scale(1.1)';
        });

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }

    // ==========================================
    // Expertise Cards - Mobile scroll detection
    // ==========================================
    const expertiseCards = document.querySelectorAll('.expertise-card');

    if (expertiseCards.length > 0) {
        const handleExpertiseScroll = () => {
            if (window.innerWidth >= 768) {
                expertiseCards.forEach(card => card.classList.remove('active'));
                return;
            }

            const windowCenter = window.innerHeight / 2;
            let closestCard = null;
            let closestDistance = Infinity;

            expertiseCards.forEach((card) => {
                const rect = card.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const distanceFromCenter = Math.abs(windowCenter - elementCenter);

                if (distanceFromCenter < closestDistance) {
                    closestDistance = distanceFromCenter;
                    closestCard = card;
                }
            });

            expertiseCards.forEach((card) => {
                if (card === closestCard && closestDistance < 250) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });
        };

        window.addEventListener('scroll', handleExpertiseScroll, { passive: true });
        window.addEventListener('resize', handleExpertiseScroll);
        handleExpertiseScroll();

        // Click → navigate to projects page with filter
        expertiseCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                window.location.href = `projects.html?filter=${category}`;
            });
        });
    }

    // ==========================================
    // Process Cards (Home) - Mobile scroll detection
    // ==========================================
    const processCards = document.querySelectorAll('.process-card');

    if (processCards.length > 0) {
        const handleProcessScroll = () => {
            if (window.innerWidth >= 768) {
                processCards.forEach(card => card.classList.remove('active'));
                return;
            }

            const windowCenter = window.innerHeight / 2;

            processCards.forEach((card) => {
                const rect = card.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const distanceFromCenter = Math.abs(windowCenter - elementCenter);

                if (distanceFromCenter < 200) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });
        };

        window.addEventListener('scroll', handleProcessScroll, { passive: true });
        window.addEventListener('resize', handleProcessScroll);
        handleProcessScroll();
    }

    // ==========================================
    // Service Cards (Services page) - Mobile scroll detection
    // Only ONE card active at a time
    // ==========================================
    const serviceCards = document.querySelectorAll('.service-frame');

    if (serviceCards.length > 0) {
        const handleServiceScroll = () => {
            if (window.innerWidth >= 768) {
                serviceCards.forEach(card => card.classList.remove('active'));
                return;
            }

            const windowCenter = window.innerHeight / 2;
            let closestCard = null;
            let closestDistance = Infinity;

            // Find the closest card to the center
            serviceCards.forEach((card) => {
                const rect = card.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const distanceFromCenter = Math.abs(windowCenter - elementCenter);

                if (distanceFromCenter < closestDistance) {
                    closestDistance = distanceFromCenter;
                    closestCard = card;
                }
            });

            // Only activate if close enough to center
            serviceCards.forEach((card) => {
                if (card === closestCard && closestDistance < 200) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });
        };

        window.addEventListener('scroll', handleServiceScroll, { passive: true });
        window.addEventListener('resize', handleServiceScroll);
        handleServiceScroll();
    }

    // ==========================================
    // Process Steps (Services page) - Mobile scroll detection
    // Only ONE step active at a time
    // ==========================================
    const processSteps = document.querySelectorAll('.process-step');

    if (processSteps.length > 0) {
        const handleProcessStepScroll = () => {
            if (window.innerWidth >= 1024) {
                processSteps.forEach(step => step.classList.remove('active'));
                return;
            }

            const windowCenter = window.innerHeight / 2;
            let closestStep = null;
            let closestDistance = Infinity;

            // Find the closest step to the center
            processSteps.forEach((step) => {
                const rect = step.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const distanceFromCenter = Math.abs(windowCenter - elementCenter);

                if (distanceFromCenter < closestDistance) {
                    closestDistance = distanceFromCenter;
                    closestStep = step;
                }
            });

            // Only activate if close enough to center
            processSteps.forEach((step) => {
                if (step === closestStep && closestDistance < 200) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });
        };

        window.addEventListener('scroll', handleProcessStepScroll, { passive: true });
        window.addEventListener('resize', handleProcessStepScroll);
        handleProcessStepScroll();
    }

    // ==========================================
    // Gear Showroom (About page) - Mobile scroll detection
    // ==========================================
    const gearItems = document.querySelectorAll('.gear-hero-item, .gear-card');

    if (gearItems.length > 0) {
        const handleGearScroll = () => {
            // Only apply on mobile
            if (window.innerWidth >= 768) {
                gearItems.forEach(item => item.classList.remove('active'));
                return;
            }

            const windowCenter = window.innerHeight / 2;
            let closestItem = null;
            let closestDistance = Infinity;

            // Find the closest item to the center
            gearItems.forEach((item) => {
                const rect = item.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const distanceFromCenter = Math.abs(windowCenter - elementCenter);

                if (distanceFromCenter < closestDistance) {
                    closestDistance = distanceFromCenter;
                    closestItem = item;
                }
            });

            // Only activate if close enough to center
            gearItems.forEach((item) => {
                if (item === closestItem && closestDistance < 250) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });
        };

        window.addEventListener('scroll', handleGearScroll, { passive: true });
        window.addEventListener('resize', handleGearScroll);
        handleGearScroll();
    }

    // ==========================================
    // Fade-in animations on scroll
    // ==========================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                fadeObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in, .fade-in-up').forEach(el => {
        el.style.animationPlayState = 'paused';
        fadeObserver.observe(el);
    });

    // ==========================================
    // Active nav link detection
    // ==========================================
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (href !== '/' && currentPath.startsWith(href || ''))) {
            link.classList.add('active');
        }
    });

    // ==========================================
    // Equipment Carousel (Mobile)
    // ==========================================
    const equipmentScroll = document.getElementById('equipmentScroll');
    const equipmentIndicators = document.getElementById('equipmentIndicators');

    if (equipmentScroll && equipmentIndicators && window.innerWidth < 768) {
        const cards = equipmentScroll.querySelectorAll('.equipment-card');
        const indicators = equipmentIndicators.querySelectorAll('.equipment-indicator');

        // Scroll to center card on load
        setTimeout(() => {
            const cardWidth = cards[0]?.offsetWidth || 0;
            const gap = 16;
            equipmentScroll.scrollLeft = cardWidth + gap;
        }, 100);

        const updateIndicators = () => {
            const containerRect = equipmentScroll.getBoundingClientRect();
            const containerCenter = containerRect.left + containerRect.width / 2;

            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const cardRect = card.getBoundingClientRect();
                const cardCenter = cardRect.left + cardRect.width / 2;
                const distance = Math.abs(containerCenter - cardCenter);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }

                // Update card active state
                if (distance < 100) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });

            // Update indicators
            indicators.forEach((indicator, index) => {
                if (index === closestIndex) {
                    indicator.classList.add('active');
                } else {
                    indicator.classList.remove('active');
                }
            });
        };

        equipmentScroll.addEventListener('scroll', updateIndicators, { passive: true });
        setTimeout(updateIndicators, 150);
    }
});
