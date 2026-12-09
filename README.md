# STRATIQ BOARD Free

育成年代をはじめ、サッカーやフットサルのコーチが選手に戦術を説明するための3D作戦盤です。たとえば8人制の練習前に、味方の立ち位置を変えながらパスコースを描き、受け手の目線で見直せます。

このリポジトリはSTRATIQ BOARDの無料モードを単独で起動できるようにしたものです。元のピッチ、選手駒、フォーメーション、ゾーン表示、描画処理を使い、起動画面と操作パネルを独立版用に組み直しています。アカウントやAPIキーは不要です。

![8人制の育成用ピッチに両チームを配置した作戦盤](docs/8v8.png)

## 起動

Node.js 22.13以降とnpmを使用します。

```sh
git clone https://github.com/YURIoffsider/stratiqboard-free.git
cd stratiqboard-free
npm ci
npm run dev
```

ターミナルに表示されたローカルURLを、WebGLが使えるブラウザで開いてください。初回の依存パッケージ取得にはインターネット接続が必要です。

## 作戦盤の使い方

1. **ピッチを選択**。11人制、8人制、ソサイチ、フットサル、ビーチサッカーに切り替えられます。自チームと相手チームのフォーメーションや色は個別に設定できます。
2. **駒を移動**。選手やボールを選び、ピッチ上の移動先をクリックします。背番号・名前・身長・向きは操作パネルで変更できます。
3. **戦術を描く**。矢印やペンを選んでピッチ上をドラッグします。色や太さを変えたり、図形や文字、3ゾーンや5レーンで注目する位置を示したりできます。
4. **視点を変える**。立体視点は背景をドラッグして回転、ホイールでズームします。選手を選んで「選手目線」に切り替えると、その位置からピッチを確認できます。「2画面」では同じ配置を別の視点から同時に見られます。

編集内容は開いているタブのメモリに保持されます。再読み込みすると初期配置に戻ります。

## ビルド

```sh
npm run build
npm run preview
```

ビルド時にTypeScriptの型を検査し、静的サイトを `dist/` に生成します。

## Project

STRATIQ BOARD Free is a standalone, browser-based 3D tactics board for soccer and futsal coaches, including coaches working with youth teams. It includes the original project’s pitch geometry, formation data, player pieces, and drawing tools. Coaches can demonstrate spacing, annotate a passing lane, and compare the overhead view with what a player sees from the pitch.

[STRATIQ BOARD 無料版の案内](https://stratiqboard.com/free)

## License

このリポジトリのソースコードは [MIT License](./LICENSE) で公開しています。各npmパッケージにはそれぞれのライセンスが適用されます。
