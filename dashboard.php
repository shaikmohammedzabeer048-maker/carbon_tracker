<?php
require_once 'config/database.php';
requireLogin();

$currentUser = getCurrentUser();
$conn = getConnection();
$user_id = $currentUser['id'];

// Get stats
$totalResult = $conn->query("SELECT SUM(carbon_footprint) as total FROM emissions WHERE user_id = $user_id AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)");
$totalEmissions = $totalResult->fetch_assoc()['total'] ?? 0;

$activityResult = $conn->query("SELECT COUNT(*) as count FROM emissions WHERE user_id = $user_id");
$totalActivities = $activityResult->fetch_assoc()['count'] ?? 0;

// Get recent activities
$recentResult = $conn->query("SELECT * FROM emissions WHERE user_id = $user_id ORDER BY date DESC LIMIT 5");

// Get tips
$tipsResult = $conn->query("SELECT * FROM tips ORDER BY RAND() LIMIT 3");
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Carbon Tracker</title>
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
        .nav-links a:hover {
            color: #2ecc71;
        }
        .container {
            max-width: 1200px;
            margin: 30px auto;
            padding: 0 20px;
        }
        .welcome-card {
            background: linear-gradient(135deg, #2ecc71, #27ae60);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .stat-value {
            font-size: 32px;
            font-weight: bold;
            color: #2ecc71;
        }
        .section {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .activity-item {
            padding: 10px;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
        }
        .footer {
            background: #333;
            color: white;
            text-align: center;
            padding: 20px;
            margin-top: 30px;
        }
        .btn {
            display: inline-block;
            padding: 10px 20px;
            background: #2ecc71;
            color: white;
            text-decoration: none;
            border-radius: 5px;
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
        <div class="welcome-card">
            <h2>Welcome back, <?php echo htmlspecialchars($currentUser['username']); ?>!</h2>
            <p>Keep up the great work for our planet!</p>
        </div>

        <div class="stats">
            <div class="stat-card">
                <h3>Total Emissions</h3>
                <div class="stat-value"><?php echo round($totalEmissions, 1); ?> kg</div>
                <p>Last 30 days</p>
            </div>
            <div class="stat-card">
                <h3>Eco Points</h3>
                <div class="stat-value"><?php echo $currentUser['points']; ?></div>
                <p>Points earned</p>
            </div>
            <div class="stat-card">
                <h3>Activities</h3>
                <div class="stat-value"><?php echo $totalActivities; ?></div>
                <p>Total logged</p>
            </div>
        </div>

        <div class="section">
            <h3>Recent Activities</h3>
            <?php while($activity = $recentResult->fetch_assoc()): ?>
                <div class="activity-item">
                    <span><?php echo ucfirst(str_replace('_', ' ', $activity['activity_type'])); ?></span>
                    <span><?php echo $activity['amount']; ?> <?php echo $activity['unit']; ?></span>
                    <span><?php echo round($activity['carbon_footprint'], 1); ?> kg CO₂e</span>
                    <span><?php echo date('M d', strtotime($activity['date'])); ?></span>
                </div>
            <?php endwhile; ?>
            <?php if($totalActivities == 0): ?>
                <p>No activities yet. <a href="track.php">Start tracking now!</a></p>
            <?php endif; ?>
        </div>

        <div class="section">
            <h3>💡 Eco Tips</h3>
            <?php while($tip = $tipsResult->fetch_assoc()): ?>
                <div class="activity-item">
                    <span><strong><?php echo $tip['title']; ?></strong></span>
                    <span><?php echo $tip['description']; ?></span>
                    <span>Save <?php echo $tip['carbon_saving']; ?> kg</span>
                </div>
            <?php endwhile; ?>
        </div>
    </div>

    <div class="footer">
        <p>&copy; 2024 CarbonTracker. All rights reserved.</p>
    </div>
</body>
</html>