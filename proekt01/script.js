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

// Initialize the page
function initPage() {
    // Show loading screen
    loadingScreen.style.display = 'flex';
    
    // Preload images
    const images = document.querySelectorAll('img');
    let loadedImages = 0;
    
    images.forEach(img => {
        if (img.complete) {
            loadedImages++;
            checkAllImagesLoaded();
        } else {
            img.addEventListener('load', () => {
                loadedImages++;
                checkAllImagesLoaded();
            });
            
            img.addEventListener('error', () => {
                // Handle image loading error
                img.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                loadedImages++;
                checkAllImagesLoaded();
            });
        }
    });
}

// Check if all images are loaded
function checkAllImagesLoaded() {
    const images = document.querySelectorAll('img');
    if (loadedImages === images.length) {
        setTimeout(() => {
            loadingScreen.classList.add('fade-out');
            isPageLoaded = true;
            initAnimations();
        }, 1000);
    }
}

// Initialize animations
function initAnimations() {
    // Animate hero content
    if (heroContent) {
        heroContent.classList.add('visible');
    }

    // Animate car cards with delay
    carCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('visible');
        }, 200 * index);
    });

    // Animate news cards with delay
    newsCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('visible');
        }, 200 * index);
    });
}

// Language Switcher
function switchLanguage() {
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
}

// Mobile Navigation
function toggleNav() {
    navLinks.classList.toggle('active');
    burger.classList.toggle('active');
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
            if (navLinks.classList.contains('active')) {
                toggleNav();
            }
        }
    });
});

// Intersection Observer for scroll animations
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && isPageLoaded) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe elements for animation
function observeElements() {
    const elementsToAnimate = document.querySelectorAll('.car-card, .news-card');
    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initPage();
    observeElements();
    
    // Language switcher
    if (langBtn) {
        langBtn.addEventListener('click', switchLanguage);
    }
    
    // Mobile navigation
    if (burger) {
        burger.addEventListener('click', toggleNav);
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navLinks.classList.contains('active') && 
            !e.target.closest('.nav-links') && 
            !e.target.closest('.burger')) {
            toggleNav();
        }
    });
});

// Handle page visibility
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !isPageLoaded) {
        initPage();
    }
});

// Handle window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (window.innerWidth > 768) {
            navLinks.classList.remove('active');
            burger.classList.remove('active');
        }
    }, 250);
}); 