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

const text = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const tools = ['get_charts', 'get_game', 'get_contest', 'submit_game', 'update_game', 'check_review_status', 'set_game_price'];

test('every manifest and the bridge carry the version in package.json', () => {
  const version = read('package.json').version;
  for (const path of ['.claude-plugin/plugin.json', 'plugin.json', 'gemini-extension.json']) assert.equal(read(path).version, version, path);
  assert.ok(text('index.js').includes("const version = '" + version + "';"), 'index.js');
});

// OpenClaw asks for a one-line description under 160 characters; other agents accept the same line.
test('the publishing skill has agentskills frontmatter and a description short enough for OpenClaw', () => {
  assert.match(text('skills/relaycade-publish/SKILL.md'), /^---\nname: relaycade-publish\ndescription: .{40,159}\n---\n/);
});

test('the README and the skill name every tool the server offers, and GEMINI.md names update_game', () => {
  const readme = text('README.md'), skill = text('skills/relaycade-publish/SKILL.md');
  for (const tool of tools) {
    assert.ok(readme.includes('| `' + tool + '` |'), 'README tools table: ' + tool);
    assert.ok(skill.includes(tool), 'skill: ' + tool);
  }
  assert.ok(text('GEMINI.md').includes('update_game'), 'GEMINI.md');
});

// npx relaycade and relaycade/publish@v1 were held out of the skill until they existed. Both were released on
// 2026-12-28 (npm relaycade 1.0.0, tags v1 and v1.0.0), and the test below now expects them.
test('the skill keeps to tools every agent has', () => {
  const skill = text('skills/relaycade-publish/SKILL.md');
  for (const word of ['relaycade_submit', 'forge_export'])
    assert.ok(!skill.includes(word), word);
  assert.ok(skill.includes('never invent links'));
});

// The command (npm package relaycade) and the GitHub Action live in github.com/relaycade/publish.
test('the README and the skill name the CLI and the GitHub Action', () => {
  const readme = text('README.md'), skill = text('skills/relaycade-publish/SKILL.md');
  for (const [name, words] of [['README', readme], ['skill', skill]]) {
    assert.ok(words.includes('npx relaycade publish'), name + ': the command');
    assert.ok(words.includes('relaycade/publish@v1'), name + ': the Action');
    assert.ok(words.includes('https://github.com/relaycade/publish'), name + ': the repository');
  }
  assert.ok(readme.includes('https://www.npmjs.com/package/relaycade'));
  assert.ok(skill.includes('RELAYCADE_TOKEN') && skill.includes('--consent'));
});
