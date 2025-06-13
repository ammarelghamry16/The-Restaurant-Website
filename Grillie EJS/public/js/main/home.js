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

// Mini Table Status Grid UpdaterAdd commentMore actions
async function updateMiniTableGrid() {
    try {
        const res = await axios.get('/admin/api/reservations?status=all');
        if (!res.data || !res.data.reservations) return;
        const reservations = res.data.reservations;
        // Map table number to status (default: available)
        const tableStatus = {};
        for (let i = 1; i <= 10; i++) tableStatus[i] = 'available';
        reservations.forEach(r => {
            if (r.tableNumber && r.status) {
                const num = parseInt(r.tableNumber);
                if (num >= 1 && num <= 10) tableStatus[num] = r.status.trim().toLowerCase();
            }
        });
        // Update DOM
        document.querySelectorAll('.mini-table-item').forEach(item => {
            const num = item.getAttribute('data-table');
            const status = tableStatus[num] || 'available';
            item.setAttribute('data-status', status);
            const indicator = item.querySelector('.mini-status-indicator');
            indicator.className = 'mini-status-indicator ' + status;
        });
    } catch (err) {
        // Optionally show error
    }
}
// Initial + polling
updateMiniTableGrid();
setInterval(updateMiniTableGrid, 2000);
document.addEventListener('DOMContentLoaded', function () {
    // Get DOM elements
    const tableButtons = document.querySelectorAll('.table-btn');
    const tableNumberInput = document.getElementById('tableNumber');
    const reservationForm = document.getElementById('reservationForm');
    const dateInput = document.getElementById('date');
    const timeInput = document.getElementById('time');
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const formArea = document.getElementById('reservation-form-area');
    let reservedTables = {};

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;

    // Fetch reserved tables for the selected date
    async function fetchReservedTables(date) {
        if (!date) return;
        try {
            const res = await fetch(`/api/reservations?date=${date}`);
            const data = await res.json();
            reservedTables = {};
            if (data.success && data.reservations) {
                data.reservations.forEach(r => {
                    reservedTables[`${r.tableNumber}-${r.time}`] = r.status;
                });
            }
            updateTableButtons();
        } catch (err) {
            console.error('Error fetching reserved tables:', err);
        }
    }

    // Update table buttons based on reservedTables
    function updateTableButtons() {
        const selectedDate = dateInput.value;
        const selectedTime = timeInput.value;
        tableButtons.forEach(btn => {
            const key = `${btn.dataset.table}-${selectedTime}`;
            if (reservedTables[key]) {
                btn.disabled = true;
                btn.classList.add('reserved');
                btn.textContent = 'Reserved';
            } else {
                btn.disabled = false;
                btn.classList.remove('reserved');
                btn.textContent = btn.dataset.table;
            }
        });
    }

    // Table selection handling
    tableButtons.forEach(button => {
        button.addEventListener('click', function () {
            if (this.disabled) return;
            tableButtons.forEach(btn => btn.classList.remove('selected'));
            this.classList.add('selected');
            tableNumberInput.value = this.dataset.table;
            formArea.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // On date or time change, fetch reserved tables and update buttons
    dateInput.addEventListener('change', function () {
        fetchReservedTables(dateInput.value);
    });
    timeInput.addEventListener('change', function () {
        updateTableButtons();
    });

    // Initial fetch
    fetchReservedTables(dateInput.value);

    // Form validation
    function validateForm() {
        let isValid = true;
        const errors = {
            date: '',
            time: '',
            name: '',
            phone: ''
        };

        if (!dateInput.value) {
            errors.date = 'Please select a date';
            isValid = false;
        } else {
            const selectedDate = new Date(dateInput.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (selectedDate < today) {
                errors.date = 'Please select a future date';
                isValid = false;
            }
        }

        if (!timeInput.value) {
            errors.time = 'Please select a time';
            isValid = false;
        } else {
            const [hours, minutes] = timeInput.value.split(':').map(Number);
            const selectedTime = hours * 60 + minutes;
            const openTime = 11 * 60; // 11:00 AM
            const closeTime = 22 * 60; // 10:00 PM
            if (selectedTime < openTime || selectedTime > closeTime) {
                errors.time = 'Please select a time between 11:00 AM and 10:00 PM';
                isValid = false;
            }
        }

        if (!nameInput.value) {
            errors.name = 'Please enter your name';
            isValid = false;
        } else if (!/^[A-Za-z ]+$/.test(nameInput.value)) {
            errors.name = 'Name should only contain letters and spaces';
            isValid = false;
        }

        if (!phoneInput.value) {
            errors.phone = 'Please enter your phone number';
            isValid = false;
        } else if (!/^01[0-9]{9}$/.test(phoneInput.value)) {
            errors.phone = 'Please enter a valid Egyptian phone number';
            isValid = false;
        }

        Object.keys(errors).forEach(field => {
            const errorElement = document.getElementById(`${field}Error`);
            if (errorElement) {
                errorElement.textContent = errors[field];
            }
        });

        return isValid;
    }

    // Form submission handling
    reservationForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        if (!tableNumberInput.value) {
            showNotification('Please select a table first', 'error');
            return;
        }

        // Check if table is already reserved for this date/time
        const key = `${tableNumberInput.value}-${timeInput.value}`;
        if (reservedTables[key]) {
            showNotification('This table is already reserved for the selected time.', 'error');
            updateTableButtons();
            return;
        }

        // Prepare form data
        const formData = {
            tableNumber: tableNumberInput.value,
            date: dateInput.value,
            time: timeInput.value,
            name: nameInput.value,
            phone: phoneInput.value
        };

        try {
            // Send reservation request to server
            const response = await fetch('/api/reservations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                showNotification('Reservation submitted! Your request is pending confirmation.', 'success');
                reservationForm.reset();
                tableButtons.forEach(btn => btn.classList.remove('selected'));
                fetchReservedTables(dateInput.value);
            } else {
                showNotification(data.message || 'Failed to make reservation. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('An error occurred. Please try again later.', 'error');
        }
    });

    // Real-time validation
    const inputs = [dateInput, timeInput, nameInput, phoneInput];
    inputs.forEach(input => {
        input.addEventListener('input', function () {
            validateForm();
        });
    });
}); 