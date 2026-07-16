<?php
require __DIR__ . '/config.php';

// No cors() here — this endpoint serves binary image bytes / redirects,
// not JSON, and is loaded directly by <img> tags.

$pdo = db();
$fid = $_GET['fid'] ?? null;

function fallback_logo() {
    header('Location: ../assets/img/logo.png');
    exit;
}

if (!$fid) fallback_logo();

$stmt = $pdo->prepare('SELECT image FROM flavors WHERE id = ?');
$stmt->execute([$fid]);
$row = $stmt->fetch();

$image = $row['image'] ?? '';
$image = trim((string)$image);

if ($image === '') fallback_logo();

if (strpos($image, 'data:') === 0) {
    if (!preg_match('/^data:([a-zA-Z0-9\/+.-]+);base64,(.+)$/s', $image, $m)) {
        fallback_logo();
    }
    $mime = $m[1];
    $binary = base64_decode($m[2]);
    if ($binary === false) fallback_logo();

    $etag = '"' . md5($binary) . '"';
    $ifNoneMatch = $_SERVER['HTTP_IF_NONE_MATCH'] ?? '';
    if ($ifNoneMatch === $etag) {
        http_response_code(304);
        exit;
    }

    header('Content-Type: ' . $mime);
    header('Cache-Control: public, max-age=31536000, immutable');
    header('ETag: ' . $etag);
    echo $binary;
    exit;
}

if (preg_match('/^https?:\/\//i', $image)) {
    header('Location: ' . $image);
    exit;
}

// Relative path stored on disk (e.g. "assets/img/logo.png").
header('Location: ../' . ltrim($image, '/'));
exit;
