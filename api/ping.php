<?php
// Hit this endpoint every 10 min from cron-job.org to prevent Railway container sleep.
// Intentionally has no DB connection so it stays cheap and fast.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode(['ok' => true]);
