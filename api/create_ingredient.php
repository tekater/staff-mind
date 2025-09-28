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
        
        $checkQuery = "SELECT id FROM ingredients WHERE name = :name";
        $existingIngredient = $db->query($checkQuery, ['name' => $data->name])->find();
        
        if ($existingIngredient) {
            http_response_code(400);
            echo json_encode(["message" => "Ингредиент уже существует", "ingredient_id" => $existingIngredient['id']]);
            exit;
        }
        
        $query = "INSERT INTO ingredients (name) VALUES (:name)";
        $db->query($query, ['name' => $data->name]);
        
        $ingredient_id = $db->lastInsertId();
        
        http_response_code(201); 
        echo json_encode([
            "message" => "Ингредиент успешно создан",
            "ingredient_id" => $ingredient_id,
            "ingredient" => [ 
                "id" => $ingredient_id,
                "name" => $data->name
            ]
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["message" => "Ошибка при создании ингредиента: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Не указано название ингредиента"]);
}
?>