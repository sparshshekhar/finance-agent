import { fetchNews } from './fetcher';
import { classify } from './classifier';

export default {
	async fetch(request, env) {
		if (new URL(request.url).pathname !== '/api/digest') {
			return new Response('Not found', { status: 404 });
		}
		const { results } = await env.DB.prepare(
			`SELECT c.importance, c.sentiment, c.sectors, a.title, c.why_it_matters, a.link
       FROM articles a JOIN classifications c ON c.article_id = a.id
       WHERE a.published_at >= ? ORDER BY a.published_at DESC LIMIT 80`,
		)
			.bind(new Date(Date.now() - (new Date().getUTCDay() === 1 ? 72 : 24) * 60 * 60 * 1000).toISOString())
			.all();
		const digest = await env.DB.prepare('SELECT digest_json FROM digests ORDER BY date DESC LIMIT 1').first<{ digest_json: string }>();
		return Response.json({ items: results, terms: digest ? JSON.parse(digest.digest_json).terms : [] });
	},
	async scheduled(event, env) {
		await fetchNews(env.DB);
		await classify(env);
	},
} satisfies ExportedHandler<Env>;
