<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/Database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->name)) {
    try {
        $db = MenuQuizDatabase::getInstance()->getConnection();
        
        $checkQuery = "SELECT id FROM categories WHERE name = :name";
        $existingCategory = $db->query($checkQuery, ['name' => $data->name])->find();
        
        if ($existingCategory) {
            http_response_code(400);
            echo json_encode(["message" => "Категория уже существует", "category_id" => $existingCategory['id']]);
            exit;
        }
        
        $query = "INSERT INTO categories (name, description) VALUES (:name, :description)";
        $db->query($query, [
            'name' => $data->name,
            'description' => $data->description ?? '' 
        ]);
        
        $category_id = $db->lastInsertId();
        
        http_response_code(201); 
        echo json_encode([
            "message" => "Категория успешно создана",
            "category_id" => $category_id,
            "category" => [ 
                "id" => $category_id,
                "name" => $data->name,
                "description" => $data->description ?? ''
            ]
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["message" => "Ошибка при создании категории: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Не указано название категории"]);
}
?>