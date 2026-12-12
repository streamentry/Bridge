import results from '../../docs/model-evals/results.json';

export function GET() {
  return new Response(JSON.stringify(results, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
