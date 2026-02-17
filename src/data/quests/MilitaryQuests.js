/**
 * Military Quest Definitions (Difficulty 7-8)
 * Detective-style with maximum stealth, guaranteed honeypots, and long chains.
 */
export const MILITARY_QUESTS = [
    {
        id: 'mil01',
        name: 'Satellite Uplink Hijack',
        category: 'military',
        difficulty: 7,
        briefing: 'Hijack a military satellite communication uplink. Intercept and download encrypted transmissions. The ground station network is on 10.0.x.x. Triple stealth required – honeypots everywhere.',
        reward: 3000,
        xpReward: 120,
        repReward: 25,
        detectionRisk: 60,
        requiredTools: ['nmap', 'metasploit', 'wireshark', 'crypter'],
        networkEnv: 'military',
        targetHint: { hostname: 'sat-uplink', vulnPort: 5000, vulnService: 'satcom' },
        generateTargets: () => ({}),
        steps: [
            { command: 'anonymize', description: 'Maximum anonymity required', validation: 'none' },
            { command: 'vpn-connect', description: 'Encrypted military-grade tunnel', validation: 'none' },
            { command: 'scan', description: 'Scan satellite ground station network', validation: 'subnet' },
            { command: 'whois', description: 'Identify the uplink controller', validation: 'any' },
            { command: 'nmap', description: 'Deep scan the uplink server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the ground control', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit ground control software', validation: 'any' },
            { command: 'sniff', description: 'Intercept satellite communications', validation: 'none' },
            { command: 'download', argsTemplate: 'sat-transmissions.enc', description: 'Exfiltrate intercepted data', validation: 'any' },
            { command: 'encrypt', description: 'Encrypt everything for delivery', validation: 'none' }
        ]
    },
    {
        id: 'mil02',
        name: 'Drone Control Override',
        category: 'military',
        difficulty: 8,
        briefing: 'Take temporary control of a military surveillance drone\'s video feed. This is the highest-paying contract on the DarkNet. The drone control server is on 192.168.x.x. Full kill-chain required.',
        reward: 4000,
        xpReward: 150,
        repReward: 30,
        detectionRisk: 70,
        requiredTools: ['nmap', 'metasploit', 'wireshark', 'rootkit', 'crypter'],
        networkEnv: 'military',
        targetHint: { hostname: 'drone-ctrl', vulnPort: 8080, vulnService: 'http' },
        generateTargets: () => ({}),
        steps: [
            { command: 'anonymize', description: 'Triple-layer anonymization', validation: 'none' },
            { command: 'vpn-connect', description: 'Multi-hop VPN chain', validation: 'none' },
            { command: 'scan', description: 'Locate drone control network', validation: 'subnet' },
            { command: 'lookup', description: 'Resolve drone controller hostname', validation: 'any' },
            { command: 'nmap', description: 'Port-scan the drone control server', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to drone control', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit control protocol vulnerability', validation: 'any' },
            { command: 'sniff', description: 'Capture live drone video feed', validation: 'none' },
            { command: 'implant', description: 'Install backdoor for persistent access', validation: 'any' },
            { command: 'download', argsTemplate: 'drone-footage.mp4', description: 'Download drone surveillance footage', validation: 'any' }
        ]
    },
    {
        id: 'mil03',
        name: 'AI Core Mainframe',
        category: 'military',
        difficulty: 8,
        briefing: 'The ultimate target: a military AI research mainframe. This will make you a legend on the DarkNet – or get you caught forever. The classified AI lab runs on 10.10.x.x. Every layer of defense applies.',
        reward: 5000,
        xpReward: 200,
        repReward: 35,
        detectionRisk: 75,
        requiredTools: ['nmap', 'metasploit', 'rootkit', 'crypter', 'john'],
        networkEnv: 'military',
        targetHint: { hostname: 'ai-core', vulnPort: 22, vulnService: 'ssh' },
        generateTargets: () => ({}),
        steps: [
            { command: 'anonymize', description: 'Maximum stealth mode', validation: 'none' },
            { command: 'vpn-connect', description: 'Triple-hop encrypted chain', validation: 'none' },
            { command: 'scan', description: 'Scan the classified AI lab network', validation: 'subnet' },
            { command: 'whois', description: 'Investigate potential honeypots', validation: 'any' },
            { command: 'nmap', description: 'Deep scan the AI mainframe', validation: 'target-ip' },
            { command: 'connect', description: 'Connect to the AI core server', validation: 'target-ip' },
            { command: 'exploit', description: 'Exploit perimeter defense layer', validation: 'any' },
            { command: 'crack', description: 'Crack encryption keys', validation: 'any' },
            { command: 'implant', description: 'Install persistent rootkit', validation: 'any' },
            { command: 'download', argsTemplate: 'ai-model-weights.tar.gz', description: 'Exfiltrate AI model data', validation: 'any' },
            { command: 'encrypt', description: 'Encrypt all evidence', validation: 'none' }
        ]
    }
];
