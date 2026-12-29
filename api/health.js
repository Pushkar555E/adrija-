export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (
    req.headers['sec-fetch-site'] === 'same-origin' &&
    req.headers.dnt !== '1' &&
    req.headers['sec-gpc'] !== '1' &&
    typeof req.body === 'string' &&
    /^(CLS|INP|LCP|error|unhandledrejection)=\d{1,5}$/.test(req.body)
  ) {
    console.log(JSON.stringify({ event: 'site-health', metric: req.body }));
  }
  res.status(204).end();
}
