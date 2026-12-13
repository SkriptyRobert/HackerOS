import { SUBNET_TEMPLATES, PORT_SERVICES } from '../data/subnets.js';
import { pickExploitForService } from '../data/exploits.js';

/**
 * NetworkSimulator – generates fictional network environments for detective-style quests.
 * Creates subnets with multiple hosts, each with ports, services, and vulnerability flags.
 */
export default class NetworkSimulator {
    constructor() {
        this.activeNetwork = null;  // Currently generated subnet
        this.connectedHost = null;  // Host the player is currently connected to
        this.connectedPort = null;  // Specific port the player is connected to
        this.scannedHosts = [];     // IPs the player has discovered via scan
        this.nmappedHosts = {};     // IP -> port scan results
        this.freelanceMode = false;
        this.dumpedHashes = [];
    }

    /**
     * Generate a new network for a quest.
     * @param {string} environment - 'residential' | 'corporate' | 'government' | 'military'
     * @param {Object} targetHint - { hostname?, ipFragment?, service?, port? }
     * @returns {Object} The generated network with target info
     */
    generateNetwork(environment, targetHint = {}) {
        const template = SUBNET_TEMPLATES[environment] || SUBNET_TEMPLATES.residential;

        // Generate the subnet prefix (e.g., 192.168.1)
        const thirdOctet = Math.floor(Math.random() * 254) + 1;
        const subnetPrefix = `${template.baseSubnet}.${thirdOctet}`;

        // Determine host count
        const hostCount = this._randomBetween(template.hostCount.min, template.hostCount.max);

        // Pick a random domain suffix
        const domain = template.domains[Math.floor(Math.random() * template.domains.length)];

        // Shuffle hostnames and pick a subset
        const shuffled = [...template.hostnames].sort(() => Math.random() - 0.5);
        const selectedHostnames = shuffled.slice(0, hostCount);

        // Generate unique IPs (avoid .1 which is usually the gateway)
        // Optimization: Create a pool of available octets to prevent infinite loops
        const availableOctets = [];
        for (let k = 2; k <= 254; k++) availableOctets.push(k);

        // Shuffle the octets (Fisher-Yates)
        for (let k = availableOctets.length - 1; k > 0; k--) {
            const j = Math.floor(Math.random() * (k + 1));
            [availableOctets[k], availableOctets[j]] = [availableOctets[j], availableOctets[k]];
        }

        const hosts = [];
        // Cap hostCount to available IPs to be safe
        const actualHostCount = Math.min(hostCount, availableOctets.length);

        for (let i = 0; i < actualHostCount; i++) {
            const lastOctet = availableOctets[i];

            const ip = `${subnetPrefix}.${lastOctet}`;
            // If we run out of unique hostnames, append a number
            const hostnameBase = selectedHostnames[i % selectedHostnames.length];
            const hostname = `${hostnameBase}${domain}`;

            // Generate ports for this host
            const portCount = this._randomBetween(2, 5);
            const availablePorts = [...new Set(template.commonPorts)].sort(() => Math.random() - 0.5);
            const hostPorts = availablePorts.slice(0, portCount).map(port => {
                const portInfo = PORT_SERVICES[port];
                const version = portInfo.version[Math.floor(Math.random() * portInfo.version.length)];
                return {
                    port,
                    service: portInfo.service,
                    version,
                    vulnerable: false,
                    exploit: null
                };
            }).sort((a, b) => a.port - b.port);

            hosts.push({
                ip,
                hostname,
                ports: hostPorts,
                os: this._randomOS(environment),
                isTarget: false,
                isHoneypot: false,
                accessLevel: 0,
                files: []
            });
        }

        // Designate one host as the target
        const targetIndex = Math.floor(Math.random() * hosts.length);
        const targetHost = hosts[targetIndex];
        targetHost.isTarget = true;

        // Apply target hints to make the target identifiable
        if (targetHint.hostname) {
            targetHost.hostname = `${targetHint.hostname}${domain}`;
        }

        // Ensure the hinted vulnerable port/service exists on the target
        if (targetHint.vulnPort) {
            const hintPortNum = parseInt(targetHint.vulnPort, 10);
            let existingPort = targetHost.ports.find(p => parseInt(p.port, 10) === hintPortNum);
            if (!existingPort) {
                // Add the hinted port if it doesn't exist
                const portInfo = PORT_SERVICES[targetHint.vulnPort] || PORT_SERVICES[hintPortNum.toString()];
                existingPort = {
                    port: hintPortNum,
                    service: targetHint.vulnService || (portInfo ? portInfo.service : 'unknown'),
                    version: portInfo ? portInfo.version[Math.floor(Math.random() * portInfo.version.length)] : '1.0',
                    vulnerable: true,
                    exploit: null
                };
                targetHost.ports.push(existingPort);
            } else {
                existingPort.vulnerable = true;
                if (targetHint.vulnService) existingPort.service = targetHint.vulnService;
                existingPort.exploit = pickExploitForService(existingPort.service);
            }

            // Deduplicate ports by port number (keep vulnerable/hint entry)
            const seen = new Map();
            for (const p of targetHost.ports) {
                const key = parseInt(p.port, 10);
                p.port = key; // normalize to number
                if (!seen.has(key) || p.vulnerable) {
                    seen.set(key, p);
                }
            }
            targetHost.ports = [...seen.values()].sort((a, b) => a.port - b.port);
        } else if (targetHost.ports.length > 0) {
            const vuln = targetHost.ports[Math.floor(Math.random() * targetHost.ports.length)];
            vuln.vulnerable = true;
            vuln.exploit = pickExploitForService(vuln.service);
        }

        // Optionally add a honeypot (difficulty 3+)
        if (template.difficulty >= 3 && hosts.length > 3) {
            const honeypotCandidates = hosts.filter((h, i) => i !== targetIndex && !h.isHoneypot);
            if (honeypotCandidates.length > 0) {
                honeypotCandidates[Math.floor(Math.random() * honeypotCandidates.length)].isHoneypot = true;
            }
        }

        // Network Personality Traits (Design 2.0)
        const traits = {
            hasIDS: environment === 'government' || environment === 'military' || (environment === 'corporate' && Math.random() > 0.5),
            isEncrypted: environment === 'military' || (environment === 'corporate' && Math.random() > 0.7),
            isAirGapped: environment === 'military' && Math.random() > 0.8,
            hasTrace: environment === 'government' || environment === 'military'
        };

        this.activeNetwork = {
            environment,
            subnetPrefix,
            subnetCIDR: `${subnetPrefix}.0/24`,
            domain,
            hosts,
            targetHost,
            difficulty: template.difficulty,
            traits // Store traits
        };

        this.scannedHosts = [];
        this.nmappedHosts = {};
            this.connectedHost = null;
        this.connectedPort = null;
        this.dumpedHashes = [];

        hosts.forEach(h => {
            h.files = this._generateFiles(h, environment, template.difficulty);
            h.ports.forEach(p => {
                if (p.vulnerable && !p.exploit) {
                    p.exploit = pickExploitForService(p.service);
                }
            });
        });

        return this.activeNetwork;
    }

    /**
     * Simulate a subnet scan. Returns discovered hosts (IP + hostname).
     */
    scanSubnet(subnetCIDR) {
        if (!this.activeNetwork) return null;

        // Allow scanning if the CIDR matches
        const inputPrefix = subnetCIDR.replace('.0/24', '').replace('/24', '');
        if (inputPrefix !== this.activeNetwork.subnetPrefix) {
            return { success: false, message: `No hosts found on ${subnetCIDR}.` };
        }

        // "Discover" all hosts
        this.scannedHosts = this.activeNetwork.hosts.map(h => ({
            ip: h.ip,
            hostname: h.hostname,
            status: 'up'
        }));

        return {
            success: true,
            subnet: this.activeNetwork.subnetCIDR,
            hostsFound: this.scannedHosts.length,
            hosts: this.scannedHosts
        };
    }

    /**
     * Perform a detailed port scan on a specific IP.
     */
    nmapHost(ip) {
        if (!this.activeNetwork) return null;

        const host = this.activeNetwork.hosts.find(h => h.ip === ip);
        if (!host) {
            return { success: false, message: `Host ${ip} not found or unreachable.` };
        }

        // Check if host was discovered via scan first
        const discovered = this.scannedHosts.find(h => h.ip === ip);
        if (!discovered) {
            return { success: false, message: `Host ${ip} unknown. Run a subnet scan first.` };
        }

        const result = {
            success: true,
            ip: host.ip,
            hostname: host.hostname,
            os: host.os,
            ports: host.ports.map(p => ({
                port: p.port,
                service: p.service,
                version: p.version,
                state: 'open',
                vulnerable: !!p.vulnerable,
                exploit: p.exploit
            })),
            isHoneypot: host.isHoneypot
        };

        this.nmappedHosts[ip] = result;
        return result;
    }

    /**
     * Connect to a host on a specific port.
     */
    connectToHost(ip, port) {
        if (!this.activeNetwork) return { success: false, message: 'No active network.' };

        const host = this.activeNetwork.hosts.find(h => h.ip === ip);
        if (!host) return { success: false, message: `Host ${ip} not found.` };

        if (port) {
            const portNum = parseInt(port, 10);
            const portInfo = host.ports.find(p => parseInt(p.port, 10) === portNum);
            if (!portInfo) {
                return { success: false, message: `Port ${port} is not open on ${ip}.` };
            }
            this.connectedPort = portInfo;
        } else {
            return { success: false, message: `A target port is required (e.g., connect ${ip} 21).` };
        }

        this.connectedHost = host;
        return {
            success: true,
            ip: host.ip,
            hostname: host.hostname,
            port: this.connectedPort.port,
            service: this.connectedPort.service,
            isTarget: host.isTarget,
            isHoneypot: host.isHoneypot,
            accessLevel: host.accessLevel || 0
        };
    }

    /**
     * Resolve a hostname to an IP.
     */
    lookupHostname(hostname) {
        if (!this.activeNetwork) return null;

        const normalizedQuery = hostname.toLowerCase();
        const matches = this.activeNetwork.hosts.filter(h =>
            h.hostname.toLowerCase().includes(normalizedQuery)
        );

        if (matches.length === 0) {
            return { success: false, message: `No DNS records found for "${hostname}".` };
        }

        return {
            success: true,
            results: matches.map(h => ({ hostname: h.hostname, ip: h.ip }))
        };
    }

    /**
     * Get WHOIS info for an IP.
     */
    whoisLookup(ip) {
        if (!this.activeNetwork) return null;

        const host = this.activeNetwork.hosts.find(h => h.ip === ip);
        if (!host) return { success: false, message: `No WHOIS data for ${ip}.` };

        return {
            success: true,
            ip,
            hostname: host.hostname,
            os: host.os,
            network: this.activeNetwork.subnetCIDR,
            environment: this.activeNetwork.environment
        };
    }

    /**
     * Check if the player is connected to the target host.
     */
    isConnectedToTarget() {
        return this.connectedHost && this.connectedHost.isTarget;
    }

    /**
     * Check if the player is connected to a honeypot.
     */
    isConnectedToHoneypot() {
        return this.connectedHost && this.connectedHost.isHoneypot;
    }

    /**
     * Get the vulnerable port on the current host.
     */
    getVulnerablePort() {
        if (!this.connectedHost) return null;
        return this.connectedHost.ports.find(p => p.vulnerable);
    }

    /**
     * Get info about the currently connected host (for auto-targeting commands).
     */
    getConnectedHostInfo() {
        if (!this.connectedHost) return null;
        return {
            ip: this.connectedHost.ip,
            hostname: this.connectedHost.hostname,
            os: this.connectedHost.os,
            ports: this.connectedHost.ports,
            connectedPort: this.connectedPort,
            isTarget: this.connectedHost.isTarget,
            isHoneypot: this.connectedHost.isHoneypot
        };
    }

    /**
     * Check if a host has been nmap-scanned.
     */
    hasBeenNmapped(ip) {
        return !!this.nmappedHosts[ip];
    }

    /**
     * Check if the current network has an active IDS.
     * @returns {boolean}
     */
    hasIDS() {
        return this.activeNetwork?.traits?.hasIDS || false;
    }

    /**
     * Check if the current network has strong encryption (requires key/crack).
     * @returns {boolean}
     */
    isEncrypted() {
        return this.activeNetwork?.traits?.isEncrypted || false;
    }

    /**
     * Check if the current network has an active trace (increases heat faster).
     * @returns {boolean}
     */
    hasTrace() {
        return this.activeNetwork?.traits?.hasTrace || false;
    }

    /**
     * Reset state (when quest ends).
     */
    grantAccess(level) {
        if (!this.connectedHost) return 0;
        const next = Math.max(this.connectedHost.accessLevel || 0, level);
        this.connectedHost.accessLevel = next;
        return next;
    }

    findFile(query) {
        if (!this.connectedHost || !this.connectedHost.files) return null;
        const q = String(query).toLowerCase();
        return this.connectedHost.files.find(f =>
            f.path.toLowerCase() === q ||
            f.name.toLowerCase() === q ||
            f.path.toLowerCase().endsWith('/' + q)
        ) || null;
    }

    dumpHashes() {
        if (!this.connectedHost) return [];
        const users = ['root', 'admin', 'svc_backup'];
        this.dumpedHashes = users.map(user => ({
            user,
            hash: `hkos$${user}$${this.connectedHost.ip.replace(/\./g, '')}`
        }));
        return this.dumpedHashes;
    }

    listExploits(ip) {
        if (!this.activeNetwork) return { success: false, message: 'No active network.' };
        const host = this.activeNetwork.hosts.find(h => h.ip === ip);
        if (!host) return { success: false, message: `Host ${ip} not found.` };
        if (!this.nmappedHosts[ip]) {
            return { success: false, message: `Host ${ip} unknown. nmap it first.` };
        }
        const exploits = host.ports.filter(p => p.exploit).map(p => ({
            ...p.exploit,
            port: p.port
        }));
        if (exploits.length === 0) {
            const vuln = host.ports.find(p => p.vulnerable);
            if (vuln) {
                vuln.exploit = pickExploitForService(vuln.service);
                exploits.push({ ...vuln.exploit, port: vuln.port });
            }
        }
        return { success: true, hostname: host.hostname, exploits };
    }

    getNetMap() {
        if (!this.activeNetwork) return null;
        return {
            cidr: this.activeNetwork.subnetCIDR,
            environment: this.activeNetwork.environment,
            hasIDS: this.hasIDS(),
            hasTrace: this.hasTrace(),
            encrypted: this.isEncrypted(),
            hosts: this.activeNetwork.hosts.map(h => {
                const discovered = this.scannedHosts.some(s => s.ip === h.ip);
                const scanned = !!this.nmappedHosts[h.ip];
                return {
                    ip: h.ip,
                    hostname: discovered ? h.hostname : '???',
                    discovered,
                    scanned,
                    connected: this.connectedHost && this.connectedHost.ip === h.ip,
                    portSummary: scanned ? h.ports.map(p => p.port).join(',') : ''
                };
            })
        };
    }

    _generateFiles(host, env, difficulty) {
        const files = [
            {
                name: 'motd',
                path: '/etc/motd',
                size: 240,
                content: `Welcome to ${host.hostname} (${host.os})`,
                loot: null,
                requiresRoot: false
            }
        ];

        const value = (base) => base + difficulty * 18 + (host.isTarget ? 40 : 0);

        files.push({
            name: 'notes.txt',
            path: '/home/user/notes.txt',
            size: 1200,
            content: host.isTarget
                ? `ops log: patch delayed. backup on nas. wallet in /root.`
                : `printer jam. leave default creds until monday.`,
            loot: { type: 'intel', value: value(12), name: `${host.hostname} notes` },
            requiresRoot: false
        });

        if (host.isTarget) {
            const envLoot = {
                residential: { name: 'family-docs.zip', path: '/home/user/docs.zip', type: 'personal', content: 'tax forms + saved wifi PSK' },
                corporate: { name: 'payroll.csv', path: '/opt/hr/payroll.csv', type: 'database', content: 'employee salaries, routing numbers' },
                government: { name: 'clearance.db', path: '/var/secure/clearance.db', type: 'classified', content: 'personnel clearance roster' },
                datacenter: { name: 'tenant-keys.json', path: '/var/lib/cloud/keys.json', type: 'creds', content: 'customer API keys' },
                military: { name: 'op-order.bin', path: '/opt/cmd/op-order.bin', type: 'classified', content: 'redacted movement table' }
            };
            const pack = envLoot[env] || envLoot.corporate;
            files.push({
                name: pack.name,
                path: pack.path,
                size: 48000 + difficulty * 1000,
                content: pack.content,
                loot: { type: pack.type, value: value(70), name: pack.name },
                requiresRoot: false
            });
            files.push({
                name: 'wallet.dat',
                path: '/root/wallet.dat',
                size: 8192,
                content: 'cold wallet shard -- fence on the market',
                loot: { type: 'crypto', value: value(110), name: `${host.hostname} wallet` },
                requiresRoot: true
            });
            files.push({
                name: 'shadow',
                path: '/etc/shadow',
                size: 4096,
                content: 'root:hkos$hash: see hashdump',
                loot: { type: 'hashes', value: value(30), name: `${host.hostname} shadow` },
                requiresRoot: true
            });
        }

        return files;
    }

    reset() {
        this.activeNetwork = null;
        this.connectedHost = null;
        this.connectedPort = null;
        this.scannedHosts = [];
        this.nmappedHosts = {};
        this.freelanceMode = false;
        this.dumpedHashes = [];
    }

    // --- Helpers ---

    _randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    _randomOS(env) {
        const osMap = {
            residential: ['Linux 4.15', 'Android 11', 'Windows 10', 'macOS 12', 'OpenWRT'],
            corporate: ['Windows Server 2019', 'Ubuntu 20.04 LTS', 'CentOS 8', 'Windows 10 Pro'],
            government: ['RHEL 8', 'Windows Server 2022', 'SELinux Hardened', 'FreeBSD 13'],
            military: ['Classified OS', 'Hardened Linux', 'MIL-SPEC RTOS', 'Air-gapped System']
        };
        const options = osMap[env] || osMap.residential;
        return options[Math.floor(Math.random() * options.length)];
    }

    serialize() {
        return {
            activeNetwork: this.activeNetwork,
            connectedHost: this.connectedHost ? this.connectedHost.ip : null,
            connectedPortNumber: this.connectedPort ? this.connectedPort.port : null,
            scannedHosts: this.scannedHosts,
            nmappedHosts: this.nmappedHosts,
            freelanceMode: this.freelanceMode,
            dumpedHashes: this.dumpedHashes
        };
    }

    deserialize(data) {
        if (!data) return;
        this.activeNetwork = data.activeNetwork || null;
        this.scannedHosts = data.scannedHosts || [];
        this.nmappedHosts = data.nmappedHosts || {};
        this.freelanceMode = !!data.freelanceMode;
        this.dumpedHashes = data.dumpedHashes || [];

        // Reconnect to host if applicable
        if (data.connectedHost && this.activeNetwork) {
            this.connectedHost = this.activeNetwork.hosts.find(h => h.ip === data.connectedHost) || null;
            if (this.connectedHost && data.connectedPortNumber) {
                this.connectedPort = this.connectedHost.ports.find(p => p.port === data.connectedPortNumber) || null;
            }
        }
    }
}
