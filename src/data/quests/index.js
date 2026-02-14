import { SIDE_JOBS } from './SideJobs.js';
import { NETWORK_QUESTS } from './NetworkQuests.js';
import { WEB_QUESTS } from './WebQuests.js';
import { DATABASE_QUESTS } from './DatabaseQuests.js';
import { CORPORATE_QUESTS } from './CorporateQuests.js';
import { GOVERNMENT_QUESTS } from './GovernmentQuests.js';
import { MILITARY_QUESTS } from './MilitaryQuests.js';

export const QUEST_DEFINITIONS = [
    ...SIDE_JOBS,
    ...NETWORK_QUESTS,
    ...WEB_QUESTS,
    ...DATABASE_QUESTS,
    ...CORPORATE_QUESTS,
    ...GOVERNMENT_QUESTS,
    ...MILITARY_QUESTS
];
