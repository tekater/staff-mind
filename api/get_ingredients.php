<?php
// устанавливаю CORS заголовки для GET запросов
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// подключаю свой класс Database
require_once '../config/Database.php';

try {
    // получаю подключение к БД
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    // SQL запрос для получения всех ингредиентов
    $query = "SELECT id, name FROM ingredients ORDER BY name";
    // выполняю запрос и получаю все ингредиенты
    $ingredients = $db->query($query)->findAll();
    
    http_response_code(200);
    // возвращаю ингредиенты в формате JSON
    echo json_encode($ingredients);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Ошибка при получении ингредиентов: " . $e->getMessage()));
}
?>