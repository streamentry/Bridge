import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import test from 'node:test';

test('the installed Astro checker can actually convert an Astro component', async () => {
  // Resolve through the checker so this also works when npm nests dependencies.
  const require = createRequire(import.meta.url);
  const checkerRequire = createRequire(require.resolve('@astrojs/check'));
  const serverRequire = createRequire(checkerRequire.resolve('@astrojs/language-server'));
  const converter = await import(pathToFileURL(serverRequire.resolve('@astrojs/astro2tsx')).href);
  assert.equal(typeof converter.convertToTsx, 'function', 'The WASM runtime must expose the conversion function, not only its export name.');
  assert.equal(typeof converter.AstroFrontmatterStatus, 'object');
  const result = converter.convertToTsx('---\nconst message: string = "Hello, Bridge";\n---\n<h1>{message}</h1>', { filename: 'fixture.astro' });
  assert.match(result.code, /const message: string/);
  assert.match(result.code, /<h1>\{message\}<\/h1>/);
});
