// En tvOS solo hay cuatro plazas locales. Se conserva la clave de las
// versiones previas para seguir jugando con sus partidas y su colección.
const KEY='kotodama_v1';
const plazas=['j1','j2','j3','j4'];
K.order=()=>plazas.slice();
K.blankProfile=id=>({id,photo:'',kid:false,lang:'ja',stamps:[],fiesta:{},t:0});
K.defaultSettings=()=>({voice:'auto',ages:{},born:{},t:0});
K.load=()=>{
  let anterior;
  try{anterior=JSON.parse(localStorage.getItem(KEY));}catch(_){}
  const perfiles={};
  for(const id of plazas){
    perfiles[id]=Object.assign(K.blankProfile(id),anterior?.profiles?.[id],{id});
  }
  K.state={profiles:perfiles,current:plazas.includes(anterior?.current)?anterior.current:plazas[0],settings:Object.assign(K.defaultSettings(),anterior?.settings)};
};
K.cur=()=>K.state?.profiles?.[K.state.current];
// Los módulos de vestuario, mascotas y mapas comparten esta referencia.
// Los saldos de ediciones anteriores quedan intactos y sin uso.
K.fichas=p=>p.fiesta||(p.fiesta={});
