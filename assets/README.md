# UMA-LAB External Pixel-Art Assets (`public/assets/`)

以下のPNGファイルをこのディレクトリに配置すると、起動時に `PIXI.Assets.load` で自動読み込みされ、`NEAREST` 補間で描画されます。  
ファイルが存在しない項目は、自動的にコード生成の32bitドット絵にフォールバックします。

## 背景（`src/render/sceneConvStore.ts`）
- `bg_conv_store.png` : Stage 01 深夜のコンビニ前背景（推奨解像度：`384×216`）
- 任意Yソート小物（透過PNG・足元下端基準）：
  - `prop_streetlamp.png`
  - `prop_trash_bin.png`
  - `prop_vending_machine.png`

## ツチノコ（`src/render/tsuchinokoActor.ts`）
- 透過PNG・**足元中央アンカー（anchor: 0.5, 1.0）**・ソフトシャドウは別レイヤーで自動描画されます。
- `uma_tsuchinoko_idle.png`（これ1枚だけでも全ステートのベースとして適用可能）
- 任意ステート別差し替え：
  - `uma_tsuchinoko_walk.png`
  - `uma_tsuchinoko_snack.png`
  - `uma_tsuchinoko_phone.png`
  - `uma_tsuchinoko_startled.png`
  - `uma_tsuchinoko_hide.png`
