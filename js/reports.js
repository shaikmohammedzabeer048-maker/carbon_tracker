// Reports Management
class ReportsManager {
    constructor() {
        this.storage = storage;
        this.init();
    }
    
    init() {
        this.checkAuth();
        this.initEventListeners();
        this.generateReport();
    }
    
    checkAuth() {
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) {
            window.location.href = 'login.html';
        }
    }
    
    initEventListeners() {
        const reportType = document.getElementById('reportType');
        const year = document.getElementById('year');
        const generateBtn = document.getElementById('generateReport');
        
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateReport());
        }
        
        if (reportType) {
            reportType.addEventListener('change', () => this.generateReport());
        }
        
        if (year) {
            year.addEventListener('change', () => this.generateReport());
        }
    }
    
    generateReport() {
        const currentUser = this.storage.getCurrentUser();
        if (!currentUser) return;
        
        const reportType = document.getElementById('reportType')?.value || 'monthly';
        const year = parseInt(document.getElementById('year')?.value || new Date().getFullYear());
        
        let emissions = this.storage.getUserEmissions(currentUser.id);
        
        // Filter by year
        emissions = emissions.filter(e => new Date(e.date).getFullYear() === year);
        
        let reportData;
        switch(reportType) {
            case 'monthly':
                reportData = this.generateMonthlyReport(emissions, year);
                break;
            case 'quarterly':
                reportData = this.generateQuarterlyReport(emissions, year);
                break;
            case 'yearly':
                reportData = this.generateYearlyReport(emissions, year);
                break;
            case 'category':
                reportData = this.generateCategoryReport(emissions);
                break;
            default:
                reportData = this.generateMonthlyReport(emissions, year);
        }
        
        this.displayReport(reportData);
    }
    
    generateMonthlyReport(emissions, year) {
        const monthlyData = {};
        
        for (let i = 1; i <= 12; i++) {
            monthlyData[i] = {
                total: 0,
                count: 0,
                categories: {}
            };
        }
        
        emissions.forEach(e => {
            const month = new Date(e.date).getMonth() + 1;
            monthlyData[month].total += e.carbonFootprint;
            monthlyData[month].count++;
            
            const category = this.getCategory(e.activityType);
            if (!monthlyData[month].categories[category]) {
                monthlyData[month].categories[category] = 0;
            }
            monthlyData[month].categories[category] += e.carbonFootprint;
        });
        
        return {
            type: 'monthly',
            year: year,
            data: monthlyData,
            total: emissions.reduce((sum, e) => sum + e.carbonFootprint, 0),
            average: emissions.length > 0 ? emissions.reduce((sum, e) => sum + e.carbonFootprint, 0) / emissions.length : 0
        };
    }
    
    generateQuarterlyReport(emissions, year) {
        const quarterlyData = {};
        
        for (let i = 1; i <= 4; i++) {
            quarterlyData[i] = { total: 0, count: 0 };
        }
        
        emissions.forEach(e => {
            const month = new Date(e.date).getMonth() + 1;
            const quarter = Math.ceil(month / 3);
            quarterlyData[quarter].total += e.carbonFootprint;
            quarterlyData[quarter].count++;
        });
        
        return {
            type: 'quarterly',
            year: year,
            data: quarterlyData,
            total: emissions.reduce((sum, e) => sum + e.carbonFootprint, 0)
        };
    }
    
    generateYearlyReport(emissions, year) {
        const total = emissions.reduce((sum, e) => sum + e.carbonFootprint, 0);
        const categories = {};
        
        emissions.forEach(e => {
            const category = this.getCategory(e.activityType);
            categories[category] = (categories[category] || 0) + e.carbonFootprint;
        });
        
        return {
            type: 'yearly',
            year: year,
            total: total,
            categories: categories,
            count: emissions.length
        };
    }
    
    generateCategoryReport(emissions) {
        const categories = {};
        
        emissions.forEach(e => {
            const category = this.getCategory(e.activityType);
            categories[category] = (categories[category] || 0) + e.carbonFootprint;
        });
        
        return {
            type: 'category',
            categories: categories,
            total: emissions.reduce((sum, e) => sum + e.carbonFootprint, 0)
        };
    }
    
    displayReport(reportData) {
        const container = document.getElementById('reportContainer');
        if (!container) return;
        
        let html = '';
        
        switch(reportData.type) {
            case 'monthly':
                html = this.renderMonthlyReport(reportData);
                break;
            case 'quarterly':
                html = this.renderQuarterlyReport(reportData);
                break;
            case 'yearly':
                html = this.renderYearlyReport(reportData);
                break;
            case 'category':
                html = this.renderCategoryReport(reportData);
                break;
        }
        
        container.innerHTML = html;
        container.style.animation = 'fadeIn 0.6s ease';
    }
    
    renderMonthlyReport(data) {
        let tableRows = '';
        let chartData = [];
        
        for (let i = 1; i <= 12; i++) {
            const monthData = data.data[i];
            const monthName = new Date(2000, i - 1, 1).toLocaleString('default', { month: 'long' });
            tableRows += `
                <tr>
                    <td>${monthName}</td>
                    <td>${monthData.total.toFixed(1)} kg</td>
                    <td>${monthData.count}</td>
                    <td>${monthData.count > 0 ? (monthData.total / monthData.count).toFixed(1) : 0} kg</td>
                </tr>
            `;
            chartData.push(monthData.total);
        }
        
        return `
            <div class="report-card">
                <h3>Monthly Report - ${data.year}</h3>
                <div class="report-stats">
                    <div class="report-stat">
                        <label>Total Annual Emissions:</label>
                        <span class="value">${data.total.toFixed(1)} kg CO₂e</span>
                    </div>
                    <div class="report-stat">
                        <label>Monthly Average:</label>
                        <span class="value">${(data.total / 12).toFixed(1)} kg</span>
                    </div>
                </div>
                
                <canvas id="monthlyChartCanvas" style="max-height: 300px; margin: 20px 0;"></canvas>
                
                <h4>Monthly Breakdown</h4>
                <table class="data-table">
                    <thead>
                        <tr><th>Month</th><th>Emissions</th><th>Activities</th><th>Average</th></tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
                
                <div class="report-actions">
                    <button class="btn-download" onclick="reportsManager.downloadReport()">
                        <i class="fas fa-download"></i> Download PDF
                    </button>
                </div>
            </div>
        `;
    }
    
    renderQuarterlyReport(data) {
        const quarters = ['Q1 (Jan-Mar)', 'Q2 (Apr-Jun)', 'Q3 (Jul-Sep)', 'Q4 (Oct-Dec)'];
        let tableRows = '';
        
        for (let i = 1; i <= 4; i++) {
            const quarterData = data.data[i];
            tableRows += `
                <tr>
                    <td>${quarters[i-1]}</td>
                    <td>${quarterData.total.toFixed(1)} kg</td>
                    <td>${quarterData.count}</td>
                </tr>
            `;
        }
        
        return `
            <div class="report-card">
                <h3>Quarterly Report - ${data.year}</h3>
                <div class="report-stats">
                    <div class="report-stat">
                        <label>Total Annual Emissions:</label>
                        <span class="value">${data.total.toFixed(1)} kg CO₂e</span>
                    </div>
                </div>
                
                <h4>Quarterly Breakdown</h4>
                <table class="data-table">
                    <thead><tr><th>Quarter</th><th>Emissions</th><th>Activities</th></tr></thead>
                    <tbody>${tableRows}</tbody>
                </table>
                
                <div class="report-actions">
                    <button class="btn-download" onclick="reportsManager.downloadReport()">
                        <i class="fas fa-download"></i> Download PDF
                    </button>
                </div>
            </div>
        `;
    }
    
    renderYearlyReport(data) {
        let categoryRows = '';
        for (const [category, value] of Object.entries(data.categories)) {
            const percentage = (value / data.total * 100).toFixed(1);
            categoryRows += `
                <tr>
                    <td>${category}</td>
                    <td>${value.toFixed(1)} kg</td>
                    <td>${percentage}%</td>
                    <td><div class="progress-bar"><div class="progress" style="width: ${percentage}%"></div></div></td>
                </tr>
            `;
        }
        
        return `
            <div class="report-card">
                <h3>Yearly Report - ${data.year}</h3>
                <div class="report-stats">
                    <div class="report-stat">
                        <label>Total Emissions:</label>
                        <span class="value">${data.total.toFixed(1)} kg CO₂e</span>
                    </div>
                    <div class="report-stat">
                        <label>Total Activities:</label>
                        <span class="value">${data.count}</span>
                    </div>
                </div>
                
                <h4>Category Breakdown</h4>
                <table class="data-table">
                    <thead><tr><th>Category</th><th>Emissions</th><th>Percentage</th><th></th></tr></thead>
                    <tbody>${categoryRows}</tbody>
                </table>
                
                <div class="report-actions">
                    <button class="btn-download" onclick="reportsManager.downloadReport()">
                        <i class="fas fa-download"></i> Download PDF
                    </button>
                </div>
            </div>
        `;
    }
    
    renderCategoryReport(data) {
        let categoryRows = '';
        for (const [category, value] of Object.entries(data.categories)) {
            const percentage = (value / data.total * 100).toFixed(1);
            categoryRows += `
                <tr>
                    <td><i class="fas ${this.getCategoryIcon(category)}"></i> ${category}</td>
                    <td>${value.toFixed(1)} kg</td>
                    <td>${percentage}%</td>
                </tr>
            `;
        }
        
        return `
            <div class="report-card">
                <h3>Category Analysis Report</h3>
                <div class="report-stats">
                    <div class="report-stat">
                        <label>Total Emissions:</label>
                        <span class="value">${data.total.toFixed(1)} kg CO₂e</span>
                    </div>
                </div>
                
                <canvas id="categoryPieChart" style="max-height: 300px; margin: 20px 0;"></canvas>
                
                <h4>Detailed Breakdown</h4>
                <table class="data-table">
                    <thead><tr><th>Category</th><th>Emissions</th><th>Percentage</th></tr></thead>
                    <tbody>${categoryRows}</tbody>
                </table>
                
                <div class="report-actions">
                    <button class="btn-download" onclick="reportsManager.downloadReport()">
                        <i class="fas fa-download"></i> Download PDF
                    </button>
                </div>
            </div>
        `;
    }
    
    getCategory(activityType) {
        const categories = {
            car: 'Transport', bus: 'Transport', train: 'Transport', flight: 'Transport',
            electricity: 'Energy', naturalGas: 'Energy', waste: 'Waste',
            meat: 'Food', vegetarian: 'Food'
        };
        return categories[activityType] || 'Other';
    }
    
    getCategoryIcon(category) {
        const icons = {
            Transport: 'fa-car',
            Energy: 'fa-bolt',
            Waste: 'fa-trash',
            Food: 'fa-utensils'
        };
        return icons[category] || 'fa-chart-line';
    }
    
    downloadReport() {
        const reportContent = document.getElementById('reportContainer');
        if (!reportContent) return;
        
        const originalContent = reportContent.innerHTML;
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <html>
                <head>
                    <title>Carbon Tracker Report</title>
                    <link rel="stylesheet" href="css/style.css">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                    <style>
                        body { padding: 40px; font-family: Arial, sans-serif; }
                        .report-actions { display: none; }
                        @media print {
                            .report-actions { display: none; }
                            button { display: none; }
                        }
                    </style>
                </head>
                <body>
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1>Carbon Tracker Report</h1>
                        <p>Generated on ${new Date().toLocaleDateString()}</p>
                    </div>
                    ${originalContent}
                </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.print();
    }
}

// Initialize reports manager
document.addEventListener('DOMContentLoaded', () => {
    window.reportsManager = new ReportsManager();
});