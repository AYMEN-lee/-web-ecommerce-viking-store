<?php
require __DIR__ . '/config.php';
cors();
boot_session();

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

function order_out($row) {
    return [
        'ref'          => $row['ref'],
        'firstName'    => $row['first_name'],
        'lastName'     => $row['last_name'],
        'phone'        => $row['phone'],
        'wilaya'       => $row['wilaya'],
        'city'         => $row['city'],
        'address'      => $row['address'],
        'deliveryType' => $row['delivery_type'],
        'subtotal'     => (int)$row['subtotal'],
        'delivery'     => (int)$row['delivery_cost'],
        'total'        => (int)$row['total'],
        'payment'      => $row['payment'],
        'status'       => $row['status'],
        'placedAt'     => $row['placed_at'],
        'items'        => [],
    ];
}

function item_out($row) {
    return [
        'productId' => $row['product_id'],
        'name'      => $row['name'],
        'brand'     => $row['brand'],
        'flavor'    => $row['flavor'],
        'weight'    => $row['weight'],
        'price'     => (int)$row['price'],
        'qty'       => (int)$row['qty'],
        'image'     => $row['image'],
    ];
}

// Deducts (or restores) variant stock for every item in an order, matching
// each item back to its variant via product_id + flavor name + weight.
function adjust_stock(PDO $pdo, $orderId, $dir) {
    $stmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ?');
    $stmt->execute([$orderId]);

    $find = $pdo->prepare('
        SELECT v.id FROM variants v
        JOIN flavors f ON f.id = v.flavor_id
        WHERE f.product_id = ? AND f.name = ? AND v.weight LIKE CONCAT("%", ?, "%")
        LIMIT 1
    ');
    $deduct  = $pdo->prepare('UPDATE variants SET stock = GREATEST(0, stock - ?) WHERE id = ?');
    $restore = $pdo->prepare('UPDATE variants SET stock = stock + ? WHERE id = ?');

    foreach ($stmt->fetchAll() as $it) {
        $find->execute([$it['product_id'], $it['flavor'], $it['weight']]);
        $variant = $find->fetch();
        if (!$variant) continue;

        if ($dir === 'deduct') {
            $deduct->execute([$it['qty'], $variant['id']]);
        } else {
            $restore->execute([$it['qty'], $variant['id']]);
        }
    }
}

if ($method === 'GET') {
    require_admin();

    $orders = $pdo->query('SELECT * FROM orders ORDER BY placed_at DESC')->fetchAll();
    if (!$orders) json_ok([]);

    $ids = array_column($orders, 'id');
    $ph = implode(',', array_fill(0, count($ids), '?'));
    $itemsStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id IN ($ph)");
    $itemsStmt->execute($ids);

    $itemsByOrder = [];
    foreach ($itemsStmt->fetchAll() as $it) {
        $itemsByOrder[$it['order_id']][] = item_out($it);
    }

    $out = [];
    foreach ($orders as $row) {
        $o = order_out($row);
        $o['items'] = $itemsByOrder[$row['id']] ?? [];
        $out[] = $o;
    }
    json_ok($out);
}

if ($method === 'POST') {
    $data = body();
    $ref = trim((string)($data['ref'] ?? ''));
    $customer = is_array($data['customer'] ?? null) ? $data['customer'] : [];
    $firstName = trim((string)($customer['firstName'] ?? ''));
    $lastName  = trim((string)($customer['lastName'] ?? ''));
    $phone     = trim((string)($customer['phone'] ?? ''));
    $wilaya    = trim((string)($customer['wilaya'] ?? ''));
    $city      = trim((string)($customer['city'] ?? ''));
    $address   = trim((string)($customer['address'] ?? ''));
    $deliveryType = ($data['deliveryType'] ?? 'office') === 'home' ? 'home' : 'office';
    $items = is_array($data['items'] ?? null) ? $data['items'] : [];
    $subtotal = (int)($data['subtotal'] ?? 0);
    $total = (int)($data['total'] ?? $subtotal);
    $payment = trim((string)($data['payment'] ?? 'Cash on delivery')) ?: 'Cash on delivery';

    if ($ref === '' || $firstName === '' || $lastName === '' || $phone === '' || $wilaya === '' || $city === '' || !$items) {
        json_err('Missing required order fields');
    }

    try {
        $pdo->beginTransaction();

        $stmt = $pdo->prepare('
            INSERT INTO orders (ref, first_name, last_name, phone, wilaya, city, address, delivery_type, subtotal, delivery_cost, total, payment, status, placed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, "pending", ?)
        ');
        $stmt->execute([
            $ref, $firstName, $lastName, $phone, $wilaya, $city, $address ?: null,
            $deliveryType, $subtotal, $total, $payment, date('Y-m-d H:i:s'),
        ]);
        $orderId = (int)$pdo->lastInsertId();

        $insItem = $pdo->prepare('
            INSERT INTO order_items (order_id, product_id, name, brand, flavor, weight, price, qty, image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        foreach ($items as $it) {
            $insItem->execute([
                $orderId,
                $it['productId'] ?? null,
                (string)($it['name'] ?? ''),
                $it['brand'] ?? null,
                $it['flavor'] ?? null,
                $it['weight'] ?? null,
                (int)($it['price'] ?? 0),
                max(1, (int)($it['qty'] ?? 1)),
                $it['image'] ?? null,
            ]);
        }

        $pdo->commit();
    } catch (Exception $e) {
        $pdo->rollBack();
        json_err('Could not place order', 500);
    }

    json_ok(['ref' => $ref]);
}

if ($method === 'PATCH') {
    require_admin();
    $data = body();
    $ref = trim((string)($data['ref'] ?? ''));
    $status = $data['status'] ?? '';
    if (!in_array($status, ['pending', 'confirmed', 'cancelled'], true)) {
        json_err('Invalid status');
    }

    $stmt = $pdo->prepare('SELECT * FROM orders WHERE ref = ?');
    $stmt->execute([$ref]);
    $order = $stmt->fetch();
    if (!$order) json_err('Order not found', 404);

    if ($status === 'confirmed' && !(int)$order['stock_deducted']) {
        adjust_stock($pdo, $order['id'], 'deduct');
        $pdo->prepare('UPDATE orders SET status = ?, stock_deducted = 1 WHERE id = ?')->execute([$status, $order['id']]);
    } elseif ($status === 'cancelled' && (int)$order['stock_deducted']) {
        adjust_stock($pdo, $order['id'], 'restore');
        $pdo->prepare('UPDATE orders SET status = ?, stock_deducted = 0 WHERE id = ?')->execute([$status, $order['id']]);
    } else {
        $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$status, $order['id']]);
    }

    json_ok(['ref' => $ref, 'status' => $status]);
}

if ($method === 'DELETE') {
    require_admin();

    $action = $_GET['action'] ?? '';
    if ($action === 'clear_cancelled') {
        $pdo->exec("DELETE FROM orders WHERE status = 'cancelled'");
        json_ok(['cleared' => true]);
    }

    $ref = $_GET['ref'] ?? null;
    if ($ref) {
        $stmt = $pdo->prepare('SELECT * FROM orders WHERE ref = ?');
        $stmt->execute([$ref]);
        $order = $stmt->fetch();
        if (!$order) json_err('Order not found', 404);

        if ((int)$order['stock_deducted']) {
            adjust_stock($pdo, $order['id'], 'restore');
        }
        $pdo->prepare('DELETE FROM orders WHERE id = ?')->execute([$order['id']]);
        json_ok(['deleted' => $ref]);
    }

    // No params: wipe all orders.
    $pdo->exec('DELETE FROM orders');
    json_ok(['deleted' => 'all']);
}

json_err('Method not allowed', 405);
