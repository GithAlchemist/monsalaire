import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { DOCS, originalPath } from '../../../library';

/**
 * The original PDFs of the legal library (sources/originals), served by the site at /sources/originals/<id>.pdf so
 * readers open them without going through GitHub. Archived web pages are not served (they would run another site's
 * HTML on this domain): their pages link to the address they were read at instead.
 */
const DIR = path.join(process.cwd(), 'sources', 'originals');

export function getStaticPaths() {
  return DOCS.filter((d) => originalPath(d) && fs.existsSync(path.join(DIR, `${d.id}.pdf`))).map((d) => ({ params: { file: `${d.id}.pdf` } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(fs.readFileSync(path.join(DIR, String(params.file))), { headers: { 'Content-Type': 'application/pdf' } });
