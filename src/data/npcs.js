/**
 * NPC Data – Characters in the HackerOS underground world.
 * Updated for Design 2.0: Factions, Avatars, Moods, Ideologies.
 */
export const NPC_DATA = {
    'z3r0c00l': {
        handle: 'z3r0c00l',
        realName: 'Unknown',
        role: 'Mentor / Recruiter',
        faction: 'underground',
        avatarSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#050505"/><path d="M20,95 Q50,10 80,95" stroke="#00ff00" stroke-width="4" fill="none"/><circle cx="50" cy="45" r="15" fill="#00aa00"/><path d="M40,45 L60,45" stroke="#050505" stroke-width="4"/></svg>',
        themeColor: '#00ff00', // Green
        mood: 'neutral',
        ideology: 'Start small, think big. Information wants to be free.',
        bio: 'Legendary hacker who\'s been around since the BBS days. Recruits new talent for the underground.',
        personality: 'calm, encouraging, uses old-school hacker slang',
        messages: {
            welcome: [
                'Welcome to the underground, kid. I\'ve been watching your work.',
                'The network always needs fresh blood. Show me what you\'ve got.',
                'First rule: leave no trace. Second rule: always scan before you hack.'
            ],
            questHint: [
                'Remember – scan the subnet FIRST. Then nmap. Then connect. THEN attack.',
                'Don\'t rush the chain. scan → nmap → connect → attack. Every time.',
                'A good hacker never skips reconnaissance. Trust the process.'
            ],
            questComplete: [
                'Clean work. You\'re learning fast.',
                'Not bad, rookie. Keep at it.',
                'The underground is talking about you. Good things.'
            ],
            idle: [
                'Stay sharp. The feds never sleep.',
                'New contracts drop regularly. Check DarkNet Contracts.',
                'If you need a refresher, type "help" in the terminal.'
            ]
        }
    },
    'ph4ntom': {
        handle: 'ph4ntom',
        realName: 'Unknown',
        role: 'Data Broker',
        faction: 'corporate',
        avatarSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#050505"/><rect x="25" y="45" width="50" height="60" fill="#aa00aa"/><polygon points="50,45 25,65 50,75 75,65" fill="#ff00ff"/><circle cx="50" cy="25" r="16" fill="#550055"/></svg>',
        themeColor: '#ff00ff', // Purple
        mood: 'neutral',
        ideology: 'Everything has a price. Loyalty is just a variable.',
        bio: 'Specializes in corporate espionage. Provides intel and buys stolen data.',
        personality: 'paranoid, professional, speaks in short sentences',
        messages: {
            welcome: [
                'I don\'t know you. But z3r0 vouched for you.',
                'I buy data. You steal data. Simple arrangement.'
            ],
            questHint: [
                'Corporate networks have honeypots. Watch out.',
                'Use whois on suspicious IPs before connecting.',
                'If a host looks too easy, it\'s probably a trap.'
            ],
            questComplete: [
                'Good delivery. Payment transferred.',
                'Clean extraction. I\'ll have more work soon.',
                'The client is happy. That means I\'m happy.'
            ],
            idle: [
                'Don\'t contact me unless you have something.',
                'New contracts available. Check your missions.',
                'Keep your heat low. I don\'t work with sloppy operators.'
            ]
        }
    },
    'n1ghtshade': {
        handle: 'n1ghtshade',
        realName: 'Unknown',
        role: 'Exploit Developer',
        faction: 'underground',
        avatarSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#050505"/><polygon points="50,10 90,90 10,90" fill="#aa0000"/><circle cx="50" cy="65" r="12" fill="#ff4444"/><path d="M35,45 L65,45" stroke="#050505" stroke-width="5"/></svg>',
        themeColor: '#ff4444', // Red
        mood: 'neutral',
        ideology: 'Burn it all down. Chaos is the only truth.',
        bio: 'Develops zero-day exploits. Runs a private tool shop on the DarkNet.',
        personality: 'aggressive, impatient, dark humor',
        messages: {
            welcome: [
                'Another script kiddie. Great. Try not to break anything.',
                'You want exploits? Money talks. Check the upgrade shop.'
            ],
            questHint: [
                'My tools don\'t work on patched systems. Find the VULNERABLE port.',
                'attack auto-detects the weak point if you\'re connected. Use it.',
                'Stop brute-forcing everything. Be surgical.'
            ],
            questComplete: [
                'You actually pulled it off. Color me impressed.',
                'Not terrible. Maybe you\'re not a total waste.',
                'That was... adequate. Don\'t let it go to your head.'
            ],
            idle: [
                'New zero-days in the shop. Upgrade your arsenal.',
                'The government is cracking down. Be careful out there.',
                'I heard MegaCorp patched their VPN. About time.'
            ]
        }
    },
    'sp3ctr3': {
        handle: 'sp3ctr3',
        realName: 'Unknown',
        role: 'Government Insider',
        faction: 'whistleblower',
        avatarSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#050505"/><path d="M10,50 Q50,10 90,50 Q50,90 10,50" fill="#0066aa"/><circle cx="50" cy="50" r="15" fill="#00ccff"/><circle cx="50" cy="50" r="5" fill="#050505"/></svg>',
        themeColor: '#00ccff', // Cyan
        mood: 'neutral',
        ideology: 'The truth must be revealed, no matter the cost.',
        bio: 'Claims to be a whistleblower. Provides access to government networks.',
        personality: 'nervous, secretive, idealistic',
        messages: {
            welcome: [
                'I can\'t talk long. They might be listening.',
                'I need someone with skills. Are you that person?'
            ],
            questHint: [
                'ALWAYS use vpn-connect before touching government networks.',
                'Government networks have IDS sensors. Keep your heat under control.',
                'Use anonymize + vpn-connect for maximum stealth on classified targets.'
            ],
            questComplete: [
                'The truth needs to come out. Thank you.',
                'This data will save lives. I promise.',
                'You\'ve done more than most people ever will.'
            ],
            idle: [
                'Be careful. They\'re watching everything.',
                'I may have something big coming. Stand by.',
                'Delete our conversation history. Just in case.'
            ]
        }
    },
    'gh0st': {
        handle: 'gh0st',
        realName: 'Unknown',
        role: 'Military Contact',
        faction: 'military',
        avatarSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#050505"/><rect x="25" y="25" width="50" height="50" fill="#aa6600"/><rect x="35" y="15" width="30" height="10" fill="#ffaa00"/><rect x="35" y="35" width="30" height="10" fill="#050505"/></svg>',
        themeColor: '#ffaa00', // Orange
        mood: 'neutral',
        ideology: 'Order through force. Control the network, control the war.',
        bio: 'Former military cyber division. Now sells access to classified networks.',
        personality: 'cold, efficient, military jargon',
        messages: {
            welcome: [
                'Operational. Awaiting your status.',
                'Mission parameters will be provided on acceptance. Copy?'
            ],
            questHint: [
                'Military targets require triple anonymization. No exceptions.',
                'Honeypots are guaranteed on mil-spec networks. Use whois to identify.',
                'Satellite uplinks run on non-standard ports. Scan everything.'
            ],
            questComplete: [
                'Mission accomplished. Payment routed through clean channels.',
                'Objective complete. Exfil confirmed.',
                'Outstanding performance. More missions available.'
            ],
            idle: [
                'Standing by for next op.',
                'New recon data available. Check missions.',
                'Maintain operational silence until further notice.'
            ]
        }
    }
};

/**
 * Map quest categories to NPC handles for auto-assignment.
 */
export const QUEST_NPC_MAP = {
    'sidejob': 'z3r0c00l',
    'network': 'z3r0c00l',
    'web': 'ph4ntom',
    'database': 'ph4ntom',
    'corporate': 'ph4ntom',
    'government': 'sp3ctr3',
    'military': 'gh0st'
};
