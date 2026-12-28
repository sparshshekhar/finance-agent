import { XMLParser } from 'fast-xml-parser';
import { FEEDS } from './feeds';

const parser = new XMLParser({ processEntities: false });

const clean = (s: unknown) =>
	String(s ?? '')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/<[^>]*>/g, ' ')
		.replace(/&nbsp;/g, ' ')
		.replace(/&quot;/g, '"')
		.replace(/&#0?39;|&apos;/g, "'")
		.replace(/&amp;/g, '&')
		.replace(/\s+/g, ' ')
		.trim();

async function fingerprint(title: string) {
	const text = title
		.replace(/ - [^-]+$/, '')
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '');
	const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function fetchNews(db: D1Database) {
	const started = Date.now();
	const last = await db.prepare("SELECT value FROM meta WHERE key='last_run'").first<{ value: string }>();
	const dayAgo = started - 24 * 60 * 60 * 1000;
	const since = last ? Math.min(Number(last.value), dayAgo) : dayAgo;
	const insert = db.prepare(
		'INSERT OR IGNORE INTO articles (title, source, link, published_at, fingerprint, raw_summary) VALUES (?,?,?,?,?,?)',
	);

	for (const feed of FEEDS) {
		try {
			const res = await fetch(feed.url, {
				headers: { 'User-Agent': 'Mozilla/5.0 news-feeder' },
				signal: AbortSignal.timeout(10000),
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const items = [parser.parse(await res.text())?.rss?.channel?.item ?? []].flat().slice(0, 30);

			const rows = [];
			for (const item of items) {
				const title = clean(item.title);
				const date = Date.parse(String(item.pubDate).replace(/,/g, ''));
				if (!title || !(date >= since)) continue;
				rows.push(
					insert.bind(
						title,
						feed.name,
						clean(item.link),
						new Date(date).toISOString(),
						await fingerprint(title),
						clean(item.description).slice(0, 500),
					),
				);
			}
			const saved = rows.length ? (await db.batch(rows)).reduce((n, r) => n + r.meta.changes, 0) : 0;
			console.log(`${feed.name}: found ${items.length}, recent ${rows.length}, new ${saved}`);
		} catch (err) {
			console.log(`${feed.name}: FAILED - ${err}`);
		}
	}

	await db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('last_run', ?)").bind(String(started)).run();
}
