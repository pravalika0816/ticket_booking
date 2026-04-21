
<?php
include 'db.php';

$id = $_GET['id'];
$conn->query("DELETE FROM events WHERE id=$id");
$conn->close();
?>
