# specimen-loan-reconciler

[English](README.md)

貸出予定の標本IDと返却時のスキャンを照合します。

## 導入と使用例

```sh
npm install https://github.com/mush-dot-com/specimen-loan-reconciler/archive/refs/tags/v0.1.0.tar.gz
```

```js
import { reconcile } from 'specimen-loan-reconciler';
console.log(reconcile(['A','B'],['A','A','C']));
```

箱別に実行すると誤返却を検出できます。未返却、予定外、再スキャンを分けて確認してください。在庫は更新しません。

[TypeScript](index.d.ts) · [ESM](examples/basic.mjs)

## 開発

Node.jsでリポジトリのルートから実行できます。外部依存やビルドは不要です。

```sh
npm test
node examples/basic.mjs
```

[MIT](LICENSE)
