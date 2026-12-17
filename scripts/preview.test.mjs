import assert from 'node:assert/strict';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {buildPreviewDocument} from '../src/lib/preview.ts';

for (const closingTag of ['</script>', '</ScRiPt >']) {
  test(`Markdown preserves ${closingTag} in fenced HTML`, () => {
    const source = [
      '```html',
      `<script>console.log("hello")${closingTag}`,
      '```',
      'After the example',
    ].join('\n');
    const html = buildPreviewDocument('markdown', source);
    // HTML ends the script even when the closing tag is inside a JS string.
    const [, script] = html.match(/<script>([\s\S]*?)<\/script\s*>/i);
    const root = {};
    runInNewContext(script, {
      document: {getElementById: () => root},
      marked: {setOptions() {}, parse: (markdown) => markdown},
    });
    assert.equal(root.innerHTML, source);
  });
}
