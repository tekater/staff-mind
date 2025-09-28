<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/Database.php';

$result_id = isset($_GET['result_id']) ? intval($_GET['result_id']) : null;

if (!$result_id) {
    http_response_code(400);
    echo json_encode(["message" => "Не указан ID результата."]);
    exit;
}

try {
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    $query = "SELECT qr.*, u.name as user_name 
              FROM quiz_results qr 
              LEFT JOIN users u ON qr.user_id = u.id 
              WHERE qr.id = :result_id";
    $result = $db->query($query, ['result_id' => $result_id]);
    $quizResult = $result->find();
    
    if (!$quizResult) {
        http_response_code(404);
        echo json_encode(["message" => "Результат не найден."]);
        exit;
    }
    
    // Получаем детали результата
    $query = "SELECT question, user_answer, correct_answer, is_correct 
              FROM quiz_result_details 
              WHERE quiz_result_id = :result_id 
              ORDER BY id";
    $detailsResult = $db->query($query, ['result_id' => $result_id]);
    $details = $detailsResult->findAll();
    
    $quizResult['details'] = $details;
    
    echo json_encode($quizResult);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["message" => "Ошибка при получении деталей результата: " . $e->getMessage()]);
}
?>