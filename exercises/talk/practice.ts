// SPDX-License-Identifier: MPL-2.0
import {SpriteBuilder, block, named, times, equals, when} from '@kubohiroya/turbowarp-plus-guides-template/src/talk-sprite-builder.mjs';
import {starPractice} from '@kubohiroya/turbowarp-plus-guides-template/src/talk-star-practice.mjs';
export function createPractice(unit: string, title: string) {
    if (!['inputs', 'effects', 'testing'].includes(unit)) return starPractice('functions', unit, title);
    const b = new SpriteBuilder('functions-' + unit, title);
    b.variable('料金'); b.variable('点数', 9); b.variable('確認結果', '未実行'); b.list('料金の記録');
    // Named blocks let lesson lines point at them: {block: call, input: count}.
    const reporter = unit !== 'inputs';
    const price = {...b.argument('単価'), numberShadow: unit === 'testing'};
    const product = named('multiply', times(b.argument('個数'), price));
    const fee = b.procedure('料金を計算する', ['個数', '単価'], [3, 120], [
        ...(unit === 'effects' ? [named('reset', b.set('点数', 0))] : []),
        reporter ? named('return', block('procedures_return', {VALUE: product})) : b.set('料金', product)
    ], 500, 40, {definition: 'def', inputs: ['count', 'price'], reporter});
    const calculate = (count: number, id?: string) => {
        const call = id ? named(id, fee(count, 120)) : fee(count, 120);
        return reporter ? b.set('料金', call) : call;
    };
    b.stack([named('key', b.key('g')), b.set('点数', 9), calculate(3, 'call'), b.say(b.read('料金'))]);
    b.stack([named('tkey', b.key('t')), b.clear('料金の記録'), calculate(0), b.add('料金の記録', b.read('料金')),
        calculate(1), b.add('料金の記録', b.read('料金')), calculate(3), b.add('料金の記録', b.read('料金')),
        when(equals(b.read('料金'), 360), [b.set('確認結果', '最後の料金は360')], [b.set('確認結果', '最後の料金が不一致')])], 30, 290);
    b.note(reporter
        ? 'Plus Editorでは、関数が返した値を呼び出し側で「料金」に入れられます。緑のチェックは純粋関数の印です。計算が正しいかは、Tの記録を期待値 0・120・360 と比べて確かめます。'
        : 'Scratch標準の定義ブロックは値を返しません。この例では、このスプライトの変数「料金」に結果を書きます。Tの記録 [0,120,360] を期待値と一つずつ比べます。',
        {x: 500, y: 270, width: 360, height: 205});
    return {target: b.target, check: {key: 'g', variables: {'料金': 360, '点数': unit === 'effects' ? 0 : 9}}};
}
