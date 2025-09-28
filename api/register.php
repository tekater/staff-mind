<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/Database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->name) && !empty($data->email) && !empty($data->password)) {
    try {
        $db = MenuQuizDatabase::getInstance()->getConnection();
        
        $checkQuery = "SELECT id FROM users WHERE email = :email";
        $existingUser = $db->query($checkQuery, ['email' => $data->email])->find();
        
        if ($existingUser) {
            http_response_code(400);
            echo json_encode(["message" => "Пользователь с таким email уже существует."]);
            exit;
        }
        
        $hashedPassword = password_hash($data->password, PASSWORD_DEFAULT);
        $insertQuery = "INSERT INTO users (name, email, password) VALUES (:name, :email, :password)";
        
        $db->query($insertQuery, [
            'name' => $data->name,
            'email' => $data->email,
            'password' => $hashedPassword
        ]);
        
        $userId = $db->lastInsertId();
        $userQuery = "SELECT id, name, email, role FROM users WHERE id = :id";
        $newUser = $db->query($userQuery, ['id' => $userId])->findOrFail();
        
        http_response_code(201);
        echo json_encode([
            "message" => "Пользователь успешно создан.",
            "user" => $newUser
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["message" => "Ошибка при создании пользователя: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Не указаны все необходимые данные."]);
}
?>