/**
 * Settings Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // Initialize all settings forms
    initializeSettingsForms();
});

function initializeSettingsForms() {
    const forms = document.querySelectorAll('.settings-form');
    forms.forEach(form => {
        form.addEventListener('submit', handleSettingsFormSubmit);
    });
}

function handleSettingsFormSubmit(event) {
    event.preventDefault();

    if (adminCommon.validateForm(event.target)) {
        const formType = event.target.closest('.settings-card').querySelector('h3').textContent;

        // Handle different form types
        switch (formType) {
            case 'Restaurant Information':
                handleRestaurantInfoSubmit(event.target);
                break;
            case 'Business Hours':
                handleBusinessHoursSubmit(event.target);
                break;
            case 'Notification Settings':
                handleNotificationSettingsSubmit(event.target);
                break;
            case 'Security Settings':
                handleSecuritySettingsSubmit(event.target);
                break;
        }
    }
}

function handleRestaurantInfoSubmit(form) {
    // Implement restaurant information update
    adminCommon.showToast('Restaurant information updated successfully', 'success');
}

function handleBusinessHoursSubmit(form) {
    // Implement business hours update
    adminCommon.showToast('Business hours updated successfully', 'success');
}

function handleNotificationSettingsSubmit(form) {
    // Implement notification settings update
    adminCommon.showToast('Notification settings updated successfully', 'success');
}

function handleSecuritySettingsSubmit(form) {
    const currentPassword = form.querySelector('#current-password').value;
    const newPassword = form.querySelector('#new-password').value;
    const confirmPassword = form.querySelector('#confirm-password').value;

    if (newPassword !== confirmPassword) {
        adminCommon.showToast('New passwords do not match', 'error');
        return;
    }

    // Implement password change
    adminCommon.showToast('Password changed successfully', 'success');
    form.reset();
} 