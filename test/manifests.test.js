import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));

test('every install manifest points at the Relaycade server', () => {
  assert.equal(read('gemini-extension.json').mcpServers.relaycade.httpUrl, 'https://relaycade.com/mcp');
  assert.equal(read('.mcp.json').mcpServers.relaycade.url, 'https://relaycade.com/mcp/account');
  assert.equal(read('mcp.json').mcpServers.relaycade.url, 'https://relaycade.com/mcp');
  for (const path of ['.claude-plugin/plugin.json', 'plugin.json']) assert.equal(read(path).name, 'relaycade', path);
  for (const path of ['.claude-plugin/marketplace.json', '.agents/plugins/marketplace.json'])
    assert.deepEqual(read(path).plugins.map(p => [p.name, p.source]), [['relaycade', './']], path);
});

test('the publishing skill has agentskills frontmatter', () => {
  const skill = readFileSync(new URL('../skills/relaycade-publish/SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /^---\nname: relaycade-publish\ndescription: .{40,1024}\n---\n/);
});
