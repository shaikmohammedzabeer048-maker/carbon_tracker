// Local Storage Management
class StorageManager {
    constructor() {
        this.storageKey = 'carbon_tracker_data';
    }

    // Initialize default data
    initData() {
        const defaultData = {
            users: [],
            emissions: [],
            currentUser: null,
            settings: {
                theme: 'light',
                notifications: true,
                dailyGoal: 20
            }
        };
        
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify(defaultData));
        }
        return this.getData();
    }

    // Get all data
    getData() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : this.initData();
    }

    // Save all data
    saveData(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    // Get current user
    getCurrentUser() {
        const data = this.getData();
        return data.currentUser;
    }

    // Set current user
    setCurrentUser(user) {
        const data = this.getData();
        data.currentUser = user;
        this.saveData(data);
    }

    // Add user
    addUser(user) {
        const data = this.getData();
        user.id = Date.now();
        user.createdAt = new Date().toISOString();
        data.users.push(user);
        this.saveData(data);
        return user;
    }

    // Find user by email
    findUserByEmail(email) {
        const data = this.getData();
        return data.users.find(user => user.email === email);
    }

    // Add emission record
    addEmission(emission) {
        const data = this.getData();
        emission.id = Date.now();
        emission.date = emission.date || new Date().toISOString();
        data.emissions.push(emission);
        this.saveData(data);
        return emission;
    }

    // Get user emissions
    getUserEmissions(userId) {
        const data = this.getData();
        return data.emissions.filter(e => e.userId === userId);
    }

    // Get emissions by date range
    getEmissionsByDateRange(userId, startDate, endDate) {
        const emissions = this.getUserEmissions(userId);
        return emissions.filter(e => {
            const date = new Date(e.date);
            return date >= startDate && date <= endDate;
        });
    }

    // Calculate total emissions
    calculateTotalEmissions(userId, days = 30) {
        const emissions = this.getUserEmissions(userId);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        const filtered = emissions.filter(e => new Date(e.date) >= cutoffDate);
        return filtered.reduce((total, e) => total + e.carbonFootprint, 0);
    }

    // Get weekly data
    getWeeklyData(userId) {
        const weeklyData = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dayEmissions = this.getUserEmissions(userId).filter(e => {
                const eDate = new Date(e.date);
                return eDate.toDateString() === date.toDateString();
            });
            weeklyData.push({
                day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                total: dayEmissions.reduce((sum, e) => sum + e.carbonFootprint, 0)
            });
        }
        return weeklyData;
    }

    // Get category breakdown
    getCategoryBreakdown(userId) {
        const emissions = this.getUserEmissions(userId);
        const categories = {};
        
        emissions.forEach(e => {
            if (!categories[e.category]) {
                categories[e.category] = 0;
            }
            categories[e.category] += e.carbonFootprint;
        });
        
        return Object.entries(categories).map(([name, value]) => ({ name, value }));
    }

    // Update user points
    updateUserPoints(userId, points) {
        const data = this.getData();
        const user = data.users.find(u => u.id === userId);
        if (user) {
            user.points = (user.points || 0) + points;
            this.saveData(data);
        }
    }

    // Get leaderboard
    getLeaderboard() {
        const data = this.getData();
        const usersWithPoints = data.users.map(user => ({
            username: user.username,
            points: user.points || 0,
            avatar: user.avatar || null
        }));
        return usersWithPoints.sort((a, b) => b.points - a.points);
    }

    // Clear all data
    clearAllData() {
        localStorage.removeItem(this.storageKey);
        this.initData();
    }
}

// Create global instance
const storage = new StorageManager();
storage.initData();