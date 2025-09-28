<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/Database.php';

$content = file_get_contents("php://input");
$data = json_decode($content, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode([
        "message" => "Invalid JSON data: " . json_last_error_msg(),
        "error" => true
    ]);
    exit;
}

if (!$data || empty($data['title']) || empty($data['price']) || 
    empty($data['category_id']) || empty($data['portions']) || 
    empty($data['restaurant']) || empty($data['ingredients'])) {
    
    http_response_code(400);
    echo json_encode([
        "message" => "Не указаны все необходимые данные",
        "error" => true,
        "received_data" => $data,
        "debug" => [
            'title' => !empty($data['title']),
            'price' => !empty($data['price']),
            'category_id' => !empty($data['category_id']),
            'portions' => !empty($data['portions']),
            'restaurant' => !empty($data['restaurant']),
            'ingredients' => !empty($data['ingredients'])
        ]
    ]);
    exit;
}

try {
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    $query = "INSERT INTO quiz_results (user_id, total_questions, correct_answers, percentage, time_spent, quiz_type) 
              VALUES (:user_id, :total_questions, :correct_answers, :percentage, :time_spent, :quiz_type)";
    
    $result = $db->query($query, [
        'user_id' => intval($data['user_id']),
        'total_questions' => intval($data['total_questions']),
        'correct_answers' => intval($data['correct_answers']),
        'percentage' => floatval($data['percentage']),
        'time_spent' => intval($data['time_spent'] ?? 0),
        'quiz_type' => $data['quiz_type'] ?? 'mixed'
    ]);
    
    $result_id = $db->lastInsertId();
    
    http_response_code(201);
    echo json_encode([
        "message" => "Результат теста сохранен",
        "result_id" => $result_id,
        "success" => true
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Ошибка при сохранении результата: " . $e->getMessage(),
        "error" => true
    ]);
}
?>