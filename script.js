/* 
   BONBAY AGENCY REDESIGN - JAVASCRIPT
   Interactions, Animations, and Custom Behaviors
*/

document.addEventListener('DOMContentLoaded', () => {
    initCustomCursor();
    initMenu();
    initScrollReveal();
    initStatsCountUp();
    initScrollProgress();
    initAccordions();
    initProjectFilters();
    initBookingForm();
    initHeroAnimation();
});

/* --- CUSTOM CURSOR --- */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const cursorLabel = document.getElementById('custom-cursor-label');
    
    if (!cursor) return;

    let posX = 0, posY = 0;
    let mouseX = 0, mouseY = 0;

    // Follow cursor with lag
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateCursor() {
        posX += (mouseX - posX) * 0.15;
        posY += (mouseY - posY) * 0.15;
        
        cursor.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover interactions
    const updateHoverables = () => {
        const hoverables = document.querySelectorAll('a, button, input, textarea, select, [role="button"], .service-accordion-header, .avail-card');
        hoverables.forEach(item => {
            // Remove existing listeners to avoid duplication
            item.removeEventListener('mouseenter', onMouseEnter);
            item.removeEventListener('mouseleave', onMouseLeave);
            
            item.addEventListener('mouseenter', onMouseEnter);
            item.addEventListener('mouseleave', onMouseLeave);
        });
    };

    function onMouseEnter(e) {
        cursor.classList.add('hovered');
        const target = e.currentTarget;
        if (target.classList.contains('project-card') || target.closest('.project-card-wrapper')) {
            if (cursorLabel) cursorLabel.textContent = 'VOIR';
        } else {
            if (cursorLabel) cursorLabel.textContent = '';
        }
    }

    function onMouseLeave() {
        cursor.classList.remove('hovered');
        if (cursorLabel) cursorLabel.textContent = '';
    }

    updateHoverables();
    
    // MutationObserver to bind new items if content changes
    const observer = new MutationObserver(updateHoverables);
    observer.observe(document.body, { childList: true, subtree: true });
}

/* --- OVERLAY MENU & BURGER --- */
function initMenu() {
    const sidebarTrigger = document.querySelector('.menu-trigger');
    const mobileTrigger = document.querySelector('.mobile-menu-trigger');
    const menu = document.querySelector('.fullscreen-menu');
    if (!menu) return;
    const menuLinks = document.querySelectorAll('.menu-nav-links a');

    function toggleMenu() {
        const isOpen = menu.classList.contains('open');
        if (isOpen) {
            menu.classList.remove('open');
            if (sidebarTrigger) sidebarTrigger.classList.remove('active');
            if (mobileTrigger) mobileTrigger.classList.remove('active');
            document.body.style.overflow = '';
        } else {
            menu.classList.add('open');
            if (sidebarTrigger) sidebarTrigger.classList.add('active');
            if (mobileTrigger) mobileTrigger.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    if (sidebarTrigger) sidebarTrigger.addEventListener('click', toggleMenu);
    if (mobileTrigger) mobileTrigger.addEventListener('click', toggleMenu);

    // Close menu when clicking on a link
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (menu.classList.contains('open')) {
                toggleMenu();
            }
        });
    });

    // Close menu with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu && menu.classList.contains('open')) {
            toggleMenu();
        }
    });
}

/* --- SCROLL REVEAL (Intersection Observer) --- */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

    if (reveals.length === 0) return;

    // Fallback : si l'observer n'existe pas ou ne se declenche pas,
    // aucune section ne doit rester invisible.
    if (!('IntersectionObserver' in window)) {
        reveals.forEach(el => el.classList.add('visible'));
        return;
    }
    setTimeout(() => {
        reveals.forEach(el => el.classList.add('visible'));
    }, 2500);

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // stop observing once visible to keep animation static after load
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px' // triggers slightly before entering viewport fully
    });

    reveals.forEach(el => revealObserver.observe(el));
}

/* --- COUNT-UP STATISTICS --- */
function initStatsCountUp() {
    const stats = document.querySelectorAll('.stat-number');
    
    if (stats.length === 0) return;

    const countUp = (element) => {
        const target = parseInt(element.getAttribute('data-target'), 10);
        const duration = 2000; // 2 seconds animation
        const stepTime = 20;
        const steps = duration / stepTime;
        const increment = target / steps;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target + (element.getAttribute('data-suffix') || '');
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + (element.getAttribute('data-suffix') || '');
            }
        }, stepTime);
    };

    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                countUp(entry.target);
                statObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => statObserver.observe(stat));
}

/* --- SCROLL PROGRESS INDICATOR --- */
function initScrollProgress() {
    const progressBar = document.querySelector('.scroll-progress-bar');
    
    if (!progressBar) return;

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        if (docHeight > 0) {
            const scrollPercentage = (scrollTop / docHeight) * 100;
            progressBar.style.height = `${scrollPercentage}%`;
        }
    });
}

/* --- ACCORDIONS (Services Page) --- */
function initAccordions() {
    const headers = document.querySelectorAll('.service-accordion-header');
    if (headers.length === 0) return;
    
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const body = item.querySelector('.service-accordion-body');
            const isActive = item.classList.contains('active');

            // Close all other accordions
            document.querySelectorAll('.service-accordion-item').forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    const otherBody = otherItem.querySelector('.service-accordion-body');
                    if (otherBody) otherBody.style.maxHeight = null;
                }
            });

            // Toggle current accordion
            if (isActive) {
                item.classList.remove('active');
                body.style.maxHeight = null;
            } else {
                item.classList.add('active');
                body.style.maxHeight = body.scrollHeight + 'px';
            }
        });
    });

    // Open first service by default if on services section/page
    const firstItem = document.querySelector('.service-accordion-item');
    if (firstItem) {
        setTimeout(() => {
            const firstHeader = firstItem.querySelector('.service-accordion-header');
            if (firstHeader) firstHeader.click();
        }, 300);
    }
}

/* --- PROJECT MASONRY FILTERS --- */
function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projects = document.querySelectorAll('.project-card-wrapper');
    
    if (filterBtns.length === 0 || projects.length === 0) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projects.forEach(project => {
                const category = project.getAttribute('data-category');
                
                // Hide with transition
                if (filterValue === 'all' || category === filterValue) {
                    project.style.display = 'block';
                    setTimeout(() => {
                        project.style.opacity = '1';
                        project.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    project.style.opacity = '0';
                    project.style.transform = 'scale(0.9)';
                    setTimeout(() => {
                        project.style.display = 'none';
                    }, 400); // matches style transition duration
                }
            });
        });
    });
}

/* --- BOOKING FORM VALIDATION & SUBMISSION --- */
function initBookingForm() {
    const form = document.getElementById('agency-booking-form');
    const successMsg = document.getElementById('form-success');
    
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Basic frontend validation
        const fields = form.querySelectorAll('[required]');
        let isValid = true;

        fields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.style.borderColor = 'var(--color-accent)';
            } else {
                field.style.borderColor = 'rgba(26, 26, 28, 0.15)';
            }
        });

        if (!isValid) return;

        // Simulate form submission
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'ENVOI EN COURS...';

        setTimeout(() => {
            // Hide form and show success message
            form.style.display = 'none';
            if (successMsg) {
                successMsg.style.display = 'block';
                successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 1500);
    });
}

/* --- HERO TEXT ANIMATION TRIGGER --- */
function initHeroAnimation() {
    const hero = document.querySelector('.hero');
    if (hero) {
        // Wrap title letters/words for animations
        const title = hero.querySelector('h1');
        if (title) {
            const originalText = title.innerHTML;
            // Split into words but preserve sub-elements if any, or just split direct text
            const textContent = title.textContent.trim();
            const words = textContent.split(/\s+/);
            
            let htmlContent = '';
            words.forEach(word => {
                // If word has "visible." or "singularité.", let's wrap it in text-accent italic
                const isSpecial = word.toLowerCase().includes('visible') || word.toLowerCase().includes('singularité') || word.toLowerCase().includes('adn') || word.toLowerCase().includes('storytelling');
                if (isSpecial) {
                    htmlContent += `<span class="word-wrapper"><span class="word text-accent italic">${word}</span></span> `;
                } else {
                    htmlContent += `<span class="word-wrapper"><span class="word">${word}</span></span> `;
                }
            });
            title.innerHTML = htmlContent;
        }

        // Add active class immediately on load
        setTimeout(() => {
            hero.classList.add('active');
        }, 100);
    }
}
