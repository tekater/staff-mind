<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../config/Database.php';

try {
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    $query = "SELECT id, name, description FROM categories ORDER BY name";
    $categories = $db->query($query)->findAll();
    
    echo json_encode($categories);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["message" => "Ошибка при получении категорий: " . $e->getMessage()]);
}
?>