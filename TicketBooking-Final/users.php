<?php
session_start();
require 'db.php';

// require login
if(!isset($_SESSION["loggedin"]) || $_SESSION["loggedin"] !== true){
    header("location: login.php");
    exit;
}

$result = $conn->query("SELECT id, username, created_at FROM users ORDER BY id DESC");
$users = [];
while($row = $result->fetch_assoc()){
    $users[] = $row;
}
$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Registered Users - Event Synchronization Engine</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Registered Users</h1>
            <p>Welcome, <?php echo htmlspecialchars($_SESSION["username"]); ?>! <a href="logout.php" class="logout-btn">Logout</a></p>
        </div>

        <table>/
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Created At</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($users as $user): ?>
                <tr>
                    <td><?php echo $user['id']; ?></td>
                    <td><?php echo htmlspecialchars($user['username']); ?></td>
                    <td><?php echo $user['created_at']; ?></td>
                </tr>
                <?php endforeach; ?>
            </tbody>
        </table>

        <p><a href="index.php">Back to events</a></p>
    </div>
</body>
</html>