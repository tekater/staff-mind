<?php
class MenuQuizDatabase
{
    private $conn;
    private $stmt;
    private static $instance = null;
    private static $connection = null;

    private function __construct() {}
    private function __clone() {}
    public function __wakeup() {}

    public static function getInstance()
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection()
    {
        if (self::$connection === null) {
            $db_config = require __DIR__ . '/db.php';
            $dsn = "mysql:host={$db_config['host']};dbname={$db_config['dbname']};charset={$db_config['charset']}";

            try {
                self::$connection = new PDO($dsn, $db_config['username'], $db_config['password'], $db_config['options']);
            } catch (PDOException $e) {
                throw new Exception("Database connection failed");
            }
        }
        return self::$instance;
    }

    public function query($query, $params = [])
    {
        try {
            $this->stmt = self::$connection->prepare($query);
            $this->stmt->execute($params);
            return $this;
        } catch (PDOException $e) {
            throw new Exception("Query failed");
        }
    }

    public function findAll()
    {
        return $this->stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function find()
    {
        return $this->stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function findOrFail()
    {
        $res = $this->find();
        if (!$res) {
            throw new Exception("Record not found");
        }
        return $res;
    }

    public function lastInsertId()
    {
        return self::$connection->lastInsertId();
    }
}
?>