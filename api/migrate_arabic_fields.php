<?php
// Run-once migration: adds the Arabic (name_ar, brand_ar, tagline_ar,
// description_ar) columns to `products` on databases that were created
// before Arabic support existed. Safe to run multiple times — each column
// is only added if it isn't already there.
//
// Usage: visit api/migrate_arabic_fields.php?key=YOUR_ADMIN_PASSWORD once
// after deploying, then you can ignore/delete this file.

require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

$key = $_GET['key'] ?? '';
if (!hash_equals(ADMIN_PASSWORD, (string)$key)) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
    exit;
}

$pdo = db();

$columns = [
    'name_ar'        => "ALTER TABLE products ADD COLUMN name_ar VARCHAR(200) DEFAULT NULL AFTER description",
    'brand_ar'       => "ALTER TABLE products ADD COLUMN brand_ar VARCHAR(120) DEFAULT NULL AFTER name_ar",
    'tagline_ar'     => "ALTER TABLE products ADD COLUMN tagline_ar VARCHAR(300) DEFAULT NULL AFTER brand_ar",
    'description_ar' => "ALTER TABLE products ADD COLUMN description_ar TEXT DEFAULT NULL AFTER tagline_ar",
];

$stmt = $pdo->prepare("
    SELECT COLUMN_NAME FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'products'
");
$stmt->execute([DB_NAME]);
$existing = array_column($stmt->fetchAll(), 'COLUMN_NAME');

$added = [];
foreach ($columns as $name => $sql) {
    if (in_array($name, $existing, true)) continue;
    $pdo->exec($sql);
    $added[] = $name;
}

echo json_encode(['ok' => true, 'data' => ['added' => $added]]);
