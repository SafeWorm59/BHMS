<?php
try {
    // Use the correct database path
    $dbPath = __DIR__ . '/backend/database/database.sqlite';
    $pdo = new PDO('sqlite:' . $dbPath);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $stmt = $pdo->query('SELECT name FROM sqlite_master WHERE type="table"');
    echo "Tables in database:\n";
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        echo $row['name'] . "\n";
    }
    echo "\n";
    
    // Check if rooms table exists
    $stmt = $pdo->query("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='rooms'");
    if ($stmt->fetchColumn() > 0) {
        // Rooms table doesn't have tenant_id column - the relationship is via tenants.room_id
        $stmt = $pdo->query('SELECT id, number, floor, type, monthly_rent, status FROM rooms');
        echo "Rooms:\n";
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            print_r($row);
            echo "\n";
        }
        echo "\n";
    } else {
        echo "Rooms table does not exist\n\n";
    }
    
    // Check if tenants table exists
    $stmt = $pdo->query("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='tenants'");
    if ($stmt->fetchColumn() > 0) {
        $stmt = $pdo->query('SELECT id, profile_id, room_id, move_in_date FROM tenants');
        echo "Tenants:\n";
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            print_r($row);
            echo "\n";
        }
        echo "\n";
    } else {
        echo "Tenants table does not exist\n\n";
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>