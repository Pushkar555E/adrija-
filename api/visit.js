export default function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') return response.status(405).end();
  if (
    request.headers['sec-fetch-site'] !== 'same-origin' ||
    request.headers.dnt === '1' ||
    request.headers['sec-gpc'] === '1'
  )
    return response.status(204).end();
  const page = request.body;
  if (
    typeof page === 'string' &&
    /^(home|index|about|blog|journey|skills|projects|contact|badges|active-checker|notes|recruiter|lab|case-[a-z]+)$/.test(
      page,
    )
  ) {
    console.log(JSON.stringify({ event: 'pageview', page }));
  }
  return response.status(204).end();
}
