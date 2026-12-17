<?php
/**
 * MCP server (Streamable HTTP, stateless, read-only) for salamahfarhahtt.com
 *
 * Endpoint: https://salamahfarhahtt.com/mcp/
 * Data:     mcp/data.json (update it when packages or contact details change)
 *
 * The tools only read public information from data.json, plus one that builds a
 * pre-filled WhatsApp link. Nothing is stored and no message is sent.
 */

const SERVER_NAME    = 'salamahfarhahtt';
const SERVER_TITLE   = 'Salamah Farhah Tour Travel';
const SERVER_VERSION = '1.0.0';
const PROTOCOLS      = ['2025-06-18', '2025-03-26', '2024-11-05'];

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id');
header('Access-Control-Expose-Headers: Mcp-Protocol-Version');
header('Cache-Control: no-store');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'POST') {
    // Stateless server: no SSE stream to open.
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Use POST with a JSON-RPC message. Server card: /.well-known/mcp/server-card.json']);
    exit;
}

$data = json_decode((string) @file_get_contents(__DIR__ . '/data.json'), true) ?: [];

function reply($payload, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function rpc_error($id, int $code, string $msg): array {
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $msg]];
}
function text_result($value, bool $isError = false): array {
    $text = is_string($value) ? $value : json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    $r = ['content' => [['type' => 'text', 'text' => $text]], 'isError' => $isError];
    if (!$isError && is_array($value)) $r['structuredContent'] = array_is_list($value) ? ['items' => $value] : $value;
    return $r;
}
if (!function_exists('array_is_list')) {
    function array_is_list(array $a): bool { return $a === [] || array_keys($a) === range(0, count($a) - 1); }
}

function tool_defs(): array {
    $ro = ['readOnlyHint' => true, 'openWorldHint' => false];
    return [
        [
            'name' => 'list_umrah_packages',
            'title' => 'List umrah packages',
            'description' => 'List the scheduled umrah packages of Salamah Farhah Tour Travel with date, departure city, duration, airline, hotels and price per person in IDR. Optionally filter by departure city or maximum price.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'departure_city' => ['type' => 'string', 'description' => 'Departure city, e.g. "Pangkalpinang" or "Jakarta".'],
                'max_price_idr'  => ['type' => 'integer', 'description' => 'Only packages at or below this price per person, in rupiah.'],
            ]],
            'annotations' => $ro,
        ],
        [
            'name' => 'get_package_details',
            'title' => 'Get package details',
            'description' => 'Full details of one umrah package, including what is and is not included. Use an id from list_umrah_packages.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'id' => ['type' => 'string', 'description' => 'Package id, e.g. "reguler-12jan2027-pgk".'],
            ], 'required' => ['id']],
            'annotations' => $ro,
        ],
        [
            'name' => 'get_contact_info',
            'title' => 'Get contact and business info',
            'description' => 'Business identity (PPIU license number), phone, WhatsApp, email, opening hours, official payment account, office addresses and other services (private umrah, umrah visa).',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            'annotations' => $ro,
        ],
        [
            'name' => 'create_whatsapp_inquiry_link',
            'title' => 'Create WhatsApp inquiry link',
            'description' => 'Build a wa.me link with a pre-filled inquiry message to Salamah Farhah. It sends nothing: the user opens the link and sends the message themselves.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'name'    => ['type' => 'string', 'description' => 'Name of the person asking.'],
                'package' => ['type' => 'string', 'description' => 'Package they are interested in (optional).'],
                'message' => ['type' => 'string', 'description' => 'Question or request.'],
            ], 'required' => ['message']],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
    ];
}

function call_tool(string $name, array $args, array $data): array {
    $packages = $data['packages'] ?? [];
    switch ($name) {
        case 'list_umrah_packages':
            $city = isset($args['departure_city']) ? mb_strtolower(trim((string) $args['departure_city'])) : '';
            $max  = isset($args['max_price_idr']) ? (int) $args['max_price_idr'] : 0;
            $out = [];
            foreach ($packages as $p) {
                if ($city !== '' && strpos(mb_strtolower($p['departure_city']), $city) === false) continue;
                if ($max > 0 && $p['price_idr'] > $max) continue;
                $out[] = array_intersect_key($p, array_flip(['id', 'name', 'departure_date', 'departure_city', 'duration_days', 'price_idr', 'down_payment_idr', 'airline', 'hotels', 'highlights']));
            }
            return text_result(['packages' => $out, 'prices' => 'per orang, dalam rupiah (IDR)', 'source' => 'https://salamahfarhahtt.com/#paket', 'updated' => $data['updated'] ?? null]);
        case 'get_package_details':
            foreach ($packages as $p) {
                if ($p['id'] === ($args['id'] ?? '')) return text_result($p);
            }
            return text_result('Unknown package id. Valid ids: ' . implode(', ', array_column($packages, 'id')), true);
        case 'get_contact_info':
            return text_result([
                'business' => $data['business'] ?? null,
                'contact' => $data['contact'] ?? null,
                'offices' => $data['offices'] ?? [],
                'other_services' => $data['other_services'] ?? [],
            ]);
        case 'create_whatsapp_inquiry_link':
            $msg = trim((string) ($args['message'] ?? ''));
            if ($msg === '') return text_result('message is required', true);
            $text = "Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\n";
            if (!empty($args['name']))    $text .= 'Nama  : ' . trim((string) $args['name']) . "\n";
            if (!empty($args['package'])) $text .= 'Paket : ' . trim((string) $args['package']) . "\n";
            $text .= "\n" . $msg;
            $wa = $data['contact']['whatsapp'] ?? '6285747746260';
            return text_result(['url' => 'https://wa.me/' . $wa . '?text=' . rawurlencode($text), 'note' => 'Open the link to send the message on WhatsApp. Nothing has been sent yet.']);
    }
    return ['__unknown' => true];
}

function handle(array $msg, array $data): ?array {
    $id = $msg['id'] ?? null;
    $m  = $msg['method'] ?? null;
    if (($msg['jsonrpc'] ?? null) !== '2.0' || !is_string($m)) {
        return array_key_exists('id', $msg) ? rpc_error($id, -32600, 'Invalid Request') : null;
    }
    if (!array_key_exists('id', $msg)) return null; // notification
    $p = is_array($msg['params'] ?? null) ? $msg['params'] : [];
    switch ($m) {
        case 'initialize':
            $want = $p['protocolVersion'] ?? PROTOCOLS[0];
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => [
                'protocolVersion' => in_array($want, PROTOCOLS, true) ? $want : PROTOCOLS[0],
                'capabilities' => ['tools' => ['listChanged' => false]],
                'serverInfo' => ['name' => SERVER_NAME, 'title' => SERVER_TITLE, 'version' => SERVER_VERSION],
                'instructions' => 'Read-only information about Salamah Farhah Tour Travel, a licensed Indonesian umrah operator (PPIU 27062200296520002): packages, prices, contact details and offices. Registration happens over WhatsApp with the team; never ask users to pay anywhere other than the official company account.',
            ]];
        case 'ping':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => new stdClass()];
        case 'tools/list':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => ['tools' => tool_defs()]];
        case 'tools/call':
            $name = (string) ($p['name'] ?? '');
            $args = is_array($p['arguments'] ?? null) ? $p['arguments'] : [];
            $r = call_tool($name, $args, $data);
            if (isset($r['__unknown'])) return rpc_error($id, -32602, "Unknown tool: $name");
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => $r];
    }
    return rpc_error($id, -32601, "Method not found: $m");
}

$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) reply(rpc_error(null, -32700, 'Parse error'), 400);

header('Mcp-Protocol-Version: ' . PROTOCOLS[0]);
if (array_is_list($body)) { // JSON-RPC batch (2025-03-26)
    $out = array_values(array_filter(array_map(fn($m) => is_array($m) ? handle($m, $data) : rpc_error(null, -32600, 'Invalid Request'), $body)));
    if (!$out) { http_response_code(202); exit; }
    reply($out);
}
$res = handle($body, $data);
if ($res === null) { http_response_code(202); exit; }
reply($res);
