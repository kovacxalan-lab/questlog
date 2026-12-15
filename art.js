// Small original sprites share a 12-pixel grid and the valley palette.
const colors={k:'#251942',p:'#8254dc',l:'#bd95ff',w:'#fff4dc',s:'#56409c',r:'#f14860',o:'#ff984a',y:'#ffdc62',b:'#825037',g:'#36af7d',t:'#83e7a9',a:'#55adeb',c:'#adeafa'}
const shapes={
 House:'.....kk...k./....krrk.ko./...kroorkko./..krooorrok./.kroooooorrk/krrrrrrrrrrk/.kywwyywwyk./.kyccyyccyk./.kyyykkyyyk./.kyykbbkyyk./.kyykbykyyk./.kkkkkkkkkk.',
 Tower:'.....yk...../....kyyk..../...kppplk.../..kplwwlpk../.kpsppppspk./kkkkkkkkkkkk/..klwkkwlk../..klwccwlk../..klwwwwlk../..klwkkwlk../..klkbbklk../.kkkkkkkkkk.',
 Mill:'.kwk...kk.../..kwk.kwwk../...kwkwwk.../...krokk..../..kwwkywk.../.kwwkrkkwk../..kkrrrrkkk./..kwwwwwwk../..kwkcckwk../..kwwkkwwk../..kwkbbkwk../..kkkkkkkk..',
 Chest:'..kkkkkkkk../.kyyyyyyyyk./kyoobbbbooyk/kyobbbbbb oyk/kkkkkkkkkkkk/kyyyywwyyyyk/kbbbb yybbbbk/kyoookkoooyk/kyobbbbbboyk/kyyyyyyyyyyk/kkkkkkkkkkkk',
 Crown:'.....kk...../k...kyyk...k/kyk.kyyk.kyk/kyykyyyykyyk/kyyyyyyyyyyk/.kyyyr ryyyk./.koyyyyyyok./.kkkkkkkkkk.',
 Cape:'....kkkk..../...kyaayk.../...kaaaask../..kcaaaas k../..kca a aask../.kcaaaaaask./.kcaaaaaask./kcaa aaaaassk/kaaaassssssk/kkkkkkkkkkkk',
 Staff:'.......kk.../......kllk../.....klwwlk./......kllk../.....kykk.../....kyk...../...kyk....../..kyk......./.kyk......../kyk.........',
 Gem:'...kkkkkk.../..kyywwyyk../.kywwyyyyyk./kywwyyyyyyyk/kyyyyyyyyyyk/.koyyyyyyok./..koyyyyok../...koyyok.../....kook..../.....kk.....',
 Hero:'....kkkk..../...klpplk.../..klpppplk../..kppkkppk../..kwwkkwwk../..kkkkkkkk../.krroooorrk./.kpplll lppk./.kwpllll pwk./..kbbbbbbk../..kppkkppk../..kkk..kkk..',
 Beast:'kk........kk/kgtk....ktgk/.kggkkkkggk./.kgtggggtgk./kggggggggggk/kggwkggkwggk/kg gwkggkwggk/.kggrrrrggk./.kgtggggtgk./kggttttttggk/kgggkkkkgggk/kkkk....kkkk',
 Die:'.kkkkkkkkkk./kwwwwwwwwwwk/k wkkwwwwkkwk/kwkkwwwwkkwk/kwwwwwwwwwwk/kwwwwkkwwwwk/kwwwwkkwwwwk/kwwwwwwwwwwk/kwkkwwwwkkwk/kwkkwwwwkkwk/kwwwwwwwwwwk/.kkkkkkkkkk.'
}
export function pixel(name,variant=0){
 const tint=['y','t','l','r','c','o'][variant%6]
 const swaps=name==='Gem'?{y:tint}:name==='Beast'?{g:['g','r','p'][variant%3],t:['t','o','l'][variant%3]}:variant?{y:'r',a:'g',l:'o'}:{}
 const body=shapes[name].replaceAll(' ','').split('/').map((line,y)=>[...line].map((c,x)=>colors[c]?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[swaps[c]||c]+'"/>':'').join('')).join('')
 return '<svg class="pixel '+name+'" aria-hidden="true" viewBox="0 0 12 12" shape-rendering="crispEdges">'+body+'</svg>'
}
export const item=i=>pixel(['Crown','Cape','Staff'][i%3],Math.floor(i/3))
export function hero(data){
 const slots=data.outfit||{}
 return '<div class="avatar">'+[1,-1,0,2].map(n=>n<0?pixel('Hero'):slots[n]!=null?item(slots[n]):'').join('')+'</div>'
}
