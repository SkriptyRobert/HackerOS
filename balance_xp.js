const fs = require('fs');
const path = require('path');
const dir = path.join('c:/Users/Administrator/Documents/Phaser/TEST/src/data/quests');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
let modified = 0;

for (const f of files) {
    const file = path.join(dir, f);
    const content = fs.readFileSync(file, 'utf8');

    let newContent = content.replace(/difficulty:\s*(\d+).*?xpReward:\s*(\d+)/gs, (match, diff, oldXp) => {
        const d = parseInt(diff);
        let newXp = (d * 50) + 25;
        if (d === 1) newXp = 80;
        if (d === 2) newXp = 120;
        if (d === 3) newXp = 180;
        if (d === 4) newXp = 250;
        if (d >= 5) newXp = 350;

        return match.replace(/xpReward:\s*\d+/, `xpReward: ${newXp}`);
    });

    if (content !== newContent) {
        fs.writeFileSync(file, newContent, 'utf8');
        modified++;
        console.log(`Updated xpReward in ${f}`);
    }
}
console.log(`Finished processing. ${modified} files modified.`);
