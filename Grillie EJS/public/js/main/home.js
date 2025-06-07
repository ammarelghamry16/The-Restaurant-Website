/**
 * add event listener on multiple elements 
 */

const addEventOnElementss = function (elements, eventType, callback) {
    for (let i = 0, len = elements.length; i < len; i++) {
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
let sliderCount = parseInt(heroSlider.dataset.heroSlider) || 0;
let currentSlidePos = 0;
let lastActiveSliderItem = heroSliderItems[0];


// TO REMOVE ACTIVE FROM CLASS TO ANOTHER
const updateSliderPos = function () {
    if (!lastActiveSliderItem || !heroSliderItems[currentSlidePos]) return;

    lastActiveSliderItem.classList.remove("active");
    heroSliderItems[currentSlidePos].classList.add("active");
    lastActiveSliderItem = heroSliderItems[currentSlidePos];
}

const slideNext = function () {
    if (sliderCount === 0) return;
    currentSlidePos = (currentSlidePos + 1) % sliderCount;
    updateSliderPos();
}

const slidePrev = function () {
    if (sliderCount === 0) return;
    currentSlidePos = ((currentSlidePos - 1) + sliderCount) % sliderCount;
    updateSliderPos();
}

heroSliderNextBtn.addEventListener("click", slideNext);
heroSliderPrevBtn.addEventListener("click", slidePrev);


/**
 * AUTO SLIDE
 */

let autoSlideInterval;

const autoSlide = function () {
    if (sliderCount === 0) return;
    autoSlideInterval = setInterval(slideNext, 7000);
}

addEventOnElementss([heroSliderNextBtn, heroSliderPrevBtn], "mouseover", function () {
    clearInterval(autoSlideInterval);
});

addEventOnElementss([heroSliderNextBtn, heroSliderPrevBtn], "mouseout", autoSlide);

window.addEventListener("load", autoSlide);


/*======================================== API CALLS ===============================================*/

// const getAllSlides = async function () {
//     // Only fetch if we don't have any slides
//     if (sliderCount === 0) {
//         try {
//             const response = await axios.get('/api/hero-slides');

//             if (response.data.success) {
//                 const slides = response.data.slides;

//                 // Update slider count
//                 sliderCount = slides.length;
//                 heroSlider.dataset.heroSlider = slides.length;

//                 // Clear existing slides
//                 heroSlider.innerHTML = '';

//                 // Add new slides
//                 slides.forEach((slide, index) => {
//                     const slideItem = document.createElement('li');
//                     slideItem.className = `slider-item ${index === 0 ? 'active' : ''}`;
//                     slideItem.setAttribute('data-hero-slider-item', '');

//                     slideItem.innerHTML = `
//                         <div class="slider-background">
//                             <img src="${slide.imagePath}" width="1880" height="950" alt="" class="img-cover">
//                         </div>
//                         <p class="label-2 section-subtitle slider-reveal">${slide.subtitle}</p>
//                         <h1 class="display-1 hero-title slider-reveal">${slide.title}</h1>
//                         <p class="body-2 hero-text slider-reveal">${slide.description}</p>
//                         <a href="/home/menu" class="btn btn-primary slider-reveal">
//                             <span class="text text-1">View Our Menu</span>
//                             <span class="text text-2" aria-hidden="true">View Our Menu</span>
//                         </a>
//                     `;

//                     heroSlider.appendChild(slideItem);
//                 });

//                 // Reinitialize slider items
//                 heroSliderItems = document.querySelectorAll("[data-hero-slider-item]");
//                 lastActiveSliderItem = heroSliderItems[0];

//                 // Restart auto slide
//                 clearInterval(autoSlideInterval);
//                 autoSlide();
//             } else {
//                 console.error('Failed to load slides:', response.data.message);
//             }
//         } catch (error) {
//             console.error('Error fetching slides:', error);
//         }
//     }
// }

// Call getAllSlides when page loads
// document.addEventListener('DOMContentLoaded', getAllSlides);