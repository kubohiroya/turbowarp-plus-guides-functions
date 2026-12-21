// SPDX-License-Identifier: MPL-2.0
import {SpriteBuilder, block, named, times, equals, when} from '../../scripts/talk-sprite-builder.ts';
import {starPractice} from '../../scripts/talk-star-practice.ts';
export function createPractice(unit: string, title: string) {
    if (!['inputs', 'effects', 'testing'].includes(unit)) return starPractice('functions', unit, title);
    const b = new SpriteBuilder('functions-' + unit, title);
    b.variable('料金'); b.variable('点数', 9); b.variable('確認結果', '未実行'); b.list('料金の記録');
    // Named blocks let lesson lines point at them: {block: call, input: count}.
    const fee = b.procedure('料金を計算する', ['個数', '単価'], [3, 120], [b.set('料金', named('multiply', times(b.argument('個数'), b.argument('単価')))),
        ...(unit === 'effects' ? [named('reset', b.set('点数', 0))] : [])], 500, 40, {definition: 'def', inputs: ['count', 'price']});
    b.stack([named('key', b.key('g')), b.set('点数', 9), named('call', fee(3, 120)), b.say(b.read('料金'))]);
    b.stack([named('tkey', b.key('t')), b.clear('料金の記録'), fee(0, 120), b.add('料金の記録', b.read('料金')),
        fee(1, 120), b.add('料金の記録', b.read('料金')), fee(3, 120), b.add('料金の記録', b.read('料金')),
        when(equals(b.read('料金'), 360), [b.set('確認結果', '最後の料金は360')], [b.set('確認結果', '最後の料金が不一致')])], 30, 290);
    b.note('Scratch標準の定義ブロックは値を返しません。この例では、このスプライトの変数「料金」に結果を書きます。Tの記録 [0,120,360] を期待値と一つずつ比べます。',
        {x: 500, y: 270, width: 360, height: 205});
    return {target: b.target, check: {key: 'g', variables: {'料金': 360, '点数': unit === 'effects' ? 0 : 9}}};
}
