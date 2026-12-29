import fs from 'node:fs';
const count = JSON.parse(fs.readFileSync('js/credentials.json', 'utf8')).length;
fs.writeFileSync('content/count.json', JSON.stringify(count) + '\n');
