'use strict';

// Check if axios is loaded
console.log('Axios available:', typeof axios !== 'undefined');

// ==================== UTILITY FUNCTIONS ====================

/**
 * Add event listener to multiple elements
 * @param {NodeList|Array} elements - Elements to add event listener to
 * @param {string} eventType - Type of event to listen for
 * @param {Function} callback - Function to call when event occurs
 */
function addEventOnElements(elements, eventType, callback) {
    elements.forEach(element => {
        element.addEventListener(eventType, callback);
    });
}

/**
 * Preload
 * 
 * loading will end after document is loaded
 */

// const preloader = document.querySelector("[data-preload]")

// window.addEventListener("load", function () {
//     preloader.classList.add("loaded")
//     document.body.classList.add("loaded");
// });

/**
 * navbar
 */

// ==================== UTILITY FUNCTIONS ====================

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

////////////////////* TILL HERE MODIFIED IN HERO PART *////////////////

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

///////////////////////// Login part /////////////////////////

// ==================== CONSTANTS AND VARIABLES ====================


// DOM Elements
const loginModal = document.getElementById('loginModal');
const closeLoginModal = document.getElementById('closeLoginModal');
const closeSignupModal = document.getElementById('closeSignupModal');
const showSignupModal = document.getElementById('showSignupModal');
const showLoginModal = document.getElementById('showLoginModal');
const loginForm = document.querySelector('.login-modal');
const signupForm = document.querySelector('.signup-modal');
const profileModal = document.querySelector('.profile-modal');
const showPassword = document.getElementById('showPassword');
const showSignupPassword = document.getElementById('showSignupPassword');
const passwordInput = document.getElementById('password');
const signupPasswordInput = document.getElementById('signupPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const loginButton = document.getElementById('loginButton');

// Social login buttons
const googleLoginBtn = document.getElementById('googleLogin');
const facebookLoginBtn = document.getElementById('facebookLogin');
const appleLoginBtn = document.getElementById('appleLogin');
const googleSignupBtn = document.getElementById('googleSignup');
const facebookSignupBtn = document.getElementById('facebookSignup');
const appleSignupBtn = document.getElementById('appleSignup');

// State variables
let isLoggedIn = false;
let userType = null;


// ==================== AUTHENTICATION FUNCTIONS ====================
async function handleLogin(e) {
    e.preventDefault();

    // Get form elements with correct IDs
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    // Check if elements exist
    if (!emailInput || !passwordInput) {
        console.error('Login form elements not found');
        showNotification('Login form is not properly loaded', 'error');
        return;
    }

    const email = emailInput.value;
    const password = passwordInput.value;

    try {
        const response = await axios.post('/auth/login', { email, password });

        if (response.data.success) {
            // Store auth data and update UI
            localStorage.setItem('user', JSON.stringify(response.data.user));

            isLoggedIn = true;
            userType = response.data.user.role;

            // Update UI
            updateLoginButton(response.data.user.firstName);
            closeModal();
            showNotification('Login successful', 'success');

            // Handle admin/staff redirect
            if (response.data.user.role === 'admin' || response.data.user.role === 'staff') {
                if (response.data.redirect) {
                    window.location.href = response.data.redirect;
                } else {
                    window.location.href = '/admin/dashboard';
                }
            }

            await checkActiveOrder();
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.response?.data?.message || 'Login failed', 'error');
    }
}

// Add axios interceptors for token refresh
axios.interceptors.request.use(
    (config) => {
        config.withCredentials = true; // Ensure cookies are sent with requests
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);



// Response interceptor for handling token refresh
axios.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Only attempt refresh if user is logged in and we haven't tried yet
        if (error.response?.status === 401 && !originalRequest._retry && isLoggedIn) {
            originalRequest._retry = true;

            try {
                const response = await axios.post('/auth/refresh');

                if (response.data.success) {
                    // retry the original request with the new access token
                    return axios(originalRequest);
                } else {
                    throw new Error(response.data.message || 'Token refresh failed');
                }
            } catch (refreshError) {
                console.error('Token refresh error:', refreshError);
                // If refresh fails, clear auth data and redirect to login
                await handleLogout();
                showNotification('Session expired. Please login again.', 'error');
                openLoginModal();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

async function checkAuth() {
    try {
        // Make API call to verify authentication status
        const response = await axios.get('/auth/check');

        if (response.data.success) {
            // Update UI with user data from response
            isLoggedIn = true;
            userType = response.data.user.role;
            updateLoginButton(response.data.user.firstName);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        } else {
            isLoggedIn = false;
            userType = null;
            updateLoginButton();
            localStorage.removeItem('user');
        }
    } catch (error) {
        // Only log if it's not an expected 401 response
        if (error.response?.status !== 401) {
            console.error('Unexpected auth check error:', error);
        }
        isLoggedIn = false;
        userType = null;
        updateLoginButton();
        localStorage.removeItem('user');
    }
}

// ==================== FORM VALIDATION FUNCTIONS ====================
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
    return passwordRegex.test(password);
}

function validateName(name) {
    const nameRegex = /^[a-zA-Z\s]{2,}$/;
    return nameRegex.test(name);
}

function validatePhoneNumber(phone) {
    // Remove any spaces, dashes, or parentheses
    const cleanNumber = phone.replace(/[\s\-\(\)]/g, '');

    // Check if number starts with +20
    if (cleanNumber.startsWith('+20')) {
        // Remove +20 to check the rest of the number
        const numberWithoutPrefix = cleanNumber.substring(3);
        // Check if the number starts with 10, 11, 12, or 15
        const validPrefixes = ['10', '11', '12', '15'];
        const prefix = numberWithoutPrefix.substring(0, 2);
        if (!validPrefixes.includes(prefix)) return false;
        // Check if the remaining part is 8 digits
        const remainingDigits = numberWithoutPrefix.substring(2);
        return remainingDigits.length === 8 && /^\d+$/.test(remainingDigits);
    } else {
        // Check if the number starts with 010, 011, 012, or 015
        const validPrefixes = ['010', '011', '012', '015'];
        const prefix = cleanNumber.substring(0, 3);
        if (!validPrefixes.includes(prefix)) return false;
        // Check if the remaining part is 8 digits
        const remainingDigits = cleanNumber.substring(3);
        return remainingDigits.length === 8 && /^\d+$/.test(remainingDigits);
    }
}

function validateZipCode(zip) {
    // Egyptian postal codes can be 5-7 digits
    const zipRegex = /^\d{5,7}$/;
    return zipRegex.test(zip);
}

function showError(element, message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.color = '#ff4444';
    errorDiv.style.fontSize = '1.2rem';
    errorDiv.style.marginTop = '5px';

    const existingError = element.parentElement.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    element.parentElement.appendChild(errorDiv);
    element.style.borderColor = '#ff4444';
}

function clearError(element) {
    const errorDiv = element.parentElement.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.remove();
    }
    element.style.borderColor = '';
}

// ==================== PROFILE FUNCTIONS ====================
async function loadUserProfile() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            showNotification('User data not found', 'error');
            return;
        }

        // Fill form with user data
        const firstNameInput = document.getElementById('profileFirstName');
        const lastNameInput = document.getElementById('profileLastName');
        const emailInput = document.getElementById('profileEmail');
        const phoneInput = document.getElementById('profilePhone');
        const streetInput = document.getElementById('profileStreet');
        const cityInput = document.getElementById('profileCity');
        const stateInput = document.getElementById('profileState');
        const zipCodeInput = document.getElementById('profileZipCode');

        if (firstNameInput) firstNameInput.value = user.firstName || '';
        if (lastNameInput) lastNameInput.value = user.lastName || '';
        if (emailInput) emailInput.value = user.email || '';
        if (phoneInput) phoneInput.value = user.phoneNumber || '';

        // Fill address fields if they exist
        if (user.address) {
            if (streetInput) streetInput.value = user.address.street || '';
            if (cityInput) cityInput.value = user.address.city || '';
            if (stateInput) stateInput.value = user.address.state || '';
            if (zipCodeInput) zipCodeInput.value = user.address.zipCode || '';
        }

        // Add input event listeners for real-time validation
        const inputs = document.querySelectorAll('#profileForm input');
        inputs.forEach(input => {
            input.addEventListener('input', function () {
                clearError(this);
            });
        });
    } catch (error) {
        console.error('Error loading profile:', error);
        showNotification('Error loading profile data', 'error');
    }
}

// ==================== MODAL FUNCTIONS ====================
function openLoginModal() {
    if (loginModal && loginForm) {
        loginModal.classList.add('active');
        loginForm.classList.add('active');
        if (signupForm) signupForm.classList.remove('active');
        document.body.style.overflow = 'hidden';
    }
}

function openSignupModal() {
    if (loginModal && signupForm) {
        loginModal.classList.add('active');
        signupForm.classList.add('active');
        if (loginForm) loginForm.classList.remove('active');
        document.body.style.overflow = 'hidden';
    }
}

function openProfileModal() {
    const profileModalOverlay = document.getElementById('profileModalOverlay');
    if (profileModalOverlay && profileModal) {
        profileModalOverlay.classList.add('active');
        profileModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        loadUserProfile();
    }
}

function closeModal() {
    const loginModal = document.getElementById('loginModal');
    const profileModalOverlay = document.getElementById('profileModalOverlay');

    if (loginModal) {
        loginModal.classList.remove('active');
        const loginForm = document.querySelector('.login-modal');
        const signupForm = document.querySelector('.signup-modal');

        // Clear login form fields
        if (loginForm) {
            loginForm.classList.remove('active');
            const loginInputs = loginForm.querySelectorAll('input');
            loginInputs.forEach(input => {
                input.value = '';
                clearError(input);
            });
        }

        // Clear signup form fields
        if (signupForm) {
            signupForm.classList.remove('active');
            const signupInputs = signupForm.querySelectorAll('input');
            signupInputs.forEach(input => {
                input.value = '';
                clearError(input);
            });
        }
    }

    if (profileModalOverlay) {
        profileModalOverlay.classList.remove('active');
        const profileModal = document.querySelector('.profile-modal');
        if (profileModal) profileModal.classList.remove('active');
    }

    document.body.style.overflow = '';
}

function updateLoginButton(name) {
    const loginButton = document.getElementById('loginButton');
    if (!loginButton) return;

    if (isLoggedIn && name) {
        loginButton.innerHTML = `
            <span class="text text-1">
                <ion-icon name="person-outline"></ion-icon>
                ${name}
            </span>
            <span class="text text-2" aria-hidden="true">
                <ion-icon name="person-outline"></ion-icon>
                ${name}
            </span>
        `;
        // Remove any existing click handlers
        const newLoginButton = loginButton.cloneNode(true);
        loginButton.parentNode.replaceChild(newLoginButton, loginButton);
        // Add profile modal handler
        newLoginButton.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            openProfileModal();
        });
    } else {
        loginButton.innerHTML = `
            <span class="text text-1">
                <ion-icon name="person-outline"></ion-icon>
                Sign In
            </span>
            <span class="text text-2" aria-hidden="true">
                <ion-icon name="person-outline"></ion-icon>
                Sign In
            </span>
        `;
        // Remove any existing click handlers
        const newLoginButton = loginButton.cloneNode(true);
        loginButton.parentNode.replaceChild(newLoginButton, loginButton);
        // Add login modal handler
        newLoginButton.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            openLoginModal();
        });
    }
}

// ==================== NOTIFICATION FUNCTIONS ====================
function showNotification(message, type = 'success') {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;

    // Add icon based on type
    let icon;
    switch (type) {
        case 'success':
            icon = 'checkmark-circle';
            break;
        case 'error':
            icon = 'close-circle';
            break;
        case 'info':
            icon = 'information-circle';
            break;
        default:
            icon = 'notifications';
    }

    notification.innerHTML = `
        <ion-icon name="${icon}-outline"></ion-icon>
        <span>${message}</span>
    `;

    container.appendChild(notification);

    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 100);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==================== EVENT HANDLERS ====================
function handleSocialLogin(provider) {
    alert(`Logging in with ${provider}...`);
    isLoggedIn = true;
    userType = 'user';
    closeModal();
    updateLoginButton();
}

async function handleSignup(e) {
    e.preventDefault();
    const firstName = document.getElementById('signupFirstName').value;
    const lastName = document.getElementById('signupLastName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    try {
        const response = await axios.post('/auth/signup', {
            firstName,
            lastName,
            email,
            password
        });
        if (response.data.success) {
            if (response.data.user) {
                localStorage.setItem('user', JSON.stringify(response.data.user));
            }
            isLoggedIn = true;
            userType = response.data.user.role;
            updateLoginButton(response.data.user.firstName);
            closeModal();
            showNotification('Signup successful', 'success');
        }
    } catch (error) {
        console.error('Signup error:', error.response?.data || error);
        showNotification(error.response?.data?.message || 'Signup failed', 'error');
    }
}

async function handleLogout() {
    try {
        // Clear any remaining localStorage data
        localStorage.clear();
        await axios.post('/auth/logout');
        isLoggedIn = false;
        userType = null;
        updateLoginButton();
        closeModal();
        showNotification('Logged out successfully', 'success');

        // Add a small delay to show the notification before refreshing
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    } catch (error) {
        showNotification('Error logging out', 'error');
    }
}

// ==================== NAVIGATION FUNCTIONS ====================
function updateActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.navbar-link');

    navLinks.forEach(link => {
        // Remove active class from all links
        link.classList.remove('active');

        // Get the href attribute and remove any hash
        const href = link.getAttribute('href').split('#')[0];

        // Add active class if the current path matches the link's href
        if (currentPath === href ||
            (currentPath === '' && href === '/') ||
            (currentPath.startsWith(href) && href !== '/')) {
            link.classList.add('active');
        }
    });
}

// ==================== ORDER TRACKING FUNCTIONS ====================

/**
 * Check if user has an active order and show/hide tracking nav accordingly
 */
async function checkActiveOrder() {
    try {
        const response = await axios.get('/orders/active');
        const orderTrackingNav = document.getElementById('orderTrackingNav');

        if (response.data.hasActiveOrder) {
            orderTrackingNav.style.display = 'block';
            // Store order ID for tracking
            localStorage.setItem('activeOrderId', response.data.orderId);
        } else {
            orderTrackingNav.style.display = 'none';
            localStorage.removeItem('activeOrderId');
        }
    } catch (error) {
        console.error('Error checking active order:', error);
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async function () {
    // Initial setup of login button
    if (loginButton) {
        // Remove any existing event listeners
        const newLoginButton = loginButton.cloneNode(true);
        loginButton.parentNode.replaceChild(newLoginButton, loginButton);

        // Add click handler based on login state
        if (isLoggedIn) {
            newLoginButton.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                openProfileModal();
            });
        } else {
            newLoginButton.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                openLoginModal();
            });
        }
    }

    if (showSignupModal) {
        showSignupModal.addEventListener('click', (e) => {
            e.preventDefault();
            openSignupModal();
        });
    }

    if (showLoginModal) {
        showLoginModal.addEventListener('click', (e) => {
            e.preventDefault();
            openLoginModal();
        });
    }

    if (closeLoginModal) {
        closeLoginModal.addEventListener('click', closeModal);
    }

    if (closeSignupModal) {
        closeSignupModal.addEventListener('click', closeModal);
    }

    // Close modal when clicking outside
    if (loginModal) {
        loginModal.addEventListener('click', function (e) {
            if (e.target === loginModal) {
                closeModal();
            }
        });
    }

    // Password visibility toggle
    if (showPassword && passwordInput) {
        showPassword.addEventListener('change', function () {
            passwordInput.type = this.checked ? 'text' : 'password';
        });
    }

    if (showSignupPassword && signupPasswordInput && confirmPasswordInput) {
        showSignupPassword.addEventListener('change', function () {
            signupPasswordInput.type = this.checked ? 'text' : 'password';
            confirmPasswordInput.type = this.checked ? 'text' : 'password';
        });
    }

    // Social login handlers
    if (googleLoginBtn) googleLoginBtn.addEventListener('click', () => handleSocialLogin('Google'));
    if (facebookLoginBtn) facebookLoginBtn.addEventListener('click', () => handleSocialLogin('Facebook'));
    if (appleLoginBtn) appleLoginBtn.addEventListener('click', () => handleSocialLogin('Apple'));
    if (googleSignupBtn) googleSignupBtn.addEventListener('click', () => handleSocialLogin('Google'));
    if (facebookSignupBtn) facebookSignupBtn.addEventListener('click', () => handleSocialLogin('Facebook'));
    if (appleSignupBtn) appleSignupBtn.addEventListener('click', () => handleSocialLogin('Apple'));

    // Form submissions
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    const signupSubmitBtn = document.getElementById('signupSubmitBtn');

    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', handleLogin);
    } else {
        console.error('Login submit button not found');
    }

    if (signupSubmitBtn) {
        signupSubmitBtn.addEventListener('click', handleSignup);
    } else {
        console.error('Signup submit button not found');
    }

    // Clear errors on input
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', function () {
            clearError(this);
        });
    });

    // Check authentication status
    await checkAuth();

    // Profile Modal Elements
    const profileModal = document.querySelector('.profile-modal');
    const closeProfileModal = document.getElementById('closeProfileModal');
    const profileForm = document.getElementById('profileForm');
    const profileLogoutBtn = document.getElementById('profileLogoutBtn');

    // Function to handle profile update
    async function handleProfileUpdate(e) {
        e.preventDefault();
        let isValid = true;
        const changedFields = {};

        // Get current user data from localStorage
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

        // Get form elements
        const firstName = document.getElementById('profileFirstName');
        const lastName = document.getElementById('profileLastName');
        const email = document.getElementById('profileEmail');
        const phone = document.getElementById('profilePhone');
        const street = document.getElementById('profileStreet');
        const city = document.getElementById('profileCity');
        const state = document.getElementById('profileState');
        const zipCode = document.getElementById('profileZipCode');

        // Clear previous errors
        [firstName, lastName, email, phone, street, city, state, zipCode].forEach(clearError);

        // Validate and check changes for each field independently
        // First Name (Required)
        if (firstName.value !== currentUser.firstName) {
            if (!firstName.value.trim()) {
                showError(firstName, 'First name is required');
                isValid = false;
            } else if (!validateName(firstName.value)) {
                showError(firstName, 'First name should only contain letters and be at least 2 characters long');
                isValid = false;
            } else {
                changedFields.firstName = firstName.value;
            }
        }

        // Last Name (Required)
        if (lastName.value !== currentUser.lastName) {
            if (!lastName.value.trim()) {
                showError(lastName, 'Last name is required');
                isValid = false;
            } else if (!validateName(lastName.value)) {
                showError(lastName, 'Last name should only contain letters and be at least 2 characters long');
                isValid = false;
            } else {
                changedFields.lastName = lastName.value;
            }
        }

        // Email (Required)
        if (email.value !== currentUser.email) {
            if (!email.value.trim()) {
                showError(email, 'Email is required');
                isValid = false;
            } else if (!validateEmail(email.value)) {
                showError(email, 'Please enter a valid email address');
                isValid = false;
            } else {
                changedFields.email = email.value;
            }
        }

        // Phone (Optional)
        if (phone.value !== currentUser.phoneNumber) {
            if (phone.value.trim()) {  // Only validate if phone is provided
                if (!validatePhoneNumber(phone.value)) {
                    showError(phone, 'Please enter a valid Egyptian phone number (+20 followed by 010, 011, 012, or 015 and 8 digits)');
                    isValid = false;
                } else {
                    changedFields.phoneNumber = phone.value;
                }
            } else {
                // If phone is empty, set it to empty string instead of null
                changedFields.phoneNumber = '';
            }
        }

        // Handle address fields - all optional
        const currentAddress = currentUser.address || {};
        const newAddress = {
            street: street.value.trim(),
            city: city.value.trim(),
            state: state.value.trim(),
            zipCode: zipCode.value.trim()
        };

        // Check if any address field has changed
        const hasAddressChanges = Object.entries(newAddress).some(([key, value]) =>
            value !== (currentAddress[key] || '')
        );

        if (hasAddressChanges) {
            // Only validate non-empty fields
            if (newAddress.street && !newAddress.street) {
                showError(street, 'Please enter a valid street address');
                isValid = false;
            }
            if (newAddress.city && !newAddress.city) {
                showError(city, 'Please enter a valid city name');
                isValid = false;
            }
            if (newAddress.state && !newAddress.state) {
                showError(state, 'Please enter a valid state name');
                isValid = false;
            }
            if (newAddress.zipCode && !validateZipCode(newAddress.zipCode)) {
                showError(zipCode, 'Please enter a valid Egyptian postal code (5-7 digits)');
                isValid = false;
            }

            if (isValid) {
                // Only include non-empty address fields
                const filteredAddress = Object.entries(newAddress)
                    .filter(([_, value]) => value !== '')
                    .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {});

                if (Object.keys(filteredAddress).length > 0) {
                    changedFields.address = filteredAddress;
                } else {
                    // If all address fields are empty, set address to null to remove it
                    changedFields.address = null;
                }
            }
        }

        if (!isValid) return;

        // If no fields have changed, show message and return
        if (Object.keys(changedFields).length === 0) {
            showNotification('No changes detected', 'info');
            return;
        }

        try {
            const response = await axios.put('/auth/profile', changedFields);

            if (response.data.success) {
                // Update local storage with new user data
                const updatedUser = { ...currentUser, ...response.data.user };
                localStorage.setItem('user', JSON.stringify(updatedUser));

                // Update UI
                updateLoginButton(updatedUser.firstName);
                showNotification('Profile updated successfully', 'success');
                closeModal();
            } else {
                showNotification(response.data.message || 'Failed to update profile', 'error');
            }
        } catch (error) {
            console.error('Profile update error:', error);
            console.error('Error response:', error.response?.data);
            console.error('Changed fields:', changedFields);

            const errorMessage = error.response?.data?.message || 'Error updating profile';

            // Handle specific error cases
            if (errorMessage.includes('email')) {
                showError(email, 'This email is already registered');
            } else if (errorMessage.includes('phone')) {
                showError(phone, 'This phone number is already registered');
            } else {
                showNotification(errorMessage, 'error');
            }
        }
    }

    // Profile modal event listeners
    if (closeProfileModal) {
        closeProfileModal.addEventListener('click', closeModal);
    }

    if (document.getElementById('saveProfileBtn')) {
        document.getElementById('saveProfileBtn').addEventListener('click', handleProfileUpdate);
    }

    if (profileLogoutBtn) {
        profileLogoutBtn.addEventListener('click', handleLogout);
    }

    // Call updateActiveNavLink when the page loads


    const chatIcon = document.getElementById('chatbot-icon');
    const chatBox = document.getElementById('chatbox');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');

    if (!chatIcon || !chatBox || !userInput || !chatMessages) {
        console.error("Chatbot elements not found!");
        return;
    }

    chatIcon.onclick = () => {
        chatBox.style.display = chatBox.style.display === 'none' ? 'flex' : 'none';
    };

    userInput.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter' && userInput.value.trim()) {
            const userMessage = userInput.value;
            appendMessage('You', userMessage);
            userInput.value = '';

            try {
                const response = await axios.post('/api/chat', { message: userMessage });
                appendMessage('Bot', response.data.reply);
            } catch (err) {
                appendMessage('Bot', 'Error: Could not connect to chatbot.');
                console.error(err);
            }
        }
    });

    function appendMessage(sender, text) {
        const div = document.createElement('div');
        div.style.marginBottom = '6px';
        div.innerHTML = `<strong>${sender}:</strong> ${text}`;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    updateActiveNavLink();

    // Check for active order when page loads
    await checkActiveOrder();
});
