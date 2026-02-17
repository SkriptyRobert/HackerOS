/**
 * Fictional subnet templates for network simulation.
 * Used by NetworkSimulator to generate realistic-looking networks.
 */

// Hostname parts for procedural generation
const RESIDENTIAL_HOSTS = [
    'router', 'smart-tv', 'thermostat', 'camera', 'printer',
    'laptop', 'phone', 'tablet', 'nas-drive', 'game-console',
    'doorbell', 'speaker', 'vacuum', 'fridge', 'light-hub'
];

const CORPORATE_HOSTS = [
    'dc01', 'exchange-srv', 'file-srv', 'backup-srv', 'web-srv',
    'db-srv', 'print-srv', 'vpn-gw', 'fw-main', 'proxy-srv',
    'mail-relay', 'dns-int', 'ad-srv', 'monitor-srv', 'dev-srv',
    'finance-srv', 'hr-portal', 'erp-node', 'crm-app', 'ci-runner'
];

const GOVERNMENT_HOSTS = [
    'sec-gateway', 'classified-db', 'audit-srv', 'records-srv', 'comms-relay',
    'voter-db', 'intel-node', 'crypto-srv', 'archive-srv', 'badge-sys',
    'cctv-hub', 'secure-mail', 'firewall-dmz', 'honeypot-01', 'ids-sensor'
];

const MILITARY_HOSTS = [
    'cmd-control', 'radar-sys', 'sat-uplink', 'drone-ctrl', 'cipher-node',
    'logistics-db', 'personnel-srv', 'comms-enc', 'weapons-sys', 'nav-srv',
    'intel-feed', 'secure-term', 'bunker-mon', 'field-relay', 'sigint-proc'
];

// Domain suffixes per environment
const DOMAINS = {
    residential: ['.home', '.local', '.lan'],
    corporate: ['.corp.local', '.internal', '.megacorp.net', '.nexgen.io', '.vaultec.com'],
    government: ['.gov.fed', '.state.sec', '.agency.int', '.federal.net'],
    military: ['.mil.enc', '.defense.sec', '.tactical.net', '.ops.mil']
};

// Common services per port
const PORT_SERVICES = {
    21: { service: 'ftp', version: ['vsftpd 3.0', 'ProFTPD 1.3'] },
    22: { service: 'ssh', version: ['OpenSSH 7.4', 'OpenSSH 8.2', 'OpenSSH 9.0'] },
    23: { service: 'telnet', version: ['Linux telnetd'] },
    25: { service: 'smtp', version: ['Postfix', 'Exim 4.92'] },
    53: { service: 'dns', version: ['BIND 9.11', 'dnsmasq 2.80'] },
    80: { service: 'http', version: ['Apache 2.4', 'nginx 1.18', 'IIS 10.0'] },
    110: { service: 'pop3', version: ['Dovecot'] },
    143: { service: 'imap', version: ['Dovecot', 'Cyrus IMAP'] },
    443: { service: 'https', version: ['Apache 2.4 SSL', 'nginx 1.18 SSL'] },
    445: { service: 'smb', version: ['Samba 4.11', 'Windows SMB 3.0'] },
    554: { service: 'rtsp', version: ['RTSP Server 1.0', 'VLC RTSP 3.0'] },
    587: { service: 'smtp', version: ['Postfix STARTTLS', 'Exchange SMTP'] },
    993: { service: 'imaps', version: ['Dovecot SSL'] },
    1433: { service: 'mssql', version: ['MS SQL 2019', 'MS SQL 2017'] },
    3306: { service: 'mysql', version: ['MySQL 5.7', 'MySQL 8.0', 'MariaDB 10.5'] },
    3389: { service: 'rdp', version: ['MS Terminal Services'] },
    5000: { service: 'satcom', version: ['SATCOM v2.1', 'Ground Control 1.4'] },
    5432: { service: 'postgresql', version: ['PostgreSQL 13', 'PostgreSQL 14'] },
    5900: { service: 'vnc', version: ['RealVNC 6.0'] },
    6379: { service: 'redis', version: ['Redis 6.2', 'Redis 7.0'] },
    8080: { service: 'http-proxy', version: ['Squid 3.5', 'Apache Tomcat 9.0'] },
    8443: { service: 'https-alt', version: ['Tomcat SSL', 'Jenkins'] },
    27017: { service: 'mongodb', version: ['MongoDB 5.0', 'MongoDB 6.0'] }
};

// Subnet templates define what kind of hosts and services exist in each environment
export const SUBNET_TEMPLATES = {
    residential: {
        name: 'Residential Network',
        baseSubnet: '192.168',
        hostnames: RESIDENTIAL_HOSTS,
        domains: DOMAINS.residential,
        commonPorts: [22, 23, 80, 443, 5900, 8080],
        hostCount: { min: 5, max: 10 },
        difficulty: 1
    },
    corporate: {
        name: 'Corporate Network',
        baseSubnet: '10.0',
        hostnames: CORPORATE_HOSTS,
        domains: DOMAINS.corporate,
        commonPorts: [22, 25, 80, 443, 445, 1433, 3306, 3389, 8080, 8443],
        hostCount: { min: 8, max: 15 },
        difficulty: 2
    },
    government: {
        name: 'Government Network',
        baseSubnet: '172.16',
        hostnames: GOVERNMENT_HOSTS,
        domains: DOMAINS.government,
        commonPorts: [22, 25, 80, 443, 445, 554, 1433, 5432, 8443],
        hostCount: { min: 8, max: 12 },
        difficulty: 3
    },
    datacenter: {
        name: 'Datacenter Network',
        baseSubnet: '10.10',
        hostnames: CORPORATE_HOSTS,
        domains: DOMAINS.corporate,
        commonPorts: [22, 80, 443, 3306, 5432, 6379, 8080, 8443, 27017],
        hostCount: { min: 8, max: 15 },
        difficulty: 3
    },
    military: {
        name: 'Military Network',
        baseSubnet: '172.30',
        hostnames: MILITARY_HOSTS,
        domains: DOMAINS.military,
        commonPorts: [22, 443, 5000, 5432, 6379, 8080, 8443],
        hostCount: { min: 6, max: 10 },
        difficulty: 4
    }
};

export { PORT_SERVICES };
