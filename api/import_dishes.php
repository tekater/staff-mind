<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once '../config/Database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $db = MenuQuizDatabase::getInstance()->getConnection();
        
        if (!isset($_FILES['csv_file']) || $_FILES['csv_file']['error'] !== UPLOAD_ERR_OK) {
            throw new Exception('Файл не был загружен');
        }
        
        $csvFile = $_FILES['csv_file']['tmp_name'];
        $imported = 0;
        $skipped = 0;
        $errors = [];
        
        if (($handle = fopen($csvFile, "r")) !== FALSE) {

            fgetcsv($handle, 1000, ";");
            
            $lineNumber = 1;
            
            while (($data = fgetcsv($handle, 1000, ";")) !== FALSE) {
                $lineNumber++;
                
                if (count($data) < 2 || !array_filter($data)) {
                    continue;
                }
                
                $data = array_pad($data, 6, '');
                
                $priceStr = trim($data[1]);
                $price = floatval(str_replace(',', '.', $priceStr));
                
                if ($price <= 0) {
                    $errors[] = "Строка $lineNumber: Неверная цена '$priceStr'";
                    continue;
                }
                
                $dishData = [
                    'title' => trim($data[0]),
                    'price' => $price,
                    'category_name' => trim($data[2] ?: 'Другое'),
                    'portions' => trim($data[3] ?: ''),
                    'restaurant' => trim($data[4] ?: 'NuaSmoke'),
                    'ingredients' => array_filter(array_map('trim', explode(';', trim($data[5] ?: ''))))
                ];
                
                if (empty($dishData['title'])) {
                    $errors[] = "Строка $lineNumber: Отсутствует название блюда";
                    continue;
                }
                
                $existingDish = $db->query(
                    "SELECT id FROM dishes WHERE title = :title AND restaurant = :restaurant",
                    ['title' => $dishData['title'], 'restaurant' => $dishData['restaurant']]
                )->find();
                
                if ($existingDish) {
                    $skipped++;
                    continue;
                }
                
                $categoryId = 1;
                if (!empty($dishData['category_name'])) {
                    $existingCategory = $db->query(
                        "SELECT id FROM categories WHERE name = :name",
                        ['name' => $dishData['category_name']]
                    )->find();
                    
                    if ($existingCategory) {
                        $categoryId = $existingCategory['id'];
                    } else {
                        $db->query(
                            "INSERT INTO categories (name) VALUES (:name)",
                            ['name' => $dishData['category_name']]
                        );
                        $categoryId = $db->lastInsertId();
                    }
                }
                
                $db->query(
                    "INSERT INTO dishes (title, price, category_id, portions, restaurant) 
                     VALUES (:title, :price, :category_id, :portions, :restaurant)",
                    [
                        'title' => $dishData['title'],
                        'price' => $dishData['price'],
                        'category_id' => $categoryId,
                        'portions' => $dishData['portions'],
                        'restaurant' => $dishData['restaurant']
                    ]
                );
                
                $dishId = $db->lastInsertId();
                
                foreach ($dishData['ingredients'] as $ingredientName) {
                    if (empty($ingredientName)) continue;
                    
                    $existingIngredient = $db->query(
                        "SELECT id FROM ingredients WHERE name = :name",
                        ['name' => $ingredientName]
                    )->find();
                    
                    if ($existingIngredient) {
                        $ingredientId = $existingIngredient['id'];
                    } else {
                        $db->query("INSERT INTO ingredients (name) VALUES (:name)", ['name' => $ingredientName]);
                        $ingredientId = $db->lastInsertId();
                    }
                    
                    $db->query(
                        "INSERT INTO dish_ingredients (dish_id, ingredient_id) VALUES (:dish_id, :ingredient_id)",
                        ['dish_id' => $dishId, 'ingredient_id' => $ingredientId]
                    );
                }
                
                $imported++;
            }
            
            fclose($handle);
        }
        
        echo json_encode([
            'success' => true,
            'imported' => $imported,
            'skipped' => $skipped,
            'errors' => $errors,
            'message' => "Импорт завершен. Успешно: $imported, Пропущено: $skipped"
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => $e->getMessage(),
            'message' => 'Ошибка при импорте данных'
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Метод не разрешен']);
}
?>