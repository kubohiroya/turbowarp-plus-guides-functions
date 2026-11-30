import type {Figure} from '../scripts/visual.ts';

export const figures = {
  "role": {title: "名前を呼ぶ", type: "flow",
    cards: [["G キー", "押されたら始める"], ["星を並べる (5) (60)", "「個数」「間隔」を渡す"], ["「星を並べる」の定義", "受け取った値で実行"]]},
  "inputs": {title: "材料と結果", type: "flow",
    cards: [["個数 3・単価 120", "二つの引数"], ["3 × 120", "料金を計算"], ["戻り値 360", "次の計算にも使える"]]},
  "cohesion": {title: "使う場所と中身", type: "flow",
    cards: [["呼び出し", "星を並べる"], ["定義の前半", "座標と間隔を決める"], ["定義の後半", "星を順に表示"]]},
  "effects": {title: "計算から表示まで", type: "flow",
    cards: [["3 と 120", "計算の材料"], ["料金 360", "計算だけで求める"], ["「360」と言う", "画面の表示が変わる"]]},
  "testing": {title: "境目から試す", type: "compare",
    cards: [["個数 0", "期待する料金 0"], ["個数 1", "期待する料金 120"], ["個数 3", "期待する料金 360"]]},
  "refactor": {title: "前後で同じ動きか", type: "flow",
    cards: [["変更の前", "G で星が 5 個"], ["処理を整理", "同じ処理に名前を付ける"], ["変更の後", "G で星が 5 個"]]},
} satisfies Record<string, Figure>;
