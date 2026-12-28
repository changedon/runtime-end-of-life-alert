// Reads .nvmrc and .python-version, asks changedon.com when each version reaches its end of life,
// and opens one issue per version when that day is WARN_DAYS away or less.
import fs from 'node:fs';

const API = 'https://changedon.com/api/v1/list_scheduled_changes';
const LABEL = 'end-of-life';
const DAY_MS = 86_400_000;
const RUNTIMES = [
	{ name: 'Node.js', file: '.nvmrc', source: 'fin-support-nodejs', cycle: /^v?(\d+)(\.|$)/ },
	{ name: 'Python', file: '.python-version', source: 'fin-support-python', cycle: /^(\d+\.\d+)(\.|$)/ }
];

const { WARN_DAYS = '180', GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_API_URL } = process.env;

function cycleOf({ file, cycle }) {
	const text = fs.readFileSync(file, 'utf8').trim();
	const found = cycle.exec(text);
	if (!found) throw new Error(`${file}: "${text}" is not a version number`);
	return found[1];
}

async function endOfLife(source, cycle) {
	const response = await fetch(`${API}?${new URLSearchParams({ source, from: '2000-01-01' })}`);
	const answer = await response.json();
	if (!response.ok || answer.error) throw new Error(`${source}: ${answer.error ?? `HTTP ${response.status}`}`);
	const row = answer.result.scheduled.find((r) => r.kind === 'end_of_life' && r.id === cycle);
	if (!row) throw new Error(`${source}: no end of life date for ${cycle}`);
	return row;
}

async function github(path, options = {}) {
	const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}${path}`, {
		...options,
		headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${GITHUB_TOKEN}` }
	});
	if (!response.ok) throw new Error(`GitHub answered ${response.status} on ${path}`);
	return response.json();
}

async function openIssue(title, body) {
	const existing = await github(`/issues?state=all&labels=${LABEL}&per_page=100`);
	if (existing.some((issue) => issue.title === title)) return console.log(`already reported: ${title}`);
	const issue = await github('/issues', { method: 'POST', body: JSON.stringify({ title, body, labels: [LABEL] }) });
	console.log(`issue opened: ${issue.html_url}`);
}

for (const runtime of RUNTIMES.filter(({ file }) => fs.existsSync(file))) {
	const cycle = cycleOf(runtime);
	const { date, page, date_change: moved } = await endOfLife(runtime.source, cycle);
	const days = Math.ceil((Date.parse(date) - Date.now()) / DAY_MS);
	const change = moved ? `The publisher changed this date${moved.before ? `, ${moved.before} before` : ''} (read on ${moved.read_on}): ${moved.url}` : '';
	console.log(`${runtime.name} ${cycle}: end of life on ${date} (${days} days)${change ? `. ${change}` : ''}`);
	if (days > Number(WARN_DAYS) || !GITHUB_TOKEN) continue;
	await openIssue(
		`${runtime.name} ${cycle}: end of life on ${date}`,
		`\`${runtime.file}\` asks for ${runtime.name} ${cycle}. It gets no security fix after ${date}.${change ? `\n\n${change}` : ''}\n\nDates of every version: ${page}`
	);
}
