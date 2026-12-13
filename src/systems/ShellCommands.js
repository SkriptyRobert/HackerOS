/**
 * Post-exploit shell, recon extras, loot listing.
 */
export default class ShellCommands {
    constructor(scene, ui, systems) {
        this.scene = scene;
        this.ui = ui;
        this.networkSim = systems.networkSim;
        this.loot = systems.loot;
        this.economy = systems.economy;
        this.factionSystem = systems.factionSystem;
        this.globalState = systems.globalState;
        this.reputation = systems.reputation;
        this.questTracker = systems.questTracker;
    }

    ls() {
        const host = this._requireShell();
        if (!host) return;
        this.ui.addLine(`[*] Listing ${host.hostname} filesystem`, '#ffff00');
        this.ui.addLine('    PATH                         SIZE    FLAGS', '#00aa00');
        host.files.forEach(file => {
            const flag = file.loot ? 'LOOT' : '    ';
            const line = `    ${file.path.padEnd(28)} ${String(file.size).padEnd(7)} ${flag}`;
            this.ui.addLine(line, file.loot ? '#ffcc00' : '#00ff00');
        });
        this.ui.addLine('[*] Use cat <path> or download <filename>', '#888888');
    }

    cat(args) {
        const host = this._requireShell();
        if (!host) return;
        if (!args) {
            this.ui.addLine('[USAGE] cat <path-or-name>', '#ff8800');
            return;
        }
        const file = this.networkSim.findFile(args);
        if (!file) {
            this.ui.addLine(`[!] File not found: ${args}`, '#ff4444');
            return;
        }
        if (file.requiresRoot && host.accessLevel < 2) {
            this.ui.addLine('[!] Permission denied. Need root (hashdump / better exploit).', '#ff4444');
            return;
        }
        this.ui.addLine(`--- ${file.path} ---`, '#00aa00');
        this.ui.addLine(file.content, '#00ff00');
        if (file.loot) {
            this.ui.addLine(`[*] Indexed loot: ${file.loot.name || file.name} (~${file.loot.value} cr)`, '#ffcc00');
        }
    }

    hashdump() {
        const host = this._requireShell(2);
        if (!host) return;
        const hashes = this.networkSim.dumpHashes();
        this.ui.addLine('[+] /etc/shadow extracted', '#00ff00');
        hashes.forEach(entry => {
            this.ui.addLine(`    ${entry.user}:${entry.hash}`, '#00ccff');
        });
        this.ui.addLine('[*] crack <hash> to recover a password offline.', '#888888');
        this._validateQuest('hashdump', '');
    }

    searchsploit(args) {
        const ip = (args || '').trim() || this.networkSim.connectedHost?.ip;
        if (!ip) {
            this.ui.addLine('[USAGE] searchsploit <ip>', '#ff8800');
            return;
        }
        const result = this.networkSim.listExploits(ip);
        if (!result.success) {
            this.ui.addLine(`[!] ${result.message}`, '#ff4444');
            return;
        }
        this.ui.addLine(`[*] Local exploit DB for ${result.hostname}`, '#ffff00');
        result.exploits.forEach(ex => {
            this.ui.addLine(`    ${ex.id}  ${ex.service.padEnd(12)} ${ex.name} -> ${ex.access}`, '#00ff00');
        });
        this.ui.addLine('[*] connect to the service port, then attack.', '#888888');
    }

    netmap() {
        const map = this.networkSim.getNetMap();
        if (!map) {
            this.ui.addLine('[!] No active network. Accept a contract or run probe.', '#ff4444');
            return;
        }
        this.ui.addLine(`=== NETMAP ${map.cidr} (${map.environment}) ===`, '#00ccff');
        this.ui.addLine(`    IDS:${map.hasIDS ? 'yes' : 'no'}  TRACE:${map.hasTrace ? 'yes' : 'no'}  ENC:${map.encrypted ? 'yes' : 'no'}`, '#888888');
        map.hosts.forEach(h => {
            const mark = h.connected ? '>' : ' ';
            const known = h.discovered ? h.hostname : '???';
            const ports = h.scanned ? h.portSummary : 'unscanned';
            this.ui.addLine(`${mark} ${h.ip.padEnd(16)} ${known.padEnd(28)} ${ports}`, h.connected ? '#ffff00' : '#00ff00');
        });
    }

    loot() {
        if (!this.loot) {
            this.ui.addLine('[!] Loot system offline.', '#ff4444');
            return;
        }
        const items = this.loot.getItems();
        if (items.length === 0) {
            this.ui.addLine('[i] Stash empty. Exfiltrate files with download.', '#888888');
            return;
        }
        this.ui.addLine(`=== LOOT STASH (${items.length}) value ${this.loot.getStashValue()} cr ===`, '#ffcc00');
        items.forEach(item => {
            this.ui.addLine(`    [${item.type}] ${item.name}  ${item.value}cr  (${item.source})`, '#00ff00');
        });
        this.ui.addLine('[*] Open Dark Market on the desktop to fence data.', '#888888');
    }

    probe(args) {
        if (this.questTracker.hasActiveQuest()) {
            this.ui.addLine('[i] Contract already owns this session. Use netmap.', '#888888');
            this.netmap();
            return;
        }
        const envArg = (args || 'corporate').trim().toLowerCase();
        const allowed = ['residential', 'corporate', 'government', 'datacenter', 'military'];
        const env = allowed.includes(envArg) ? envArg : 'corporate';
        const net = this.networkSim.generateNetwork(env, {});
        this.networkSim.freelanceMode = true;
        this.ui.addLine(`[+] Freelance probe spawned: ${net.subnetCIDR} (${env})`, '#00ff00');
        this.ui.addLine('[*] scan the CIDR, nmap hosts, connect, attack, loot.', '#888888');
        this.ui.addLine(`[*] Target rumor: a weak service is hiding in this subnet.`, '#00ccff');
    }

    _requireShell(minLevel = 1) {
        const info = this.networkSim.getConnectedHostInfo();
        if (!info) {
            this.ui.addLine('[!] Not connected. Use connect <ip> <port>.', '#ff4444');
            return null;
        }
        const host = this.networkSim.connectedHost;
        if (!host || (host.accessLevel || 0) < minLevel) {
            this.ui.addLine('[!] No shell. Exploit the service with attack first.', '#ff4444');
            return null;
        }
        return host;
    }

    _validateQuest(command, args) {
        if (this.scene._validateQuestStep) {
            const result = this.scene._validateQuestStep(command, args);
            this.scene._handleQuestResult(result);
        }
    }
}
