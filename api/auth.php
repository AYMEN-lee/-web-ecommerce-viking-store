<?php
require __DIR__ . '/config.php';
cors();
boot_session();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method !== 'POST') {
    json_err('Method not allowed', 405);
}

if ($action === 'login') {
    $data = body();
    $password = (string)($data['password'] ?? '');

    if (!hash_equals(ADMIN_PASSWORD, $password)) {
        json_err('Incorrect password', 401);
    }

    $_SESSION['hn_admin'] = true;
    json_ok(['loggedIn' => true]);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    json_ok(['loggedOut' => true]);
}

json_err('Unknown action');
