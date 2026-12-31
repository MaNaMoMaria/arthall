<?php
/* ArtHall sharing: keeps one public copy of a gallery per artist code. Plain PHP 8, files only, no database.
   Artists send X-Code, the owner sends X-Admin, visitors open a gallery by its random id and, if set, a password. */
declare(strict_types=1);
error_reporting(E_ALL); ini_set('display_errors', '0');
header('X-Content-Type-Options: nosniff'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');

function out(array $d, int $s = 200): never { http_response_code($s); header('Content-Type: application/json; charset=utf-8'); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function no(string $e, int $s = 400, array $x = []): never { out(['error' => $e] + $x, $s); }

$cfg = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
$a = (string)($_GET['a'] ?? '');
$on = strlen((string)($cfg['password'] ?? '')) >= 12;
if ($a === 'info') out(['arthall' => 1, 'on' => $on]);
if (!$on) no('off', 503);
$root = rtrim((string)($cfg['data'] ?? ''), '/') ?: dirname((string)realpath($_SERVER['DOCUMENT_ROOT'])) . '/arthall-data';
foreach (["$root/g", "$root/try"] as $d) if (!is_dir($d) && !@mkdir($d, 0700, true) && !is_dir($d)) no('folder', 500);
if (!is_file("$root/.htaccess")) file_put_contents("$root/.htaccess", "Require all denied\n");

function put(string $f, string $s): void { $t = $f . '.' . bin2hex(random_bytes(4)); if (file_put_contents($t, $s) !== strlen($s) || !rename($t, $f)) { @unlink($t); no('disk', 507); } }
function rd(string $f): array { return is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; }
/* changes to one file run one after another */
function locked(string $name, callable $fn): mixed { global $root; $l = fopen("$root/$name.lock", 'c'); if (!$l || !flock($l, LOCK_EX)) no('busy', 503); try { return $fn(); } finally { flock($l, LOCK_UN); fclose($l); } }
function body(): array { $d = json_decode((string)file_get_contents('php://input'), true); return is_array($d) ? $d : no('body'); }
/* after 20 wrong tries in ten minutes from one address, further tries wait */
function tries(string $what, ?bool $good = null): void {
  global $root; $f = "$root/try/" . hash('sha256', $what . '|' . ($_SERVER['REMOTE_ADDR'] ?? '')); $r = rd($f); $n = ($r['at'] ?? 0) > time() - 600 ? $r['n'] : 0;
  if ($good === null) { if ($n >= 20) no('wait', 429); return; }
  if ($good) { @unlink($f); return; }
  put($f, json_encode(['n' => $n + 1, 'at' => time()]));
  if (random_int(0, 50) === 0) foreach (glob("$root/try/*") as $x) if (@filemtime($x) < time() - 3600) @unlink($x);
}
function codes(): array { global $root; return rd("$root/codes.json"); }
function alive(array $c): bool { return !empty($c['on']) && ($c['until'] ?? '') >= gmdate('Y-m-d'); }
function rnd(int $n): string { $s = ''; while (strlen($s) < $n) $s .= 'abcdefghjkmnpqrstuvwxyz23456789'[random_int(0, 30)]; return $s; }
function str(mixed $v, int $n): string { return is_string($v) || is_int($v) || is_float($v) ? mb_substr(trim((string)$v), 0, $n) : ''; }
const HASH = '/^[a-f0-9]{64}$/D';

/* ---------- visitors ---------- */
if ($a === 'view' || $a === 'img') {
  $id = (string)($_GET['g'] ?? ''); if (!preg_match('/^[a-z0-9]{12}$/D', $id)) no('gone', 404);
  $own = null; foreach (codes() as $c) if ($c['id'] === $id) $own = $c;
  $g = rd("$root/g/$id/gallery.json"); if (!$own || !alive($own) || empty($g['open'])) no('gone', 404);
  if (!is_file("$root/secret")) locked('codes', function () use ($root) { if (!is_file("$root/secret")) put("$root/secret", bin2hex(random_bytes(32))); });
  $key = substr(hash_hmac('sha256', $id . '|' . $g['pass'], (string)file_get_contents("$root/secret")), 0, 32);
  if ($a === 'img') {
    if ($g['pass'] !== '' && !hash_equals($key, (string)($_GET['k'] ?? ''))) no('locked', 403);
    $f = (string)($_GET['f'] ?? ''); $p = "$root/g/$id/$f.jpg"; if (!preg_match(HASH, $f) || !is_file($p)) no('gone', 404);
    header('Content-Type: image/jpeg'); header('Content-Length: ' . filesize($p)); header('Cache-Control: private, max-age=86400'); readfile($p); exit;
  }
  if ($g['pass'] !== '') {
    $p = rawurldecode((string)($_SERVER['HTTP_X_PASS'] ?? '')); if ($p === '') no('locked', 401);
    tries("g$id"); $ok = password_verify($p, $g['pass']); if (!$ok) { tries("g$id", false); no('wrong', 401); } tries("g$id", true);
  }
  out(['shop' => (object)$g['shop'], 'works' => $g['works'], 'k' => $g['pass'] === '' ? '' : $key]);
}

/* ---------- the owner's page ---------- */
if (str_starts_with($a, 'admin')) {
  tries('admin'); $ok = hash_equals(hash('sha256', (string)$cfg['password']), hash('sha256', rawurldecode((string)($_SERVER['HTTP_X_ADMIN'] ?? ''))));
  if (!$ok) { tries('admin', false); no('wrong', 401); }
  if ($a === 'admin_new') { $b = body(); $n = str($b['name'] ?? '', 80); if ($n === '') no('name'); $m = max(1, min(120, (int)($b['months'] ?? 12)));
    locked('codes', function () use ($root, $n, $m) { $c = codes(); $c[implode('-', str_split(rnd(16), 4))] = ['id' => rnd(12), 'name' => $n, 'on' => true, 'made' => gmdate('Y-m-d'), 'until' => gmdate('Y-m-d', strtotime("+$m months"))]; put("$root/codes.json", json_encode($c, JSON_UNESCAPED_UNICODE)); }); }
  if ($a === 'admin_set') { $b = body(); $k = str($b['code'] ?? '', 40);
    locked('codes', function () use ($root, $k, $b) { $c = codes(); if (!isset($c[$k])) no('code', 404); if (isset($b['on'])) $c[$k]['on'] = (bool)$b['on'];
      if (isset($b['months'])) $c[$k]['until'] = gmdate('Y-m-d', strtotime('+' . max(1, min(120, (int)$b['months'])) . ' months', max(time(), (int)strtotime($c[$k]['until'])))); put("$root/codes.json", json_encode($c, JSON_UNESCAPED_UNICODE)); }); }
  $l = []; foreach (codes() as $k => $c) { $g = rd("$root/g/{$c['id']}/gallery.json"); $z = 0; foreach (glob("$root/g/{$c['id']}/*.jpg") as $f) $z += filesize($f);
    $l[] = ['code' => $k, 'alive' => alive($c), 'open' => !empty($g['open']), 'works' => count($g['works'] ?? []), 'mb' => round($z / 1048576, 1)] + $c; }
  out(['list' => array_reverse($l), 'free_gb' => round((float)@disk_free_space($root) / 1073741824, 1)]);
}

/* ---------- the artist ---------- */
tries('code'); $code = strtolower(trim((string)($_SERVER['HTTP_X_CODE'] ?? ''))); $c = codes()[$code] ?? null;
if (!$c) { tries('code', false); no('code', 401); }
if (!alive($c)) no('ended', 403);
$dir = "$root/g/{$c['id']}"; if (!is_dir($dir)) mkdir($dir, 0700); $file = "$dir/gallery.json";
$state = fn(array $g) => ['id' => $c['id'], 'until' => $c['until'], 'open' => !empty($g['open']), 'rev' => $g['rev'] ?? 0, 'works' => count($g['works'] ?? []), 'pass' => ($g['pass'] ?? '') !== ''];
switch ($a) {
  case 'status': out($state(rd($file)));
  case 'need': $h = array_filter((array)(body()['files'] ?? []), fn($x) => is_string($x) && preg_match(HASH, $x)); out(['need' => array_values(array_filter($h, fn($x) => !is_file("$dir/$x.jpg")))]);
  case 'photo':
    $b = (string)file_get_contents('php://input'); if (strlen($b) < 100 || strlen($b) > 6291456) no('size', 413);
    $i = @getimagesizefromstring($b); if (!$i || $i[2] !== IMAGETYPE_JPEG) no('type', 415);
    $z = strlen($b); foreach (glob("$dir/*.jpg") as $f) $z += filesize($f); if ($z > 1048576 * (int)($cfg['mb_per_artist'] ?? 300)) no('full', 507);
    put("$dir/" . hash('sha256', $b) . '.jpg', $b); out(['ok' => 1]);
  case 'close': locked("g/{$c['id']}", function () use ($file, &$g) { $g = rd($file); $g['open'] = false; $g['rev'] = ($g['rev'] ?? 0) + 1; put($file, json_encode($g, JSON_UNESCAPED_UNICODE)); }); out($state($g));
  case 'save':
    $b = body(); $shop = []; $works = []; $use = [];
    foreach (['name', 'about', 'cv_city', 'cv_solo', 'cv_group', 'cv_edu', 'cv_award', 'cv_coll'] as $f) foreach (['en', 'fa'] as $l) $shop["{$f}_$l"] = str($b['shop']["{$f}_$l"] ?? '', 4000);
    foreach (['wa', 'mail', 'ig', 'toman', 'by', 'cv_born'] as $f) $shop[$f] = str($b['shop'][$f] ?? '', 120);
    $wall = $b['shop']['wall'] ?? ''; $shop['wall'] = is_string($wall) && preg_match('/^#[0-9a-f]{6}$/iD', $wall) ? $wall : '#dedbd5'; $shop['showp'] = !empty($b['shop']['showp']); $shop['started'] = true;
    foreach (array_slice((array)($b['works'] ?? []), 0, 1000) as $x) {
      if (!is_array($x) || !is_array($w = $x[1] ?? null) || !preg_match('/^[\w-]{1,40}$/D', $wid = (string)($x[0] ?? ''))) no('works');
      $o = []; foreach (['title', 'medium', 'story'] as $f) foreach (['en', 'fa'] as $l) $o["{$f}_$l"] = str($w["{$f}_$l"] ?? '', 600);
      foreach (['kind', 'subject', 'series', 'show', 'year', 'w', 'h', 'status', 'colour'] as $f) $o[$f] = str($w[$f] ?? '', 120);
      $o['price'] = $shop['showp'] ? str($w['price'] ?? '', 12) : '';
      foreach (['img', 'thumb'] as $f) { $v = $w[$f] ?? ''; if (!is_string($v) || !preg_match(HASH, $v) || !is_file("$dir/$v.jpg")) no('photo', 409); $o[$f] = $v; $use[$v] = 1; }
      foreach (['iw', 'ih'] as $f) $o[$f] = max(1, min(20000, (int)($w[$f] ?? 1))); $o['created'] = (int)($w['created'] ?? 0); $o['public'] = true; $o['ai'] = [];
      $works[] = [$wid, $o];
    }
    if (!$works) no('empty');
    $r = locked("g/{$c['id']}", function () use ($file, $b, $shop, $works, $state) {
      $g = rd($file); if (($g['works'] ?? []) && ($b['rev'] ?? null) !== ($g['rev'] ?? 0) && empty($b['force'])) no('newer', 409, $state($g));
      $p = $g['pass'] ?? ''; if (isset($b['pass'])) { $n = str($b['pass'], 60); $p = $n === '' ? '' : ($p !== '' && password_verify($n, $p) ? $p : password_hash($n, PASSWORD_DEFAULT)); }
      $g = ['open' => true, 'rev' => ($g['rev'] ?? 0) + 1, 'pass' => $p, 'at' => time(), 'shop' => $shop, 'works' => $works]; put($file, json_encode($g, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE)); return $state($g); });
    /* photos no work uses any more; an hour of patience for an upload that is still running */
    foreach (glob("$dir/*.jpg") as $f) if (!isset($use[basename($f, '.jpg')]) && filemtime($f) < time() - 3600) unlink($f);
    out($r);
}
no('unknown', 404);
