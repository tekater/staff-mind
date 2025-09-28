<?php
return [
    'host' => 'MySQL-8.2',     
    'dbname' => 'menu_quiz',    
    'username' => 'root',       
    'password' => '',           
    'charset' => 'utf8mb4',     
    'options' => [              
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // Режим ошибок: выбрасывать исключения при ошибках SQL.
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Режим выборки по умолчанию: возвращать ассоциативные массивы.
        PDO::ATTR_EMULATE_PREPARES => false // Отключаем эмуляцию подготовленных выражений для большей безопасности.
    ]
];
?>