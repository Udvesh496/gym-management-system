// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
    
    if (token && userId) {
        window.location.href = '/dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const rememberMe = document.getElementById('rememberMe');

    // Check if all required elements exist
    if (!loginForm || !emailInput || !passwordInput || !emailError || !passwordError) {
        console.error('Required form elements not found');
        return;
    }

    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        let isValid = true;

        // Email/Phone Validation
        if (!email) {
            emailError.style.display = 'block';
            isValid = false;
        } else {
            emailError.style.display = 'none';
        }

        // Password Validation
        if (!password) {
            passwordError.style.display = 'block';
            isValid = false;
        } else {
            passwordError.style.display = 'none';
        }

        if (isValid) {
            try {
                const response = await fetch('/api/users/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ 
                        email: email,
                        password: password 
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    // Store authentication data
                    const storage = rememberMe && rememberMe.checked ? localStorage : sessionStorage;
                    
                    // Store token and user ID
                    storage.setItem('token', data.token);
                    storage.setItem('userId', data.user.id);
                    
                    // Store user data (excluding sensitive information)
                    const { password: _, ...userDataToStore } = data.user;
                    storage.setItem('user', JSON.stringify(userDataToStore));
                    
                    // Redirect to dashboard after successful login
                    window.location.href = '/dashboard.html';
                } else {
                    showError(data.message || 'Invalid email/phone or password');
                }
            } catch (error) {
                console.error('Login error:', error);
                showError('An error occurred during login. Please try again.');
            }
        }
    });

    // Function to show error messages
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        // Remove any existing error messages
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Insert error message after the form
        loginForm.insertAdjacentElement('afterend', errorDiv);
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Real-time password validation feedback
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        if (password) {
            const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
            passwordError.style.display = passwordRegex.test(password) ? 'none' : 'block';
            if (!passwordRegex.test(password)) {
                passwordError.textContent = 'Password must contain at least 8 characters, 1 uppercase letter, 1 number, and 1 special character';
            }
        } else {
            passwordError.style.display = 'none';
            passwordError.textContent = 'Please enter your password';
        }
    });
});