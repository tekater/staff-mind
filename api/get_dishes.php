<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../config/Database.php';

try {
    $db = MenuQuizDatabase::getInstance()->getConnection();
    
    $query = "SELECT 
                d.id, 
                d.title, 
                d.price, 
                d.portions, 
                d.restaurant,
                c.name as category_name,
                GROUP_CONCAT(i.name ORDER BY i.name SEPARATOR ',') as ingredients
              FROM dishes d
              LEFT JOIN categories c ON d.category_id = c.id
              LEFT JOIN dish_ingredients di ON d.id = di.dish_id
              LEFT JOIN ingredients i ON di.ingredient_id = i.id
              GROUP BY d.id
              ORDER BY c.name, d.title";
    
    $dishes = $db->query($query)->findAll();
    
    foreach ($dishes as &$dish) {
        $dish['ingredients'] = $dish['ingredients'] ? explode(',', $dish['ingredients']) : [];
        $dish['image_url'] = $dish['image_url'] ?? 'images/default-dish.jpg';
    }
    
    echo json_encode($dishes);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["message" => "Ошибка при получении данных", "dishes" => []]);
}
?>