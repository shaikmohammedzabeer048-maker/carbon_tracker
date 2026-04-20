<?php
// Database configuration - CHANGE THESE IF NEEDED
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'carbon_tracker_db');

// Create connection function
function getConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    // Check connection
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }
    
    return $conn;
}

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Check if user is logged in
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

// Require login
function requireLogin() {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit();
    }
}

// Get current user
function getCurrentUser() {
    if (isLoggedIn()) {
        $conn = getConnection();
        $user_id = $_SESSION['user_id'];
        $result = $conn->query("SELECT * FROM users WHERE id = $user_id");
        return $result->fetch_assoc();
    }
    return null;
}

// Get emission factors
function getEmissionFactors() {
    return [
        'car' => ['factor' => 0.21, 'unit' => 'km', 'name' => 'Car Journey'],
        'bus' => ['factor' => 0.08, 'unit' => 'km', 'name' => 'Bus Journey'],
        'train' => ['factor' => 0.04, 'unit' => 'km', 'name' => 'Train Journey'],
        'flight' => ['factor' => 0.15, 'unit' => 'km', 'name' => 'Flight'],
        'electricity' => ['factor' => 0.233, 'unit' => 'kWh', 'name' => 'Electricity'],
        'natural_gas' => ['factor' => 0.18, 'unit' => 'kWh', 'name' => 'Natural Gas'],
        'waste' => ['factor' => 0.5, 'unit' => 'kg', 'name' => 'Waste'],
        'meat' => ['factor' => 6, 'unit' => 'meal', 'name' => 'Meat Meal'],
        'vegetarian' => ['factor' => 2, 'unit' => 'meal', 'name' => 'Vegetarian Meal']
    ];
}
?>