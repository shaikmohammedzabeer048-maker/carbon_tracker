<?php
require_once 'config/database.php';
requireLogin();

$currentUser = getCurrentUser();
$message = '';
$messageType = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $activity_type = $_POST['activity_type'] ?? '';
    $amount = floatval($_POST['amount'] ?? 0);
    $date = $_POST['date'] ?? date('Y-m-d');
    $notes = $_POST['notes'] ?? '';
    
    $factors = getEmissionFactors();
    
    if ($activity_type && $amount > 0 && isset($factors[$activity_type])) {
        $factor = $factors[$activity_type];
        $carbon_footprint = $amount * $factor['factor'];
        $unit = $factor['unit'];
        
        // Determine category
        $categories = [
            'car' => 'Transport', 'bus' => 'Transport', 'train' => 'Transport', 'flight' => 'Transport',
            'electricity' => 'Energy', 'natural_gas' => 'Energy', 'waste' => 'Waste',
            'meat' => 'Food', 'vegetarian' => 'Food'
        ];
        $category = $categories[$activity_type] ?? 'Other';
        
        $conn = getConnection();
        $user_id = $currentUser['id'];
        
        $sql = "INSERT INTO emissions (user_id, activity_type, amount, unit, carbon_footprint, notes, date, category) 
                VALUES ($user_id, '$activity_type', $amount, '$unit', $carbon_footprint, '$notes', '$date', '$category')";
        
        if ($conn->query($sql)) {
            $pointsEarned = round($carbon_footprint * 10);
            $conn->query("UPDATE users SET points = points + $pointsEarned WHERE id = $user_id");
            $message = "Activity saved! You earned {$pointsEarned} points! 🎉";
            $messageType = 'success';
        } else {
            $message = "Error saving activity: " . $conn->error;
            $messageType = 'error';
        }
    } else {
        $message = "Please fill all required fields correctly.";
        $messageType = 'error';
    }
}

// Get today's total
$conn = getConnection();
$user_id = $currentUser['id'];
$todayResult = $conn->query("SELECT SUM(carbon_footprint) as total FROM emissions WHERE user_id = $user_id AND date = CURDATE()");
$todayTotal = $todayResult->fetch_assoc()['total'] ?? 0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Track Emissions - Carbon Tracker</title>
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
            max-width: 800px;
            margin: 30px auto;
            padding: 0 20px;
        }
        .form-card {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        h2 {
            margin-bottom: 20px;
            color: #2ecc71;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }
        select, input, textarea {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
        }
        button {
            width: 100%;
            padding: 12px;
            background: #2ecc71;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
        }
        button:hover {
            background: #27ae60;
        }
        .preview {
            background: #e8f5e9;
            padding: 15px;
            border-radius: 5px;
            text-align: center;
            margin: 20px 0;
        }
        .preview p {
            font-size: 24px;
            font-weight: bold;
            color: #2ecc71;
        }
        .message {
            padding: 10px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .info-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-top: 20px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        .today-total {
            font-size: 36px;
            font-weight: bold;
            color: #2ecc71;
            text-align: center;
        }
        .footer {
            background: #333;
            color: white;
            text-align: center;
            padding: 20px;
            margin-top: 30px;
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
        <div class="form-card">
            <h2>Record Your Activity</h2>
            
            <?php if ($message): ?>
                <div class="message <?php echo $messageType; ?>"><?php echo $message; ?></div>
            <?php endif; ?>
            
            <form method="POST">
                <div class="form-group">
                    <label>Activity Type</label>
                    <select name="activity_type" required onchange="updatePreview()" id="activity_type">
                        <option value="">Select activity</option>
                        <option value="car">🚗 Car - 0.21 kg CO₂/km</option>
                        <option value="bus">🚌 Bus - 0.08 kg CO₂/km</option>
                        <option value="train">🚆 Train - 0.04 kg CO₂/km</option>
                        <option value="flight">✈️ Flight - 0.15 kg CO₂/km</option>
                        <option value="electricity">⚡ Electricity - 0.233 kg CO₂/kWh</option>
                        <option value="natural_gas">🔥 Natural Gas - 0.18 kg CO₂/kWh</option>
                        <option value="waste">🗑️ Waste - 0.5 kg CO₂/kg</option>
                        <option value="meat">🍖 Meat Meal - 6 kg CO₂/meal</option>
                        <option value="vegetarian">🥗 Vegetarian Meal - 2 kg CO₂/meal</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Amount</label>
                    <input type="number" name="amount" step="0.1" required oninput="updatePreview()" id="amount">
                    <small id="unitLabel">Enter value</small>
                </div>
                
                <div class="form-group">
                    <label>Date</label>
                    <input type="date" name="date" value="<?php echo date('Y-m-d'); ?>" required>
                </div>
                
                <div class="form-group">
                    <label>Notes (Optional)</label>
                    <textarea name="notes" rows="3" placeholder="Add any notes..."></textarea>
                </div>
                
                <div class="preview">
                    <h4>Estimated Carbon Footprint:</h4>
                    <p id="preview">0.00 kg CO₂e</p>
                </div>
                
                <button type="submit">Save Activity</button>
            </form>
        </div>
        
        <div class="info-card">
            <h3>Today's Progress</h3>
            <div class="today-total"><?php echo round($todayTotal, 1); ?> kg</div>
            <p style="text-align: center;">CO₂e today</p>
            <progress value="<?php echo min($todayTotal, 20); ?>" max="20" style="width: 100%; height: 10px;"></progress>
            <p style="text-align: center;">Daily target: 20 kg CO₂e</p>
        </div>
    </div>

    <div class="footer">
        <p>&copy; 2024 CarbonTracker. All rights reserved.</p>
    </div>

    <script>
        const factors = {
            car: 0.21, bus: 0.08, train: 0.04, flight: 0.15,
            electricity: 0.233, natural_gas: 0.18, waste: 0.5, meat: 6, vegetarian: 2
        };
        const units = {
            car: 'km', bus: 'km', train: 'km', flight: 'km',
            electricity: 'kWh', natural_gas: 'kWh', waste: 'kg', meat: 'meal', vegetarian: 'meal'
        };
        
        function updatePreview() {
            const type = document.getElementById('activity_type').value;
            const amount = parseFloat(document.getElementById('amount').value) || 0;
            const preview = document.getElementById('preview');
            const unitLabel = document.getElementById('unitLabel');
            
            if (type && factors[type]) {
                const emissions = amount * factors[type];
                unitLabel.textContent = `Enter ${units[type]}`;
                preview.innerHTML = `${emissions.toFixed(2)} kg CO₂e`;
            } else {
                preview.innerHTML = `0.00 kg CO₂e`;
            }
        }
    </script>
</body>
</html>