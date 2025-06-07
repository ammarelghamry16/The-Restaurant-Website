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
function storeAuthData(accessToken, refreshToken, userData) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
}

function updateAccessToken(accessToken) {
    localStorage.setItem('accessToken', accessToken);
}

function clearAuthData() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
}

// Add axios interceptors for token refresh
axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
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

        // If error is 401 and we haven't tried to refresh token yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try to refresh the token
                const refreshToken = localStorage.getItem('refreshToken');
                if (!refreshToken) {
                    console.error('No refresh token available');
                    throw new Error('No refresh token available');
                }

                console.log('Attempting to refresh token...');
                const response = await axios.post('/auth/refresh', { refreshToken });

                if (response.data.success) {
                    console.log('Token refresh successful');
                    // Update the access token
                    localStorage.setItem('accessToken', response.data.accessToken);

                    // Retry the original request with new token
                    originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
                    return axios(originalRequest);
                } else {
                    console.error('Token refresh failed:', response.data.message);
                    throw new Error(response.data.message || 'Token refresh failed');
                }
            } catch (refreshError) {
                console.error('Token refresh error:', refreshError);
                // If refresh fails, clear auth data and redirect to login
                clearAuthData();
                isLoggedIn = false;
                userType = null;
                updateLoginButton();
                showNotification('Session expired. Please login again.', 'error');
                openLoginModal();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

function checkAuth() {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (accessToken && refreshToken && user) {
        isLoggedIn = true;
        userType = user.role;
        updateLoginButton(user.firstName);
    } else {
        isLoggedIn = false;
        userType = null;
        updateLoginButton();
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

// ==================== UI/MODAL FUNCTIONS ====================
function openLoginModal() {
    if (loginModal && loginForm) {
        loginModal.classList.add('active');
        loginForm.classList.add('active');
        if (signupForm) signupForm.classList.remove('active');
        if (profileModal) profileModal.classList.remove('active');
        document.body.style.overflow = 'hidden';
    }
}

function openSignupModal() {
    if (loginModal && signupForm) {
        loginModal.classList.add('active');
        signupForm.classList.add('active');
        if (loginForm) loginForm.classList.remove('active');
        if (profileModal) profileModal.classList.remove('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    if (loginModal) {
        loginModal.classList.remove('active');
        if (loginForm) loginForm.classList.remove('active');
        if (signupForm) signupForm.classList.remove('active');
        if (profileModal) profileModal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function updateLoginButton(name) {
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
        const response = await axios.post('/auth/login',
            { email, password },
            { withCredentials: true } // Important for session cookies
        );

        if (response.data.success) {
            // Check user role to determine authentication method
            if (response.data.user.role === 'user') {
                // Handle normal user login (JWT)
                storeAuthData(
                    response.data.accessToken,
                    response.data.refreshToken,
                    response.data.user
                );
                isLoggedIn = true;
                userType = 'user';
                updateLoginButton(response.data.user.firstName);
                closeModal();
                showNotification('Login successful', 'success');
            } else if (response.data.user.role === 'admin' || response.data.user.role === 'staff') {
                // Handle admin/staff login (Session-based)
                isLoggedIn = true;
                userType = response.data.user.role;

                // Redirect to admin dashboard
                if (response.data.redirect) {
                    window.location.href = response.data.redirect;
                } else {
                    // Fallback redirect if server doesn't provide one
                    window.location.href = '/admin/dashboard';
                }
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.response?.data?.message || 'Login failed', 'error');
    }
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
            storeAuthData(
                response.data.accessToken,
                response.data.refreshToken,
                response.data.user
            );
            isLoggedIn = true;
            userType = response.data.user.role;
            updateLoginButton(response.data.user.firstName);
            closeModal();
            showNotification('Signup successful', 'success');
        }
    } catch (error) {
        showNotification(error.response?.data?.message || 'Signup failed', 'error');
    }
}

async function handleLogout() {
    try {
        await axios.post('/auth/logout');
        clearAuthData(); // This function handles the original token clearing
        isLoggedIn = false;
        userType = null;
        updateLoginButton();
        closeModal();
        showNotification('Logged out successfully', 'success');
    } catch (error) {
        showNotification('Error logging out', 'error');
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function () {
    // Add event listeners
    if (loginButton) {
        loginButton.addEventListener('click', handleLogout);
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
        let isMouseDown = false;
        let isMouseDownInside = false;

        loginModal.addEventListener('mousedown', (e) => {
            isMouseDown = true;
            // Check if the click started inside any modal content
            if (e.target.closest('.login-modal') ||
                e.target.closest('.signup-modal') ||
                e.target.closest('.profile-modal')) {
                isMouseDownInside = true;
            }
        });

        loginModal.addEventListener('mouseup', (e) => {
            // Only close if the mouse was not pressed inside any modal content
            if (isMouseDown && !isMouseDownInside && e.target === loginModal) {
                closeModal();
            }
            // Reset the flags
            isMouseDown = false;
            isMouseDownInside = false;
        });

        // Reset flags if mouse leaves the window
        window.addEventListener('mouseleave', () => {
            isMouseDown = false;
            isMouseDownInside = false;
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
    checkAuth();

    // Profile Modal Elements
    const profileModal = document.querySelector('.profile-modal');
    const closeProfileModal = document.getElementById('closeProfileModal');
    const profileForm = document.getElementById('profileForm');
    const profileLogoutBtn = document.getElementById('profileLogoutBtn');

    // Function to open profile modal
    function openProfileModal() {
        if (loginModal && profileModal) {
            loginModal.classList.add('active');
            profileModal.classList.add('active');
            if (loginForm) loginForm.classList.remove('active');
            if (signupForm) signupForm.classList.remove('active');
            document.body.style.overflow = 'hidden';
            loadUserProfile();
        }
    }

    // Function to load user profile data
    async function loadUserProfile() {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) return;

            // Fill form with user data
            document.getElementById('profileFirstName').value = user.firstName || '';
            document.getElementById('profileLastName').value = user.lastName || '';
            document.getElementById('profileEmail').value = user.email || '';
            document.getElementById('profilePhone').value = user.phoneNumber || '';

            // Fill address fields if they exist
            if (user.address) {
                document.getElementById('profileStreet').value = user.address.street || '';
                document.getElementById('profileCity').value = user.address.city || '';
                document.getElementById('profileState').value = user.address.state || '';
                document.getElementById('profileZipCode').value = user.address.zipCode || '';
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
            // Validate only the fields that have values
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

    // Update login button click handler
    function handleLoginButtonClick(e) {
        e.preventDefault();
        if (isLoggedIn) {
            openProfileModal();
        } else {
            openLoginModal();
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

    // Update login button click handler
    if (loginButton) {
        loginButton.removeEventListener('click', handleLogout);
        loginButton.addEventListener('click', handleLoginButtonClick);
    }
});
