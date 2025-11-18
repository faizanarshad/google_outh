// Form switching
document.getElementById('switch-to-register').addEventListener('click', (e) => {
    e.preventDefault();
    switchToRegister();
});

document.getElementById('switch-to-login').addEventListener('click', (e) => {
    e.preventDefault();
    switchToLogin();
});

function switchToRegister() {
    document.getElementById('login-form').classList.remove('active');
    document.getElementById('register-form').classList.add('active');
    document.getElementById('form-title').textContent = 'Create Account';
    document.getElementById('form-subtitle').textContent = 'Sign up to get started';
    hideMessage();
}

function switchToLogin() {
    document.getElementById('register-form').classList.remove('active');
    document.getElementById('login-form').classList.add('active');
    document.getElementById('form-title').textContent = 'Welcome';
    document.getElementById('form-subtitle').textContent = 'Sign in to your account or create a new one';
    hideMessage();
}

// Message display
function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    messageEl.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideMessage();
    }, 5000);
}

function hideMessage() {
    const messageEl = document.getElementById('message');
    messageEl.style.display = 'none';
    messageEl.textContent = '';
}

// Login form submission
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Login successful! Redirecting...', 'success');
            // Check user status after a short delay
            setTimeout(() => {
                checkUserStatus();
            }, 1000);
        } else {
            showMessage(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        showMessage('An error occurred. Please try again.', 'error');
        console.error('Login error:', error);
    }
});

// Register form submission
document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password }),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Registration successful! Please sign in.', 'success');
            // Switch to login form after 2 seconds
            setTimeout(() => {
                switchToLogin();
                document.getElementById('login-username').value = username;
            }, 2000);
        } else {
            showMessage(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage('An error occurred. Please try again.', 'error');
        console.error('Registration error:', error);
    }
});

// Check authentication status on page load
async function checkUserStatus() {
    try {
        const response = await fetch('/api/user');
        if (response.ok) {
            const data = await response.json();
            if (data.user) {
                showMessage(`Welcome, ${data.user.username || data.user.email}!`, 'success');
            }
        }
    } catch (error) {
        // User not authenticated, which is fine
    }
}

// Check URL parameters for OAuth callback messages
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const error = urlParams.get('error');
    
    if (success === 'logged_in') {
        showMessage('Successfully logged in with Google!', 'success');
        // Clean URL
        window.history.replaceState({}, document.title, '/');
        checkUserStatus();
    } else if (error === 'google_auth_failed') {
        showMessage('Google authentication failed. Please try again.', 'error');
        // Clean URL
        window.history.replaceState({}, document.title, '/');
    }
    
    checkUserStatus();
});

