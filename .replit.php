# .replit configuration for PHP version

run = "php -S 0.0.0.0:8080 start_php_server.php"

[nix]
channel = "stable-22_11"

[nix.packages]
php = "latest"
mysql = "latest"
nodejs = "18"

[deployment]
run = ["sh", "-c", "php -S 0.0.0.0:8080 start_php_server.php"]