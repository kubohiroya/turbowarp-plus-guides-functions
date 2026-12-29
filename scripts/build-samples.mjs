// SPDX-License-Identifier: MPL-2.0
// 会話の「補足」から Plus Editor で開く見本の作品を作る：npm run build:samples
// 機能拡張のブロックは、練習用スプライトに入れられないので、別の作品にしている。図（figures:blocks）もこの作品から描く。
import {createHash} from 'node:crypto';
import {mkdir, writeFile} from 'node:fs/promises';
import {strToU8, zipSync} from 'fflate';

const id = 'kubohiroyanamedfunctions', extension = 'https://cdn.jsdelivr.net/npm/@kubohiroya/turbowarp-named-functions@0.22.0/dist/turbowarp-named-functions.js';
const block = (opcode, parent, inputs = {}, fields = {}, more = {}) => ({opcode, next: null, parent, inputs,
    fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, Array.isArray(v) ? v : [v, null]])), shadow: false, topLevel: parent === null, ...more});
const text = value => [1, [10, value]];

const blank = strToU8('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>');
const assetId = createHash('md5').update(blank).digest('hex');
const costume = {name: 'blank', assetId, md5ext: assetId + '.svg', dataFormat: 'svg', bitmapResolution: 1, rotationCenterX: 1, rotationCenterY: 1};
const base = {variables: {}, lists: {}, broadcasts: {}, blocks: {}, comments: {}, currentCostume: 0, costumes: [costume], sounds: [], volume: 100};
export async function writeSample(file, name, {blocks, variables = {}}) {
    const project = {targets: [
        {...base, isStage: true, name: 'Stage', layerOrder: 0, tempo: 60, videoTransparency: 50, videoState: 'off', textToSpeechLanguage: null},
        {...base, isStage: false, name, variables, blocks, layerOrder: 1, visible: true, x: 0, y: 0, size: 100, direction: 90, draggable: false, rotationStyle: 'all around'}
    ], monitors: [], extensions: [id], extensionURLs: {[id]: extension}, meta: {semver: '3.0.0', vm: '0.2.0', agent: 'Pura and Moko / sample'}};
    await mkdir(new URL('./', file), {recursive: true});
    await writeFile(file, zipSync({'project.json': strToU8(JSON.stringify(project)), [costume.md5ext]: blank}, {mtime: new Date(1980, 0, 1)}));
}

// 名前のない関数を map に差し込む。言葉を含まないので、日英で同じ中身になる。
const op = name => id + '_' + name;
for (const folder of ['docs/', 'docs/en/']) await writeSample(new URL('../' + folder + 'samples/anonymous-function.sb3', import.meta.url), 'Sample', {blocks: {
    map: block(op('arrayWithFunction'), null, {LIST: text('[1,2,3]'), FUNCTION: [3, 'fn', 'menu']}, {METHOD: 'map'}, {x: 40, y: 60}),
    menu: block(op('menu_functionValues'), 'map', {}, {functionValues: ''}, {shadow: true}),
    fn: block(op('anonymousFunction'), 'map', {PARAMETERS: text('x'), SUBSTACK: [2, 'back']}),
    back: block(op('returnValue'), 'fn', {VALUE: [3, 'double', [10, '']]}),
    double: block('operator_multiply', 'back', {NUM1: [3, 'x', [4, '']], NUM2: [1, [4, '2']]}),
    x: block(op('functionArgument'), 'double', {PATH: text('x')})
}});
