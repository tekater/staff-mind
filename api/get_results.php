<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../config/Database.php';

$user_id = $_GET['user_id'] ?? null;
$requested_user_id = $_GET['requested_user_id'] ?? null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(["error" => "User ID required"]);
    exit;
}

try {
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    $userQuery = "SELECT role FROM users WHERE id = :user_id";
    $userResult = $db->query($userQuery, ['user_id' => $user_id]);
    $user = $userResult->find();
    
    $isAdmin = $user && ($user['role'] === 'admin' || $user['role'] === 'manager');
    
    if (!$isAdmin && $requested_user_id && $requested_user_id != $user_id) {
        http_response_code(403);
        echo json_encode(["error" => "Access denied"]);
        exit;
    }
    
    $target_user_id = $isAdmin ? ($requested_user_id ?: $user_id) : $user_id;
    
    $query = "SELECT qr.*, u.name as user_name, u.email, u.role as user_role 
              FROM quiz_results qr 
              JOIN users u ON qr.user_id = u.id 
              WHERE qr.user_id = :target_user_id
              ORDER BY qr.completed_at DESC";
    
    $results = $db->query($query, ['target_user_id' => $target_user_id])->findAll();
    
    echo json_encode($results);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>