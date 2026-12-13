/**
 * NetworkCommands – Handles detective-style network investigation commands.
 * Separated from TerminalCommands to adhere to the 400 LOC rule.
 */
export default class NetworkCommands {
    /**
     * @param {Phaser.Scene} scene - Parent scene
     * @param {TerminalUI} ui - UI handler
     * @param {Object} systems - Game systems
     */
    constructor(scene, ui, systems) {
        this.scene = scene;
        this.ui = ui;
        this.networkSim = systems.networkSim;
        this.reputation = systems.reputation;
        this.questTracker = systems.questTracker;
        this.upgradeSystem = systems.upgrades;
    }

    /**
     * Scan a subnet to discover hosts.
     * Usage: scan 192.168.1.0/24
     */
    scan(args) {
        if (!args) {
            this.ui.addLine('[USAGE] scan <subnet-CIDR>', '#ff8800');
            this.ui.addLine('  Example: scan 192.168.1.0/24', '#888888');
            return;
        }

        const cidr = args.trim();

        // Validate format
        if (!cidr.includes('/')) {
            this.ui.addLine('[!] Invalid format. Use CIDR notation: scan 10.0.3.0/24', '#ff4444');
            return;
        }

        this.ui.addLine(`[*] Scanning subnet ${cidr}...`, '#ffff00');

        const duration = 6000;
        this.ui.showProcessing(duration, () => {
            const result = this.networkSim.scanSubnet(cidr);
            if (!result || !result.success) {
                this.ui.addLine(`[!] ${result ? result.message : 'No active network to scan.'}`, '#ff4444');
                return;
            }

            this.ui.addLine(`[+] Scan complete. ${result.hostsFound} hosts discovered:`, '#00ff00');

            // Apply network upgrade scan range filter
            const scanRange = this.upgradeSystem ? this.upgradeSystem.getNetworkScanRange() : 1.0;
            const visibleCount = Math.max(2, Math.ceil(result.hosts.length * scanRange));

            // Guarantee target is always discoverable to prevent soft-locks at low scan range
            let hostsCopy = [...result.hosts];
            const targetIp = this.networkSim.activeNetwork?.targetHost?.ip;
            if (targetIp) {
                const targetIndex = hostsCopy.findIndex(h => h.ip === targetIp);
                if (targetIndex >= visibleCount) {
                    const swapIdx = Math.floor(Math.random() * visibleCount);
                    [hostsCopy[targetIndex], hostsCopy[swapIdx]] = [hostsCopy[swapIdx], hostsCopy[targetIndex]];
                }
            }

            const visibleHosts = hostsCopy.slice(0, visibleCount);
            const hiddenCount = result.hosts.length - visibleCount;

            this.ui.addLine('', '#000000');
            this.ui.addLine('    IP ADDRESS         HOSTNAME                  STATUS', '#00aa00');
            this.ui.addLine('    ─────────────────  ────────────────────────  ──────', '#333333');

            visibleHosts.forEach(h => {
                const ip = h.ip.padEnd(17);
                const hostname = h.hostname.padEnd(26);
                this.ui.addLine(`    ${ip} ${hostname} ${h.status}`, '#00ff00');
            });

            if (hiddenCount > 0) {
                this.ui.addLine(`    ... ${hiddenCount} more hosts hidden (upgrade Network Card)`, '#ff8800');
            }

            this.ui.addLine('', '#000000');
            this.ui.addLine('[*] Use "nmap <ip>" to scan ports on a specific host.', '#888888');

            this._addHeat(3);
            this._validateQuest('scan', cidr);
        });
    }

    /**
     * Detailed nmap scan on a single IP (overrides the basic nmap).
     * Returns ports, services, and versions.
     */
    nmapDetective(args) {
        if (!args) {
            this.ui.addLine('[USAGE] nmap <target-ip>', '#ff8800');
            return;
        }

        const ip = args.trim();
        this.ui.addLine(`[*] Starting Nmap scan on ${ip}...`, '#ffff00');

        const duration = 5000;
        this.ui.showProcessing(duration, () => {
            // Try detective network scan first
            if (this.networkSim.activeNetwork) {
                const result = this.networkSim.nmapHost(ip);

                if (result && result.success) {
                    this.ui.addLine(`[+] Nmap scan report for ${ip} (${result.hostname})`, '#00ff00');
                    this.ui.addLine(`[+] Host is up. OS: ${result.os}`, '#00ff00');
                    this.ui.addLine('', '#000000');
                    this.ui.addLine('    PORT      STATE   SERVICE          VERSION', '#00aa00');
                    this.ui.addLine('    ────────  ──────  ───────────────  ──────────────', '#333333');

                    result.ports.forEach(p => {
                        const port = `${p.port}/tcp`.padEnd(10);
                        const state = p.state.padEnd(8);
                        const service = p.service.padEnd(17);
                        const vulnTag = p.vulnerable && p.exploit ? `  [${p.exploit.id}]` : '';
                        this.ui.addLine(`    ${port}${state}${service}${p.version}${vulnTag}`, p.vulnerable ? '#ffcc00' : '#00ff00');
                    });

                    this.ui.addLine('', '#000000');

                    if (result.isHoneypot) {
                        // Don't tell the player directly, but add extra heat
                        this._addHeat(8);
                    }

                    this._addHeat(2);
                    this._validateQuest('nmap', ip);
                    return;
                } else if (result) {
                    this.ui.addLine(`[!] ${result.message}`, '#ff4444');
                    return;
                }
            }

            // Fallback to basic nmap (for non-detective quests)
            this._basicNmap(ip);
        });
    }

    _basicNmap(ip) {
        const ports = [
            { port: '22', service: 'ssh' },
            { port: '80', service: 'http' },
            { port: '443', service: 'https' }
        ];
        this.ui.addLine(`[+] Host is up (${(Math.random() * 0.01 + 0.001).toFixed(3)}s latency)`, '#00ff00');
        this.ui.addLine(`[+] PORT     STATE  SERVICE`, '#00ff00');
        ports.forEach(p => {
            this.ui.addLine(`[+] ${p.port}/tcp  open   ${p.service}`, '#00ff00');
        });
        this.ui.addLine(`[*] Scan complete. ${ports.length} open ports found.`, '#00ff00');
        this._addHeat(2);
        this._validateQuest('nmap', ip);
    }

    /**
     * Connect to a specific host and port.
     * Usage: connect 192.168.1.45 21
     */
    connect(args) {
        if (!args) {
            this.ui.addLine('[USAGE] connect <ip-address> <port>', '#ff8800');
            return;
        }

        const parts = args.trim().split(/\s+/);
        if (parts.length < 2) {
            this.ui.addLine('[USAGE] connect <ip-address> <port>', '#ff8800');
            this.ui.addLine('  Example: connect 192.168.1.45 22', '#888888');
            return;
        }

        const ip = parts[0];
        const port = parts[1];

        this.ui.addLine(`[*] Connecting to ${ip}:${port}...`, '#ffff00');

        const duration = 3000;
        this.ui.showProcessing(duration, () => {
            const result = this.networkSim.connectToHost(ip, port);

            if (!result.success) {
                this.ui.addLine(`[!] ${result.message}`, '#ff4444');
                return;
            }

            this.ui.addLine(`[+] Connected to ${result.hostname} (${result.ip}) on port ${result.port}`, '#00ff00');

            if (result.isHoneypot) {
                // Honeypot trap!
                this.ui.addLine(`[+] Connection established. System appears normal.`, '#00ff00');
                this._addHeat(15);
            } else if (result.isTarget) {
                this.ui.addLine(`[+] Connection stable. Ready for further operations.`, '#00ff00');
            } else {
                this.ui.addLine(`[+] Connection established.`, '#00ff00');
            }

            this._validateQuest('connect', `${ip} ${port}`);
        });
    }

    /**
     * Resolve a hostname to IP.
     * Usage: lookup finance-srv
     */
    lookup(args) {
        if (!args) {
            this.ui.addLine('[USAGE] lookup <hostname-fragment>', '#ff8800');
            return;
        }

        const query = args.trim();
        this.ui.addLine(`[*] DNS lookup for "${query}"...`, '#ffff00');

        const duration = 2000;
        this.ui.showProcessing(duration, () => {
            const result = this.networkSim.lookupHostname(query);

            if (!result || !result.success) {
                this.ui.addLine(`[!] ${result ? result.message : 'No active network.'}`, '#ff4444');
                return;
            }

            this.ui.addLine(`[+] DNS records found:`, '#00ff00');
            result.results.forEach(r => {
                this.ui.addLine(`    ${r.hostname} → ${r.ip}`, '#00ff00');
            });

            this._validateQuest('lookup', query);
        });
    }

    /**
     * Get WHOIS info for an IP.
     * Usage: whois 10.0.3.12
     */
    whois(args) {
        if (!args) {
            this.ui.addLine('[USAGE] whois <ip-address>', '#ff8800');
            return;
        }

        const ip = args.trim();
        this.ui.addLine(`[*] WHOIS lookup for ${ip}...`, '#ffff00');

        const duration = 2500;
        this.ui.showProcessing(duration, () => {
            const result = this.networkSim.whoisLookup(ip);

            if (!result || !result.success) {
                this.ui.addLine(`[!] ${result ? result.message : 'No data available.'}`, '#ff4444');
                return;
            }

            this.ui.addLine(`[+] WHOIS Information:`, '#00ff00');
            this.ui.addLine(`    IP:          ${result.ip}`, '#00ff00');
            this.ui.addLine(`    Hostname:    ${result.hostname}`, '#00ff00');
            this.ui.addLine(`    OS:          ${result.os}`, '#00ff00');
            this.ui.addLine(`    Network:     ${result.network}`, '#00ff00');
            this.ui.addLine(`    Environment: ${result.environment}`, '#00ccff');

            this._validateQuest('whois', ip);
        });
    }

    /**
     * Attack the currently connected host and port.
     * Usage: attack
     */
    attack(args) {
        const hostInfo = this.networkSim.getConnectedHostInfo();
        if (!hostInfo || !hostInfo.connectedPort) {
            this.ui.addLine('[!] Not connected to a specific service. Use "connect <ip> <port>" first.', '#ff4444');
            return;
        }

        if (args && args.trim()) {
            this.ui.addLine('[!] "attack" no longer takes arguments. It attacks the port you are connected to.', '#ff8800');
            return;
        }

        const host = hostInfo;
        const targetPort = host.connectedPort;

        this.ui.addLine(`[*] Attacking ${host.ip}:${targetPort.port} (${targetPort.service})...`, '#ffff00');

        const duration = 8000;
        this.ui.showProcessing(duration, () => {
            if (host.isHoneypot) {
                this.ui.addLine('', '#000000');
                this.ui.addLine('  ╔══════════════════════════════════════╗', '#ff0000');
                this.ui.addLine('  ║   ⚠  HONEYPOT DETECTED!  ⚠          ║', '#ff0000');
                this.ui.addLine('  ║   Trace initiated on your IP!       ║', '#ff0000');
                this.ui.addLine('  ║   Connection terminated.             ║', '#ff0000');
                this.ui.addLine('  ╚══════════════════════════════════════╝', '#ff0000');
                this._addHeat(35);
                this.networkSim.connectedHost = null;
                return;
            }

            if (targetPort.vulnerable) {
                const exploit = targetPort.exploit;
                const access = exploit && exploit.access === 'root' ? 2 : 1;
                this.networkSim.grantAccess(access);
                this.ui.addLine('', '#000000');
                this.ui.addLine(`[+] === EXPLOIT SUCCESSFUL ===`, '#00ff00');
                if (exploit) {
                    this.ui.addLine(`[+] Module: ${exploit.id}  ${exploit.name}`, '#00ccff');
                }
                this.ui.addLine(`[+] Service: ${targetPort.service} (port ${targetPort.port})`, '#00ff00');
                this.ui.addLine(`[+] Host: ${host.hostname} (${host.ip})`, '#00ff00');
                this.ui.addLine(`[+] Access: ${access >= 2 ? 'ROOT SHELL' : 'USER SHELL'}`, '#00ff00');
                this.ui.addLine('[*] ls / cat / download / hashdump are live.', '#888888');
                this.ui.addLine('', '#000000');
                this._addHeat(exploit ? exploit.heat : 8);
                this._validateQuest('attack', `${targetPort.port} ${targetPort.service}`);
            } else {
                this.ui.addLine(`[!] Attack failed. ${targetPort.service} on port ${targetPort.port} is patched.`, '#ff8800');
                // Hint at the vulnerable port
                const vulnPort = host.ports.find(p => p.vulnerable);
                if (vulnPort) {
                    this.ui.addLine(`[*] Try targeting a different service. Nmap results may reveal weaknesses.`, '#888888');
                }
                this._addHeat(5);
            }
        });
    }

    /**
     * Disconnect from the current host.
     * Usage: disconnect
     */
    disconnect() {
        if (!this.networkSim.connectedHost) {
            this.reputation.coolHeat(8);
            this.ui.addLine('[OK] Dropped idle link. Heat cooled.', '#00ffff');
            return;
        }
        const host = this.networkSim.connectedHost;
        this.networkSim.connectedHost = null;
        this.networkSim.connectedPort = null;
        this.reputation.coolHeat(10);
        this.ui.addLine(`[+] Disconnected from ${host.hostname} (${host.ip})`, '#00ff00');
        this.ui.addLine('[*] Session closed. Heat cooled.', '#888888');
        this._validateQuest('disconnect', '');
    }

    _validateQuest(command, args) {
        const result = this.scene._validateQuestStep(command, args);
        this.scene._handleQuestResult(result);
    }

    _addHeat(baseHeat) {
        const mult = this.upgradeSystem ? this.upgradeSystem.getHeatMultiplier() : 1.0;
        const actual = Math.max(1, Math.ceil(baseHeat * mult));
        this.reputation.addHeat(actual);
    }
}
