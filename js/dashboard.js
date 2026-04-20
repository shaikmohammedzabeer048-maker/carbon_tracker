// Dashboard Management
class DashboardManager {
    constructor() {
        this.storage = storage;
        this.charts = {};
        this.init();
    }
    
    init() {
        this.checkAuth();
        this.loadData();
        this.initCharts();
    }
    
    checkAuth() {
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) {
            window.location.href = 'login.html';
        }
    }
    
    loadData() {
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) return;
        
        // Update welcome message
        const welcomeElement = document.getElementById('welcomeMessage');
        if (welcomeElement) {
            welcomeElement.textContent = `Welcome back, ${currentUser.username}!`;
        }
        
        // Load stats
        this.loadStats(currentUser);
        
        // Load recent activities
        this.loadRecentActivities(currentUser);
        
        // Load leaderboard preview
        this.loadLeaderboardPreview();
    }
    
    loadStats(user) {
        const totalEmissions = this.storage.calculateTotalEmissions(user.id, 30);
        const weeklyEmissions = this.storage.calculateTotalEmissions(user.id, 7);
        const previousWeek = this.storage.calculateTotalEmissions(user.id, 14) - weeklyEmissions;
        
        const changePercent = previousWeek > 0 
            ? ((weeklyEmissions - previousWeek) / previousWeek * 100).toFixed(1)
            : 0;
        
        const totalElement = document.getElementById('totalEmissions');
        const weeklyElement = document.getElementById('weeklyEmissions');
        const pointsElement = document.getElementById('totalPoints');
        const changeElement = document.getElementById('weeklyChange');
        
        if (totalElement) totalElement.textContent = totalEmissions.toFixed(1);
        if (weeklyElement) weeklyElement.textContent = weeklyEmissions.toFixed(1);
        if (pointsElement) pointsElement.textContent = user.points || 0;
        
        if (changeElement) {
            changeElement.textContent = `${changePercent > 0 ? '+' : ''}${changePercent}%`;
            changeElement.className = `stat-change ${changePercent <= 0 ? 'positive' : 'negative'}`;
        }
    }
    
    loadRecentActivities(user) {
        const emissions = this.storage.getUserEmissions(user.id)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);
        
        const activitiesList = document.getElementById('activitiesList');
        if (!activitiesList) return;
        
        activitiesList.innerHTML = emissions.map(emission => `
            <div class="activity-item" style="animation-delay: ${Math.random() * 0.3}s">
                <div class="activity-icon">
                    <i class="fas ${this.getIconForActivity(emission.activityType)}"></i>
                </div>
                <div class="activity-details">
                    <p class="activity-name">${this.getActivityName(emission.activityType)}</p>
                    <p class="activity-meta">${emission.amount} ${emission.unit} • ${new Date(emission.date).toLocaleDateString()}</p>
                </div>
                <div class="activity-value">${emission.carbonFootprint.toFixed(1)} kg</div>
            </div>
        `).join('');
        
        if (emissions.length === 0) {
            activitiesList.innerHTML = '<div class="activity-item">No activities yet. Start tracking!</div>';
        }
    }
    
    loadLeaderboardPreview() {
        const leaderboard = this.storage.getLeaderboard().slice(0, 5);
        const leaderboardList = document.getElementById('leaderboardList');
        
        if (!leaderboardList) return;
        
        leaderboardList.innerHTML = leaderboard.map((user, index) => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas fa-trophy" style="color: ${index === 0 ? '#f39c12' : index === 1 ? '#bdc3c7' : index === 2 ? '#cd7f32' : '#95a5a6'}"></i>
                </div>
                <div class="activity-details">
                    <p class="activity-name">${user.username}</p>
                </div>
                <div class="activity-value">${user.points} pts</div>
            </div>
        `).join('');
    }
    
    initCharts() {
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) return;
        
        // Weekly Chart
        const weeklyCtx = document.getElementById('weeklyChart')?.getContext('2d');
        if (weeklyCtx) {
            const weeklyData = this.storage.getWeeklyData(currentUser.id);
            
            this.charts.weekly = new Chart(weeklyCtx, {
                type: 'bar',
                data: {
                    labels: weeklyData.map(d => d.day),
                    datasets: [{
                        label: 'CO₂ Emissions (kg)',
                        data: weeklyData.map(d => d.total),
                        backgroundColor: 'rgba(46, 204, 113, 0.5)',
                        borderColor: '#2ecc71',
                        borderWidth: 2,
                        borderRadius: 10,
                        animation: {
                            duration: 2000,
                            easing: 'easeInOutQuart'
                        }
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: { callbacks: { label: (ctx) => `${ctx.raw} kg CO₂e` } }
                    },
                    scales: { y: { beginAtZero: true, title: { display: true, text: 'kg CO₂e' } } }
                }
            });
        }
        
        // Category Chart
        const categoryCtx = document.getElementById('categoryChart')?.getContext('2d');
        if (categoryCtx) {
            const categoryData = this.storage.getCategoryBreakdown(currentUser.id);
            
            this.charts.category = new Chart(categoryCtx, {
                type: 'doughnut',
                data: {
                    labels: categoryData.map(c => c.name),
                    datasets: [{
                        data: categoryData.map(c => c.value),
                        backgroundColor: ['#2ecc71', '#3498db', '#e74c3c', '#f39c12', '#1abc9c'],
                        borderWidth: 0,
                        animation: { animateScale: true, animateRotate: true, duration: 2000 }
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { position: 'bottom' } }
                }
            });
        }
    }
    
    refreshData() {
        const currentUser = this.storage.getCurrentUser();
        if (currentUser) {
            this.loadStats(currentUser);
            this.loadRecentActivities(currentUser);
            
            // Update charts
            if (this.charts.weekly) {
                const weeklyData = this.storage.getWeeklyData(currentUser.id);
                this.charts.weekly.data.datasets[0].data = weeklyData.map(d => d.total);
                this.charts.weekly.update();
            }
            
            if (this.charts.category) {
                const categoryData = this.storage.getCategoryBreakdown(currentUser.id);
                this.charts.category.data.datasets[0].data = categoryData.map(c => c.value);
                this.charts.category.update();
            }
        }
    }
    
    getIconForActivity(activityType) {
        const icons = {
            car: 'fa-car', bus: 'fa-bus', train: 'fa-train', flight: 'fa-plane',
            electricity: 'fa-bolt', naturalGas: 'fa-fire', waste: 'fa-trash',
            meat: 'fa-utensils', vegetarian: 'fa-leaf'
        };
        return icons[activityType] || 'fa-chart-line';
    }
    
    getActivityName(activityType) {
        const names = {
            car: 'Car Journey', bus: 'Bus Journey', train: 'Train Journey', flight: 'Flight',
            electricity: 'Electricity Usage', naturalGas: 'Natural Gas', waste: 'Waste Disposal',
            meat: 'Meat-based Meal', vegetarian: 'Vegetarian Meal'
        };
        return names[activityType] || activityType;
    }
}

// Initialize dashboard manager
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardManager = new DashboardManager();
});