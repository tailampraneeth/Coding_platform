import fs from 'fs';

const sqlFilePath = 'e:/compiler/schema.sql';
let content = fs.readFileSync(sqlFilePath, 'utf-8');

const mapping = {
  'p1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001': '01a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9001',
  'p2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002': '02a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9002',
  'p3a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003': '03a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9003',
  'c1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010': '11a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9010',
  'c2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9020': '12a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9020',
  's1a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9031': '21a6b0c1-3e4c-4c6e-8d8a-9f5b08ce9031',
  's2a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9032': '22a6b0c2-3e4c-4c6e-8d8a-9f5b08ce9032',
  's3a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9033': '23a6b0c3-3e4c-4c6e-8d8a-9f5b08ce9033'
};

for (const [key, value] of Object.entries(mapping)) {
  const regex = new RegExp(key, 'g');
  content = content.replace(regex, value);
}

fs.writeFileSync(sqlFilePath, content, 'utf-8');
console.log("✅ Successfully formatted all seeded UUID identifiers in schema.sql!");
