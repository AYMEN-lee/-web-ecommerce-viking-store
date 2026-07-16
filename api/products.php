<?php
require __DIR__ . '/config.php';
cors();
boot_session();

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

function image_url($flavorRow) {
    return 'api/image.php?fid=' . $flavorRow['id'];
}

// Hydrates a list of raw product rows with their flavors + variants in
// exactly 2 SQL queries total, regardless of how many products there are.
function hydrate_all(PDO $pdo, array $productRows) {
    if (!$productRows) return [];

    $ids = array_column($productRows, 'id');
    $ph = implode(',', array_fill(0, count($ids), '?'));

    $fStmt = $pdo->prepare("SELECT * FROM flavors WHERE product_id IN ($ph) ORDER BY sort_order ASC, id ASC");
    $fStmt->execute($ids);
    $flavors = $fStmt->fetchAll();

    $variantsByFlavor = [];
    if ($flavors) {
        $flavorIds = array_column($flavors, 'id');
        $vph = implode(',', array_fill(0, count($flavorIds), '?'));
        $vStmt = $pdo->prepare("SELECT * FROM variants WHERE flavor_id IN ($vph) ORDER BY id ASC");
        $vStmt->execute($flavorIds);
        foreach ($vStmt->fetchAll() as $v) {
            $variantsByFlavor[$v['flavor_id']][] = [
                'id'     => (int)$v['id'],
                'weight' => $v['weight'],
                'price'  => (int)$v['price'],
                'stock'  => (int)$v['stock'],
            ];
        }
    }

    $flavorsByProduct = [];
    foreach ($flavors as $f) {
        $flavorsByProduct[$f['product_id']][] = [
            'id'       => (int)$f['id'],
            'name'     => $f['name'],
            'image'    => image_url($f),
            'variants' => $variantsByFlavor[$f['id']] ?? [],
        ];
    }

    $products = [];
    foreach ($productRows as $p) {
        $products[] = [
            'id'              => $p['id'],
            'name'            => $p['name'],
            'brand'           => $p['brand'],
            'category'        => $p['category'],
            'badge'           => $p['badge'],
            'tagline'         => $p['tagline'],
            'description'     => $p['description'],
            'name_ar'         => $p['name_ar'],
            'brand_ar'        => $p['brand_ar'],
            'tagline_ar'      => $p['tagline_ar'],
            'description_ar'  => $p['description_ar'],
            'flavors'         => $flavorsByProduct[$p['id']] ?? [],
        ];
    }
    return $products;
}

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) json_err('Product not found', 404);
        $hydrated = hydrate_all($pdo, [$row]);
        json_ok($hydrated[0]);
    }
    $rows = $pdo->query('SELECT * FROM products ORDER BY created_at DESC')->fetchAll();
    json_ok(hydrate_all($pdo, $rows));
}

if ($method === 'POST') {
    require_admin();
    $data = body();

    $id = trim($data['id'] ?? '');
    $name = trim($data['name'] ?? '');
    if ($id === '' || $name === '') json_err('id and name are required');

    $ar = function ($v) {
        $v = trim((string)($v ?? ''));
        return $v === '' ? null : $v;
    };

    $stmt = $pdo->prepare('
        INSERT INTO products (id, name, brand, category, badge, tagline, description, name_ar, brand_ar, tagline_ar, description_ar)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name), brand = VALUES(brand), category = VALUES(category),
            badge = VALUES(badge), tagline = VALUES(tagline), description = VALUES(description),
            name_ar = VALUES(name_ar), brand_ar = VALUES(brand_ar),
            tagline_ar = VALUES(tagline_ar), description_ar = VALUES(description_ar)
    ');
    $stmt->execute([
        $id, $name,
        trim((string)($data['brand'] ?? '')) ?: null,
        trim((string)($data['category'] ?? '')) ?: null,
        trim((string)($data['badge'] ?? '')) ?: null,
        trim((string)($data['tagline'] ?? '')) ?: null,
        trim((string)($data['description'] ?? '')) ?: null,
        $ar($data['name_ar'] ?? null),
        $ar($data['brand_ar'] ?? null),
        $ar($data['tagline_ar'] ?? null),
        $ar($data['description_ar'] ?? null),
    ]);

    // Snapshot existing flavor images by name before wiping, so re-uploads
    // that didn't touch the image field don't lose it.
    $snapStmt = $pdo->prepare('SELECT name, image FROM flavors WHERE product_id = ?');
    $snapStmt->execute([$id]);
    $existingImages = [];
    foreach ($snapStmt->fetchAll() as $row) {
        $existingImages[$row['name']] = $row['image'];
    }

    $pdo->prepare('DELETE FROM flavors WHERE product_id = ?')->execute([$id]);

    $flavors = is_array($data['flavors'] ?? null) ? $data['flavors'] : [];
    $insFlavor = $pdo->prepare('INSERT INTO flavors (product_id, name, image, sort_order) VALUES (?, ?, ?, ?)');
    $insVariant = $pdo->prepare('INSERT INTO variants (flavor_id, weight, price, stock) VALUES (?, ?, ?, ?)');

    foreach ($flavors as $i => $f) {
        $fname = trim((string)($f['name'] ?? ''));
        if ($fname === '') continue;

        $img = trim((string)($f['image'] ?? ''));
        if ($img === '' || strpos($img, 'api/image.php') !== false) {
            $img = $existingImages[$fname] ?? '';
        }
        if ($img === '') $img = 'assets/img/logo.png';

        $insFlavor->execute([$id, $fname, $img, $i]);
        $flavorId = (int)$pdo->lastInsertId();

        $variants = is_array($f['variants'] ?? null) ? $f['variants'] : [];
        foreach ($variants as $v) {
            $weight = trim((string)($v['weight'] ?? ''));
            if ($weight === '') continue;
            $insVariant->execute([
                $flavorId,
                $weight,
                (int)($v['price'] ?? 0),
                (int)($v['stock'] ?? 0),
            ]);
        }
    }

    $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->execute([$id]);
    $hydrated = hydrate_all($pdo, [$stmt->fetch()]);
    json_ok($hydrated[0]);
}

if ($method === 'DELETE') {
    require_admin();
    $id = $_GET['id'] ?? null;
    if (!$id) json_err('Missing id');
    $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
    json_ok(['deleted' => $id]);
}

json_err('Method not allowed', 405);
