const rename=(t,to)=>{for(const b of Object.values(t.blocks))if(b.mutation?.proccode)b.mutation.proccode=b.mutation.proccode.replace(t.say('星を並べる'),t.say(to))};
export const settings={columns:1};
export const results={
 'functions-role':{'practice-3':{expect:{"表示した数":3},caption:'呼び出しを3に変えた後：星は三つ',alt:'呼び出しの一つ目の値が3に変わり、赤い枠で囲まれている。ステージには星が三つ並ぶ。',show:['表示した数'],stage:true,
  edit(t){t.set('call','count',3);return [{script:'key'}]},do:[['key','g'],['wait',900],['snap','Gを実行した後']]}},
 'functions-inputs':{'practice-3':{expect:{"料金":120},caption:'個数を1に変えた後：料金は120',alt:'呼び出しの一つ目の値が1に変わり、赤い枠で囲まれている。料金は120。',show:['料金'],
  edit(t){t.set('call','count',1);return [{script:'key'}]},do:[['key','g'],['wait',300],['snap','Gを実行した後']]}},
 'functions-cohesion':{'practice-1':{expect:{"表示した数":5},caption:'個数5・間隔60で並んだ星',alt:'ステージに、五つの星が同じ間隔で横に並ぶ。',show:['表示した数'],stage:true,do:[['key','g'],['wait',900],['snap','間隔60']]},
  'practice-2':{expect:{"表示した数":5},caption:'間隔を40に変えた後：数は同じで、間が狭い',alt:'呼び出しの二つ目の値が40に変わり、赤い枠で囲まれている。ステージの五つの星は、間が狭くなっている。',show:['表示した数'],stage:true,
  edit(t){t.set('call','gap',40);return [{script:'key'}]},do:[['key','g'],['wait',900],['snap','間隔40']]}},
 'functions-effects':{'practice-3':{expect:{"料金":360,"点数":9},pure:['def','call'],caption:'定義と呼び出しに緑のチェック。料金は360、点数は9',alt:'定義には個数×単価を返すブロックだけが残り、定義とGの呼び出しに緑のチェックが付く。料金は360、点数は9。',show:['料金','点数'],
  edit(t){t.remove('reset');return [{script:'def'},{script:'key'}]},do:[['key','g'],['wait',300],['snap','Gを実行した後']]}},
 'functions-testing':{'practice-3':{expect:{"料金の記録":[0,100,300]},pure:['def'],caption:'緑のチェックは付いたまま。料金は0・100・300で二つが不一致',alt:'定義の掛け算の一方が100に変わり、赤い枠で囲まれている。料金の記録は0、100、300。',show:['料金の記録','確認結果'],
  edit(t){t.blocks.multiply.inputs.NUM2=[1,[4,'100']];t.mark('multiply');return [{script:'def'}]},do:[['key','t'],['wait',300],['snap','Tを実行した後']]}},
 'functions-refactor':{'practice-3':{expect:{"表示した数":5},caption:'名前を変えても、星の数と並び方は同じ',alt:'呼び出しの名前が「星を横一列に並べる」に変わり、赤い枠で囲まれている。ステージには五つの星が並ぶ。',show:['表示した数'],stage:true,
  edit(t){rename(t,'星を横一列に並べる');t.mark('call');return [{script:'key'}]},do:[['key','g'],['wait',900],['snap','Gを実行した後']]}},
};
