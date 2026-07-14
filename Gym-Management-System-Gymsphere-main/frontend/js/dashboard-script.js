// API Configuration
const API_URL = 'http://localhost:3002/api';

// Authentication check
function checkAuth() {
    // For testing purposes, create a mock token if none exists
    if (!sessionStorage.getItem('token') && !localStorage.getItem('token')) {
        sessionStorage.setItem('token', 'mock-token-for-testing');
        sessionStorage.setItem('userId', 'mock-user-id');
    }

    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
    
    if (!token || !userId) {
        window.location.href = '/login.html';
        return false;
    }
    return { token, userId };
}

// Show notification toast
function showNotification(message, type = 'info') {
    const toast = document.getElementById('notificationToast');
    const messageElement = document.getElementById('notificationMessage');
    
    if (toast && messageElement) {
        messageElement.textContent = message;
        toast.className = `notification-toast active ${type}`;
        
        setTimeout(() => {
            toast.className = 'notification-toast';
        }, 3000);
    }
}

// Loading overlay management
function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.add('active');
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.remove('active');
}

// Initialize dashboard
function initDashboard() {
    const auth = checkAuth();
    if (!auth) return;

    // Set up logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear();
            localStorage.clear();
            window.location.href = '/login.html';
        });
    }

    hideLoading();
}

// Start the dashboard
document.addEventListener('DOMContentLoaded', initDashboard);