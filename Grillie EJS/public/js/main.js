'use strict';



/**
 * Preload
 * 
 * loading will end after document is loaded
 */

const preloader = document.querySelector("[data-preload]")

window.addEventListener("load", function () {
    preloader.classList.add("loaded")
    document.body.classList.add("loaded");
});


/**
 * add event listener on multiple elements 
 */

const addEventOnElements = function (elements, eventType, callback) {
    for (let i = 0, len = elements.length; i < len; i++) {
        elements[i].addEventListener(eventType, callback);
    }
}


/**
 * navbar
 */

const navbar = document.querySelector("[data-navbar]");
const navTogglers = document.querySelectorAll("[data-nav-toggler]");
const overlay = document.querySelector("[data-overlay]");

const toggleNavbar = function () {
    navbar.classList.toggle("active");
    overlay.classList.toggle("active");
    document.body.classList.toggle("nav-active");
}

addEventOnElements(navTogglers, "click", toggleNavbar);


/**
 * Header
 */

const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

let lastScrollPos = 0;

const hideHeader = function () {
    const isScrollBottom = lastScrollPos < window.scrollY;
    if (isScrollBottom) {
        header.classList.add("hide");
    } else {
        header.classList.remove("hide");
    }

    lastScrollPos = window.scrollY;
}

window.addEventListener("scroll", function () {
    if (window.scrollY >= 50) {
        header.classList.add("active");
        // backTopBtn.classList.add("active");
        hideHeader();
    } else {
        header.classList.remove("active");
        // backTopBtn.classList.remove("active");
    }
});


//////////////////* FROM HERE MODIFIED IN HERO PART *//////////////////

/** 
 * HERO SLIDER
 */

let heroSlider = document.querySelector("[data-hero-slider]");
let heroSliderItems = document.querySelectorAll("[data-hero-slider-item]");
let heroSliderPrevBtn = document.querySelector("[data-prev-btn]");
let heroSliderNextBtn = document.querySelector("[data-next-btn]");

let currentSlidePos = 0;
let lastActiveSliderItem = heroSliderItems[0];


// TO REMOVE ACTIVE FROM CLASS TO ANOTHER
const updateSliderPos = function () {
    lastActiveSliderItem.classList.remove("active");
    heroSliderItems[currentSlidePos].classList.add("active");
    lastActiveSliderItem = heroSliderItems[currentSlidePos];
}

const slideNext = function () {
    currentSlidePos = (currentSlidePos + 1) % 3;
    updateSliderPos();
}
const slidePrev = function () {
    currentSlidePos = ((currentSlidePos - 1) + 3) % 3;
    updateSliderPos();
}

heroSliderNextBtn.addEventListener("click", slideNext);
heroSliderPrevBtn.addEventListener("click", slidePrev);


/**
 * AUTO SLIDE
 */

let autoSlideInterval;

const autoSlide = function () {
    autoSlideInterval = setInterval(slideNext, 7000);
}

addEventOnElements([heroSliderNextBtn, heroSliderPrevBtn], "mouseover", function () {
    clearInterval(autoSlideInterval);
});

addEventOnElements([heroSliderNextBtn, heroSliderPrevBtn], "mouseout", autoSlide);

window.addEventListener("load", autoSlide);

////////////////////* TILL HERE MODIFIED IN HERO PART *////////////////


/**
 * PARALLAX EFFECT
 */

/**
 * PARALLAX EFFECT
 */

const parallaxItems = document.querySelectorAll("[data-parallax-item]");

let x, y;

window.addEventListener("mousemove", function (event) {

    x = (event.clientX / window.innerWidth * 10) - 5;
    y = (event.clientY / window.innerHeight * 10) - 5;

    // reverse the number eg. 20 -> -20, -5 -> 5
    x = x - (x * 2);
    y = y - (y * 2);

    for (let i = 0, len = parallaxItems.length; i < len; i++) {
        x = x * Number(parallaxItems[i].dataset.parallaxSpeed);
        y = y * Number(parallaxItems[i].dataset.parallaxSpeed);
        parallaxItems[i].style.transform = `translate3d(${x}px, ${y}px, 0px)`;
    }

});

// Menu Category Filtering
const categoryButtons = document.querySelectorAll('.category-btn');
const menuItems = document.querySelectorAll('.menu-item');

categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');

        const category = button.getAttribute('data-category');

        menuItems.forEach(item => {
            if (category === 'all' || item.getAttribute('data-category') === category) {
                item.classList.remove('hidden');
            } else {
                item.classList.add('hidden');
            }
        });
    });
});





// BOOK A TABLE IN HEADER


document.getElementById('book-table-btn')?.addEventListener('click', function (e) {
    if (window.location.pathname === '/') {
        // Already on home page - smooth scroll
        e.preventDefault();
        const reservationSection = document.getElementById('reservation');
        if (reservationSection) {
            window.scrollTo({
                top: reservationSection.offsetTop - 100,
                behavior: 'smooth'
            });

            // Update URL without page reload
            history.pushState(null, '', '/#reservation');
        }
    } else {
        // Optional: Add loading state while navigating
        this.classList.add('loading');

        // Optional: Force scroll to top after navigation
        setTimeout(() => {
            window.scrollTo(0, 0);
        }, 10);

        // Default behavior will handle the navigation
    }
});