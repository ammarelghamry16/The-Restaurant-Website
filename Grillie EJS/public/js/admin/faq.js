// FAQ Management JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize FAQ form submission
    const faqForm = document.getElementById('faqForm');
    if (faqForm) {
        faqForm.addEventListener('submit', handleFAQSubmit);
    }
});

// Open modal for adding new FAQ
function openAddFAQModal() {
    const modal = document.getElementById('faqModal');
    const modalTitle = document.getElementById('modalTitle');
    const faqForm = document.getElementById('faqForm');
    const faqId = document.getElementById('faqId');

    modalTitle.textContent = 'Add New FAQ';
    faqForm.reset();
    faqId.value = '';
    modal.style.display = 'block';
}

// Open modal for editing FAQ
function editFAQ(type) {
    const faqItem = document.querySelector(`[onclick="editFAQ('${type}')"]`).closest('.faq-item');
    const question = faqItem.querySelector('h3').textContent;
    const answer = faqItem.querySelector('.faq-answer p').textContent;

    const modal = document.getElementById('faqModal');
    const modalTitle = document.getElementById('modalTitle');
    const faqForm = document.getElementById('faqForm');
    const faqId = document.getElementById('faqId');
    const questionInput = document.getElementById('question');
    const answerInput = document.getElementById('answer');

    modalTitle.textContent = 'Edit FAQ';
    faqId.value = type;
    questionInput.value = question;
    answerInput.value = answer;
    modal.style.display = 'block';
}

// Close FAQ modal
function closeFAQModal() {
    const modal = document.getElementById('faqModal');
    modal.style.display = 'none';
}

// Handle FAQ form submission
async function handleFAQSubmit(event) {
    event.preventDefault();

    const faqId = document.getElementById('faqId').value;
    const question = document.getElementById('question').value;
    const answer = document.getElementById('answer').value;

    const faqData = {
        question,
        answer
    };

    try {
        const response = await fetch(`/admin/api/faqs/${faqId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(faqData)
        });

        if (response.ok) {
            showNotification('FAQ updated successfully!', 'success');
            closeFAQModal();
            
            // Update the FAQ item in the UI
            const faqItem = document.querySelector(`[onclick="editFAQ('${faqId}')"]`).closest('.faq-item');
            faqItem.querySelector('h3').textContent = question;
            faqItem.querySelector('.faq-answer p').textContent = answer;
        } else {
            throw new Error('Failed to update FAQ');
        }
    } catch (error) {
        console.error('Error updating FAQ:', error);
        showNotification('Error updating FAQ', 'error');
    }
}

// Delete FAQ
async function deleteFAQ(id) {
    if (!confirm('Are you sure you want to delete this FAQ?')) {
        return;
    }

    try {
        const response = await fetch(`/admin/api/faqs/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('FAQ deleted successfully!', 'success');
            // Refresh the page to show updated FAQs
            window.location.reload();
        } else {
            throw new Error('Failed to delete FAQ');
        }
    } catch (error) {
        console.error('Error deleting FAQ:', error);
        showNotification('Error deleting FAQ', 'error');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
} 