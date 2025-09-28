<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/Database.php';

$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(["is_admin" => false, "error" => "User ID is required"]);
    exit;
}

try {
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    $query = "SELECT role FROM users WHERE id = :user_id";
    $result = $db->query($query, ['user_id' => $user_id]);
    $user = $result->find();
    
    if ($user) {
        echo json_encode(["is_admin" => $user['role'] === 'admin' || $user['role'] === 'manager']);
    } else {
        echo json_encode(["is_admin" => false]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["is_admin" => false, "error" => $e->getMessage()]);
}
?>