// Authentication Management
class AuthManager {
    constructor() {
        this.storage = storage;
        this.initEventListeners();
    }

    initEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Signup form
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
    }

    showLoading(button) {
        const originalText = button.textContent;
        button.innerHTML = '<span class="loading"></span> Loading...';
        button.disabled = true;
        return originalText;
    }

    hideLoading(button, originalText) {
        button.innerHTML = originalText;
        button.disabled = false;
    }

    showError(element, message) {
        const errorDiv = element.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('error-message')) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
        element.classList.add('error');
    }

    clearError(element) {
        const errorDiv = element.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('error-message')) {
            errorDiv.style.display = 'none';
        }
        element.classList.remove('error');
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    validatePassword(password) {
        return password.length >= 6;
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        let isValid = true;
        
        if (!this.validateEmail(email.value)) {
            this.showError(email, 'Please enter a valid email address');
            isValid = false;
        } else {
            this.clearError(email);
        }
        
        if (!this.validatePassword(password.value)) {
            this.showError(password, 'Password must be at least 6 characters');
            isValid = false;
        } else {
            this.clearError(password);
        }
        
        if (!isValid) return;
        
        const originalText = this.showLoading(submitBtn);
        
        // Simulate API call
        setTimeout(() => {
            const user = this.storage.findUserByEmail(email.value);
            
            if (user && user.password === password.value) {
                this.storage.setCurrentUser(user);
                this.showNotification('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                this.showNotification('Invalid email or password', 'error');
                this.hideLoading(submitBtn, originalText);
            }
        }, 1000);
    }
    
    handleSignup(e) {
        e.preventDefault();
        const username = document.getElementById('username');
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        let isValid = true;
        
        if (!username.value || username.value.length < 3) {
            this.showError(username, 'Username must be at least 3 characters');
            isValid = false;
        } else {
            this.clearError(username);
        }
        
        if (!this.validateEmail(email.value)) {
            this.showError(email, 'Please enter a valid email address');
            isValid = false;
        } else {
            this.clearError(email);
        }
        
        if (!this.validatePassword(password.value)) {
            this.showError(password, 'Password must be at least 6 characters');
            isValid = false;
        } else {
            this.clearError(password);
        }
        
        if (password.value !== confirmPassword.value) {
            this.showError(confirmPassword, 'Passwords do not match');
            isValid = false;
        } else {
            this.clearError(confirmPassword);
        }
        
        if (!isValid) return;
        
        const originalText = this.showLoading(submitBtn);
        
        // Simulate API call
        setTimeout(() => {
            const existingUser = this.storage.findUserByEmail(email.value);
            
            if (existingUser) {
                this.showNotification('Email already registered', 'error');
                this.hideLoading(submitBtn, originalText);
            } else {
                const newUser = {
                    username: username.value,
                    email: email.value,
                    password: password.value,
                    points: 0,
                    createdAt: new Date().toISOString()
                };
                
                this.storage.addUser(newUser);
                this.showNotification('Registration successful! Please login.', 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            }
        }, 1000);
    }
    
    handleLogout() {
        this.storage.setCurrentUser(null);
        this.showNotification('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 10px;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});