/**
 * Helper functions for generating random quest targets.
 */

export function randomIP() {
    const subnets = ['192.168.1', '192.168.0', '10.0.0', '10.10.1', '172.16.0', '172.16.5'];
    return subnets[Math.floor(Math.random() * subnets.length)] + '.' + (10 + Math.floor(Math.random() * 240));
}

export function randomSSID() {
    const names = ['CafeNet', 'FreeWiFi_5G', 'TP-LINK_A2B4', 'NETGEAR-Guest', 'Linksys00842', 'xfinitywifi', 'ATT-Home-3920', 'iPhone_Hotspot'];
    return names[Math.floor(Math.random() * names.length)];
}

export function randomHash() {
    const chars = '0123456789abcdef';
    let h = '';
    for (let i = 0; i < 8; i++) h += chars[Math.floor(Math.random() * 16)];
    return h;
}

export function randomURL() {
    const domains = ['portal.corp-tech.io', 'admin.globalbank.net', 'db.university-sys.edu', 'cms.newsdaily.com', 'api.cryptoex.io', 'hr.megacorp.com'];
    return domains[Math.floor(Math.random() * domains.length)];
}
