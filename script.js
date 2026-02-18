// DOM Elements
const loadingScreen = document.querySelector('.loading-screen');
const navbar = document.querySelector('.navbar');
const navLinks = document.querySelector('.nav-links');
const burger = document.querySelector('.burger');
const heroContent = document.querySelector('.hero-content');
const carCards = document.querySelectorAll('.car-card');
const newsCards = document.querySelectorAll('.news-card');

// Language Switcher
let currentLang = 'en';
const langBtn = document.querySelector('.lang-btn');

// Loading State
let isPageLoaded = false;

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    initLoadingScreen();
    initLanguageSwitcher();
    initMobileNav();
    initScrollAnimations();
    initSectionIconSounds();
});

// Loading Screen
function initLoadingScreen() {
    if (!loadingScreen) return;

    const hideLoadingScreen = () => {
        loadingScreen.style.opacity = '0';
        loadingScreen.addEventListener('transitionend', () => {
            loadingScreen.style.display = 'none';
        }, { once: true });
        isPageLoaded = true;
    };

    // Hide loading screen after animations complete
    setTimeout(() => {
        if (!loadingScreen.classList.contains('fade-out')) {
            loadingScreen.classList.add('fade-out');
        }
        hideLoadingScreen();
    }, 3000); // Wait for 3 seconds to show the animation
}

// Language Switcher
function initLanguageSwitcher() {
    if (!langBtn) return;

    langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'mk' : 'en';
        document.documentElement.lang = currentLang;
        
        // Update button text
        const currentLangSpan = langBtn.querySelector('.current-lang');
        if (currentLangSpan) {
            currentLangSpan.textContent = currentLang.toUpperCase();
        }
        
        // Update all elements with data attributes
        document.querySelectorAll('[data-en]').forEach(element => {
            if (element.tagName === 'IMG') {
                element.alt = element.getAttribute(`data-${currentLang}`);
            } else {
                element.textContent = element.getAttribute(`data-${currentLang}`);
            }
        });
    });
}

// Mobile Navigation
function initMobileNav() {
    if (!burger || !navLinks) return;

    burger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        burger.classList.toggle('active');
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navLinks.classList.contains('active') && 
            !e.target.closest('.nav-links') && 
            !e.target.closest('.burger')) {
            navLinks.classList.remove('active');
            burger.classList.remove('active');
        }
    });
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const elementsToAnimate = document.querySelectorAll('.hero-content, .car-card, .news-card');
    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });
}

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            // Close mobile menu if open
            const navLinks = document.querySelector('.nav-links');
            const burger = document.querySelector('.burger');
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                burger.classList.remove('active');
            }
        }
    });
});

// Handle page visibility
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !isPageLoaded) {
        initLoadingScreen();
    }
});

// Handle window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (window.innerWidth > 768 && navLinks && burger) {
            navLinks.classList.remove('active');
            burger.classList.remove('active');
        }
    }, 250);
}); 

function initSectionIconSounds() {
    const iconMap = {
        'supercars': 'icon-supercars',
        'hypercars': 'icon-hypercars',
        'japanese': 'icon-japanese',
        'american': 'icon-american',
        'sports-cars': 'icon-sports',
        'suvs': 'icon-suvs',
        'interesting': 'icon-interesting'
    };
    Object.keys(iconMap).forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (section) {
            const icon = section.querySelector('.section-icon i');
            const audio = document.getElementById(iconMap[sectionId]);
            if (icon && audio) {
                icon.addEventListener('mouseenter', () => {
                    audio.currentTime = 0;
                    audio.play();
                });
                icon.addEventListener('mouseleave', () => {
                    audio.pause();
                    audio.currentTime = 0;
                });
            }
        }
    });
} 