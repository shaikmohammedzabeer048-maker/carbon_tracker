// Carbon Tracker Management
class TrackerManager {
    constructor() {
        this.storage = storage;
        this.emissionFactors = {
            car: { factor: 0.21, unit: 'km', icon: 'fa-car' },
            bus: { factor: 0.08, unit: 'km', icon: 'fa-bus' },
            train: { factor: 0.04, unit: 'km', icon: 'fa-train' },
            flight: { factor: 0.15, unit: 'km', icon: 'fa-plane' },
            electricity: { factor: 0.233, unit: 'kWh', icon: 'fa-bolt' },
            naturalGas: { factor: 0.18, unit: 'kWh', icon: 'fa-fire' },
            waste: { factor: 0.5, unit: 'kg', icon: 'fa-trash' },
            meat: { factor: 6, unit: 'meal', icon: 'fa-utensils' },
            vegetarian: { factor: 2, unit: 'meal', icon: 'fa-leaf' }
        };
        
        this.initEventListeners();
        this.updateTodayTotal();
    }
    
    initEventListeners() {
        const activityType = document.getElementById('activityType');
        if (activityType) {
            activityType.addEventListener('change', () => this.updatePreview());
        }
        
        const amount = document.getElementById('amount');
        if (amount) {
            amount.addEventListener('input', () => this.updatePreview());
        }
        
        const emissionForm = document.getElementById('emissionForm');
        if (emissionForm) {
            emissionForm.addEventListener('submit', (e) => this.saveEmission(e));
        }
    }
    
    updatePreview() {
        const activityType = document.getElementById('activityType');
        const amount = document.getElementById('amount');
        const previewElement = document.getElementById('previewEmissions');
        const unitLabel = document.getElementById('unitLabel');
        
        if (!activityType || !amount || !previewElement) return;
        
        const selectedType = activityType.value;
        const amountValue = parseFloat(amount.value) || 0;
        
        if (selectedType && this.emissionFactors[selectedType]) {
            const factor = this.emissionFactors[selectedType];
            const emissions = amountValue * factor.factor;
            unitLabel.textContent = `Enter ${factor.unit}`;
            previewElement.innerHTML = `${emissions.toFixed(2)} <span>kg CO₂e</span>`;
            
            if (emissions > 0) {
                previewElement.style.animation = 'none';
                setTimeout(() => {
                    previewElement.style.animation = 'pulse 0.5s ease';
                }, 10);
            }
        }
    }
    
    saveEmission(e) {
        e.preventDefault();
        
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) {
            this.showNotification('Please login to save emissions', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
            return;
        }
        
        const activityType = document.getElementById('activityType').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const date = document.getElementById('date')?.value || new Date().toISOString().split('T')[0];
        const notes = document.getElementById('notes')?.value || '';
        
        if (!activityType || !amount) {
            this.showNotification('Please fill all required fields', 'error');
            return;
        }
        
        const factor = this.emissionFactors[activityType];
        const carbonFootprint = amount * factor.factor;
        
        const emission = {
            userId: currentUser.id,
            activityType: activityType,
            amount: amount,
            unit: factor.unit,
            carbonFootprint: carbonFootprint,
            notes: notes,
            date: date,
            category: this.getCategory(activityType)
        };
        
        this.storage.addEmission(emission);
        
        // Update user points
        const pointsEarned = Math.floor(carbonFootprint * 10);
        this.storage.updateUserPoints(currentUser.id, pointsEarned);
        
        this.showNotification(`Saved! You earned ${pointsEarned} points! 🎉`, 'success');
        
        // Reset form
        e.target.reset();
        this.updatePreview();
        this.updateTodayTotal();
        
        // Update dashboard if on dashboard page
        if (typeof window.dashboardManager !== 'undefined') {
            window.dashboardManager.refreshData();
        }
    }
    
    getCategory(activityType) {
        const categories = {
            car: 'Transport',
            bus: 'Transport',
            train: 'Transport',
            flight: 'Transport',
            electricity: 'Energy',
            naturalGas: 'Energy',
            waste: 'Waste',
            meat: 'Food',
            vegetarian: 'Food'
        };
        return categories[activityType] || 'Other';
    }
    
    updateTodayTotal() {
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) return;
        
        const today = new Date().toISOString().split('T')[0];
        const todayEmissions = this.storage.getUserEmissions(currentUser.id)
            .filter(e => e.date === today);
        
        const total = todayEmissions.reduce((sum, e) => sum + e.carbonFootprint, 0);
        
        const todayTotalElement = document.getElementById('todayTotal');
        if (todayTotalElement) {
            todayTotalElement.textContent = total.toFixed(1);
        }
        
        const progressBar = document.getElementById('dailyProgress');
        if (progressBar) {
            const dailyGoal = 20;
            const percentage = Math.min((total / dailyGoal) * 100, 100);
            progressBar.style.width = `${percentage}%`;
        }
    }
    
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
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

// Initialize tracker manager
document.addEventListener('DOMContentLoaded', () => {
    window.trackerManager = new TrackerManager();
});