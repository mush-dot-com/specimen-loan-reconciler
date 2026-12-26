# specimen-loan-reconciler

[日本語](README.ja.md)

Compare expected loan IDs with return scans.

## Install and use

```sh
npm install https://github.com/mush-dot-com/specimen-loan-reconciler/archive/refs/tags/v0.1.0.tar.gz
```

```js
import { reconcile } from 'specimen-loan-reconciler';
console.log(reconcile(['A','B'],['A','A','C']));
```

Run once per box to expose misplaced items. Check missing, unexpected and repeated scans separately. This preview never updates inventory.

[TypeScript](index.d.ts) · [ESM](examples/basic.mjs)

## Development

Run from the repository root with Node.js. No build or external dependencies required.

```sh
npm test
node examples/basic.mjs
```

[MIT](LICENSE)
