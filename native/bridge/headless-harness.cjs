const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../alpha2/index.html'),'utf8');
const parts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi)].map(x=>x[1]);
const noop=()=>{};
const bag=new Map();
const make=()=>{
  const obj={style:{setProperty:noop,removeProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},dataset:{},children:[],hidden:false,clientWidth:1440,clientHeight:900,width:1440,height:900,offsetWidth:1440,offsetHeight:900,innerHTML:'',textContent:'',value:'',checked:false,addEventListener:noop,removeEventListener:noop,setAttribute:noop,getAttribute:()=>null,removeAttribute:noop,appendChild:noop,append:noop,remove:noop,replaceChildren:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,right:1440,bottom:900,width:1440,height:900}),closest:()=>null,focus:noop,blur:noop,scrollIntoView:noop,insertAdjacentHTML:noop,contains:()=>false,cloneNode:()=>make(),getContext:()=>ctx};
  return obj;
};
const ctx=new Proxy({canvas:{width:1440,height:900},measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createPattern:()=>null,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})},{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
const doc={getElementById:id=>{if(!bag.has(id))bag.set(id,make());return bag.get(id)},querySelector:()=>make(),querySelectorAll:()=>[],createElement:()=>make(),createElementNS:()=>make(),body:make(),head:make(),documentElement:make(),addEventListener:noop,removeEventListener:noop,activeElement:null,visibilityState:'visible',hidden:false,fonts:{ready:Promise.resolve(),check:()=>true}};
const store=new Map();
const context={console,document:doc,navigator:{language:'fr',userAgent:'Test',hardwareConcurrency:4},location:{href:'file:///index.html',protocol:'file:',pathname:'/index.html',search:'',hash:''},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},performance,Date,Math,URL,URLSearchParams,TextEncoder,TextDecoder,atob,btoa,Image:class {constructor(){this.width=1440;this.height=900;this.complete=false}set src(v){this._src=v}get src(){return this._src}},Path2D:class{moveTo(){}lineTo(){}closePath(){}},ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame:noop,cancelAnimationFrame:noop,setTimeout:()=>0,clearTimeout:noop,setInterval:()=>0,clearInterval:noop,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),getComputedStyle:()=>({getPropertyValue:()=>'',display:'block'}),devicePixelRatio:1,innerWidth:2560,innerHeight:1440,screen:{width:2560,height:1440},fetch:()=>Promise.reject(Error('offline')),HTMLCanvasElement:class{},HTMLElement:class{},Blob,AbortController,window:null};
context.window=context;context.self=context;context.globalThis=context;
vm.createContext(context);
try{vm.runInContext(require('./native-spectrum.cjs').patch(require('./native-navigation.cjs').patch(require('./native-damage.cjs').patch(parts[3]))),context,{filename:'alpha2-index-main.js',timeout:15000});}catch(e){console.error(String(e.stack).slice(0,2000));process.exit(1)}
console.log('ENGINE LOADED',vm.runInContext('typeof FE + " " + typeof S + " " + typeof newGame',context));
module.exports={context,run:(s)=>vm.runInContext(s,context,{timeout:15000})};
