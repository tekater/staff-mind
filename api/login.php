<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/Database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->password)) {
    try {
        $db = MenuQuizDatabase::getInstance()->getConnection();
        
        $query = "SELECT id, name, email, password, role FROM users WHERE email = :email";
        $user = $db->query($query, ['email' => $data->email])->find();
        
        if ($user && password_verify($data->password, $user['password'])) {
            unset($user['password']);
            http_response_code(200);
            echo json_encode([
                "message" => "Успешный вход в систему.",
                "user" => $user
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Неверный email или пароль."]);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["message" => "Ошибка сервера: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Не указаны email или пароль."]);
}
?>