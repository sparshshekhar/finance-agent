const google = (q: string) => `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss`;

export const FEEDS = [
	{ name: 'ET Markets', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms' },
	{ name: 'Livemint Markets', url: 'https://www.livemint.com/rss/markets' },
	{ name: 'RBI', url: 'https://rbi.org.in/pressreleases_rss.xml' },
	{ name: 'SEBI', url: 'https://www.sebi.gov.in/sebirss.xml' },
	{ name: 'Nifty and Sensex', url: google('Nifty Sensex') },
	{ name: 'US Fed', url: google('US Federal Reserve') },
	{ name: 'Crude oil', url: google('crude oil price') },
	{ name: 'Rupee', url: google('rupee dollar') },
];
