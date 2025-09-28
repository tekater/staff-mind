<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: text/csv; charset=UTF-8");
header("Content-Disposition: attachment; filename=dishes_export.csv");
header("Pragma: no-cache");

require_once '../config/Database.php';

$db = MenuQuizDatabase::getInstance()->getConnection();
$query = "SELECT d.*, c.name as category_name, 
          GROUP_CONCAT(i.name SEPARATOR ';') as ingredients
          FROM dishes d 
          LEFT JOIN categories c ON d.category_id = c.id
          LEFT JOIN dish_ingredients di ON d.id = di.dish_id
          LEFT JOIN ingredients i ON di.ingredient_id = i.id
          GROUP BY d.id
          ORDER BY d.id";

$dishes = $db->query($query)->findAll();

echo "\xEF\xBB\xBF"; 

$output = fopen('php://output', 'w');

fputcsv($output, ['Название', 'Цена', 'Категория', 'Порции', 'Ресторан', 'Ингредиенты'], ';');

foreach ($dishes as $dish) {
    fputcsv($output, [
        $dish['title'],
        $dish['price'], 
        $dish['category_name'],
        $dish['portions'],
        $dish['restaurant'],
        $dish['ingredients']
    ], ';');
}

fclose($output);
?>