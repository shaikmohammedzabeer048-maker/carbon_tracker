<?php
require_once 'config/database.php';
requireLogin();

$currentUser = getCurrentUser();
$conn = getConnection();
$user_id = $currentUser['id'];

$year = $_GET['year'] ?? date('Y');
$month = $_GET['month'] ?? date('m');

// Get emissions for the year
$result = $conn->query("SELECT * FROM emissions WHERE user_id = $user_id AND YEAR(date) = $year ORDER BY date DESC");

$emissions = [];
$totalEmissions = 0;
$categoryTotals = [];

while ($row = $result->fetch_assoc()) {
    $emissions[] = $row;
    $totalEmissions += $row['carbon_footprint'];
    $cat = $row['category'];
    $categoryTotals[$cat] = ($categoryTotals[$cat] ?? 0) + $row['carbon_footprint'];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reports - Carbon Tracker</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: Arial, sans-serif;
            background: #f5f5f5;
        }
        .navbar {
            background: white;
            padding: 15px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .nav-container {
            max-width: 1200px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2ecc71;
        }
        .nav-links a {
            margin-left: 20px;
            text-decoration: none;
            color: #333;
        }
        .container {
            max-width: 1200px;
            margin: 30px auto;
            padding: 0 20px;
        }
        .filters {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            display: flex;
            gap: 20px;
            align-items: flex-end;
        }
        .filter-group {
            flex: 1;
        }
        .filter-group label {
            display: block;
            margin-bottom: 5px;
        }
        .filter-group select {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
        }
        .btn {
            padding: 10px 20px;
            background: #2ecc71;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
        }
        .report-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        .stat-box {
            background: #e8f5e9;
            padding: 15px;
            border-radius: 10px;
            text-align: center;
        }
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #2ecc71;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background: #f5f5f5;
        }
        .footer {
            background: #333;
            color: white;
            text-align: center;
            padding: 20px;
            margin-top: 30px;
        }
        @media print {
            .navbar, .filters, .footer {
                display: none;
            }
        }
    </style>
</head>
<body>
    <nav class="navbar">
        <div class="nav-container">
            <div class="logo">🌿 CarbonTracker</div>
            <div class="nav-links">
                <a href="dashboard.php">Dashboard</a>
                <a href="track.php">Track</a>
                <a href="reports.php">Reports</a>
                <a href="logout.php">Logout</a>
            </div>
        </div>
    </nav>

    <div class="container">
        <div class="filters">
            <div class="filter-group">
                <label>Year</label>
                <select id="year" onchange="changeYear()">
                    <option value="2024" <?php echo $year == 2024 ? 'selected' : ''; ?>>2024</option>
                    <option value="2023" <?php echo $year == 2023 ? 'selected' : ''; ?>>2023</option>
                    <option value="2022" <?php echo $year == 2022 ? 'selected' : ''; ?>>2022</option>
                </select>
            </div>
            <button class="btn" onclick="window.print()">📄 Print Report</button>
        </div>

        <div class="report-card">
            <h2>Carbon Report - Year <?php echo $year; ?></h2>
            
            <div class="stats">
                <div class="stat-box">
                    <h3>Total Emissions</h3>
                    <div class="stat-value"><?php echo round($totalEmissions, 1); ?> kg</div>
                    <p>CO₂e</p>
                </div>
                <div class="stat-box">
                    <h3>Total Activities</h3>
                    <div class="stat-value"><?php echo count($emissions); ?></div>
                    <p>Records</p>
                </div>
                <div class="stat-box">
                    <h3>Average per Activity</h3>
                    <div class="stat-value"><?php echo count($emissions) > 0 ? round($totalEmissions / count($emissions), 1) : 0; ?> kg</div>
                    <p>CO₂e</p>
                </div>
            </div>

            <?php if (!empty($categoryTotals)): ?>
                <h3>Category Breakdown</h3>
                <div class="stats">
                    <?php foreach($categoryTotals as $category => $total): ?>
                        <div class="stat-box">
                            <h3><?php echo $category; ?></h3>
                            <div class="stat-value"><?php echo round($total, 1); ?> kg</div>
                            <p><?php echo round(($total / $totalEmissions) * 100, 1); ?>%</p>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>

            <h3>Detailed Records</h3>
             <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Activity</th>
                        <th>Amount</th>
                        <th>Category</th>
                        <th>CO₂e</th>
                    </tr>
                </thead>
                <tbody>
                    <?php if (empty($emissions)): ?>
                        <tr><td colspan="5" style="text-align: center;">No data available</td><tr>
                    <?php else: ?>
                        <?php foreach($emissions as $e): ?>
                            <tr>
                                <td><?php echo date('M d, Y', strtotime($e['date'])); ?></td>
                                <td><?php echo ucfirst(str_replace('_', ' ', $e['activity_type'])); ?></td>
                                <td><?php echo $e['amount']; ?> <?php echo $e['unit']; ?></td>
                                <td><?php echo $e['category']; ?></td>
                                <td><?php echo round($e['carbon_footprint'], 1); ?> kg</td>
                            </tr>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
    </div>

    <div class="footer">
        <p>&copy; 2024 CarbonTracker. All rights reserved.</p>
    </div>

    <script>
        function changeYear() {
            const year = document.getElementById('year').value;
            window.location.href = `reports.php?year=${year}`;
        }
    </script>
</body>
</html>