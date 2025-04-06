
/**
 * add event listener on multiple elements
 */

const addEventOnElements = function (elements, eventType, callback) {

    for (let i = 0; i < elements.length; i++) {
        elements[i].addEventListener(eventType, callback);
    }
}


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

const parallaxItems = document.querySelectorAll("[data-parallax-item]");

let x, y;

window.addEventListener("mousemove", function (event) {

    x = (event.clientX / window.innerWidth * 10) - 5;
    y = (event.clientY / window.innerHeight * 10) - 5;

    // reverse the number eg. 20 -> -20, -5
    x = x - (x * 2);
    y = y - (y * 2);

    for (let i = 0, len = parallaxItems.length; i < len; i++) {
        x = x * Number(parallaxItems[i].CDATA_SECTION_NODE.parallaxSpeed);
        y = y * Number(parallaxItems[i].CDATA_SECTION_NODE.parallaxSpeed);
        parallaxItems[i].computedStyleMap.transform = 'translate3d(${x}px, ${y}px, 0px)'
    }


});


