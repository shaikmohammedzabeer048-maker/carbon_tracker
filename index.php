<?php
require_once 'config/database.php';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Carbon Tracker - Home</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: Arial, sans-serif;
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
        .hero {
            background: linear-gradient(135deg, #e8f5e9, #ffffff);
            padding: 80px 20px;
            text-align: center;
        }
        .hero h1 {
            font-size: 48px;
            color: #2ecc71;
            margin-bottom: 20px;
        }
        .hero p {
            font-size: 18px;
            max-width: 600px;
            margin: 0 auto 30px;
        }
        .btn {
            display: inline-block;
            padding: 12px 30px;
            background: #2ecc71;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 0 10px;
        }
        .features {
            max-width: 1200px;
            margin: 50px auto;
            padding: 0 20px;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 30px;
        }
        .feature {
            text-align: center;
            padding: 30px;
        }
        .feature i {
            font-size: 48px;
            color: #2ecc71;
            margin-bottom: 20px;
        }
        .footer {
            background: #333;
            color: white;
            text-align: center;
            padding: 20px;
            margin-top: 50px;
        }
    </style>
</head>
<body>
    <nav class="navbar">
        <div class="nav-container">
            <div class="logo">🌿 CarbonTracker</div>
            <div class="nav-links">
                <a href="index.php">Home</a>
                <?php if (isset($_SESSION['user_id'])): ?>
                    <a href="dashboard.php">Dashboard</a>
                    <a href="track.php">Track</a>
                    <a href="logout.php">Logout</a>
                <?php else: ?>
                    <a href="login.php">Login</a>
                    <a href="signup.php">Sign Up</a>
                <?php endif; ?>
            </div>
        </div>
    </nav>

    <div class="hero">
        <h1>Track Your Carbon Footprint</h1>
        <p>Join the movement to reduce carbon emissions and fight climate change. Monitor, reduce, and offset your carbon footprint with our easy-to-use platform.</p>
        <a href="signup.php" class="btn">Get Started</a>
        <a href="login.php" class="btn" style="background: #27ae60;">Login</a>
    </div>

    <div class="features">
        <div class="feature">
            <div style="font-size: 48px;">📊</div>
            <h3>Real-time Tracking</h3>
            <p>Monitor your carbon emissions in real-time</p>
        </div>
        <div class="feature">
            <div style="font-size: 48px;">💡</div>
            <h3>Smart Tips</h3>
            <p>Get personalized recommendations</p>
        </div>
        <div class="feature">
            <div style="font-size: 48px;">🏆</div>
            <h3>Earn Rewards</h3>
            <p>Earn points for sustainable choices</p>
        </div>
    </div>

    <div class="footer">
        <p>&copy; 2024 CarbonTracker. All rights reserved.</p>
    </div>
</body>
</html>