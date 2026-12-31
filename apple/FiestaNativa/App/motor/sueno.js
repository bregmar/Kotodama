// Matrices de la escena: solo se rehace lo que se movió.
// ---------- lo quieto duerme: una pieza sin moverse 24 cuadros no se vuelve a mirar hasta que el juego la toca ----------
var CUA=0,SUCIO=0,ESC=null,MOV=[],VISTAS=[],ALTAS=[],BAJAS=[];
(()=>{ const TH=THREE; let VMU=0;
const despierta=o=>{ if(!o._zz)return; o._zz=false;o._qt=0; const p=o.position,q=o.quaternion,s=o.scale,D=(v,k,x)=>Object.defineProperty(v,k,{value:x,writable:true,enumerable:true,configurable:true}); let a=p._d;D(p,'x',a[0]);D(p,'y',a[1]);D(p,'z',a[2]);a=q._d;D(q,'_x',a[0]);D(q,'_y',a[1]);D(q,'_z',a[2]);D(q,'_w',a[3]);a=s._d;D(s,'x',a[0]);D(s,'y',a[1]);D(s,'z',a[2]); sube(o) };
const sube=o=>{while(o&&o._qs){o._qs=false;o=o.parent}};
const trampa=(i,k)=>({configurable:true,enumerable:true,get(){return this._d[i]},set(v){if(v!==this._d[i]){despierta(this._ow);this[k]=v}}}), DV={x:trampa(0,'x'),y:trampa(1,'y'),z:trampa(2,'z')},DQ={_x:trampa(0,'_x'),_y:trampa(1,'_y'),_z:trampa(2,'_z'),_w:trampa(3,'_w')};
const oculto=(v,o,d)=>{Object.defineProperty(v,'_ow',{value:o,configurable:true,writable:true});Object.defineProperty(v,'_d',{value:d,configurable:true,writable:true})};
const duerme=o=>{ const p=o.position,q=o.quaternion,s=o.scale; oculto(p,o,[p.x,p.y,p.z]);oculto(q,o,[q._x,q._y,q._z,q._w]);oculto(s,o,[s.x,s.y,s.z]);Object.defineProperties(p,DV);Object.defineProperties(q,DQ);Object.defineProperties(s,DV);o._zz=true };
{ const O=TH.Object3D.prototype;
  // Quien trae su propia cuenta (un dado que se aplasta, una pelota que se estira) se rehace en cada cuadro y no duerme.
  const UM=O.updateMatrix; O._dm=false; Object.defineProperty(O,'updateMatrix',{configurable:true,get(){return UM},set(f){Object.defineProperty(this,'updateMatrix',{value:f,writable:true,enumerable:true,configurable:true});despierta(this);this._dm=true}});
  O._cm=O._cp=undefined;O._qs=O._zz=false;O._qt=0;O._pe=null;O._fi=null;O._vi=true;
  O.updateMatrixWorld=function(f){ if(this._dm){this.updateMatrix();this.matrixWorldNeedsUpdate=true}else if(!this._zz&&this.matrixAutoUpdate){const p=this.position,q=this.quaternion,s=this.scale,c=this._cm;if(c===undefined){this._cm=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z];this.updateMatrix()}else if(c[0]!==p.x||c[1]!==p.y||c[2]!==p.z||c[3]!==q._x||c[4]!==q._y||c[5]!==q._z||c[6]!==q._w||c[7]!==s.x||c[8]!==s.y||c[9]!==s.z){c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;this._qt=0;this.updateMatrix()}else if(++this._qt>24&&this._pe!==null&&!this.isCamera)duerme(this)}
    const P=this.parent; if(this._cp!==P){this._cp=P;this.matrixWorldNeedsUpdate=true} if(this.matrixWorldNeedsUpdate||f){if(P===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(P.matrixWorld,this.matrix);this._mv=this.kVers=++VMU;this._mp=P===null?0:P._mv;this.matrixWorldNeedsUpdate=false;f=true;if(this._fi!==null)MOV.push(this)}
    const h=this.children;let q=this._zz;for(let i=0;i<h.length;i++){const x=h[i];if(f||!x._qs){if(x.matrixWorldAutoUpdate!==false||f)x.updateMatrixWorld(f);if(!x._qs)q=false}} this._qs=q };
  // Preguntar dónde está una pieza solo rehace lo que cambió desde la última vez: ella o alguno de sus padres.
  const uw=O.updateWorldMatrix, alDia=o=>{ const P=o.parent; if(P!==null&&P.matrixWorldAutoUpdate!==false)alDia(P); let c=o._mv===0||o._mp!==(P===null?0:P._mv)||o._cp!==P||o.matrixWorldNeedsUpdate;
    if(o._dm){o.updateMatrix();c=true} else if(!o.matrixAutoUpdate)c=true; else if(!o._zz){const p=o.position,q=o.quaternion,s=o.scale,m=o._cm; if(m===undefined){o._cm=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z];o.updateMatrix();c=true} else if(m[0]!==p.x||m[1]!==p.y||m[2]!==p.z||m[3]!==q._x||m[4]!==q._y||m[5]!==q._z||m[6]!==q._w||m[7]!==s.x||m[8]!==s.y||m[9]!==s.z){m[0]=p.x;m[1]=p.y;m[2]=p.z;m[3]=q._x;m[4]=q._y;m[5]=q._z;m[6]=q._w;m[7]=s.x;m[8]=s.y;m[9]=s.z;o._qt=0;o.updateMatrix();c=true}}
    if(!c)return; if(P===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(P.matrixWorld,o.matrix); o._mv=o.kVers=++VMU;o._mp=P===null?0:P._mv; if(o._fi!==null)MOV.push(o) };
  O._mv=0;O._mp=-1;
  O.updateWorldMatrix=function(a,b){ if(a&&!b&&!this.isCamera&&!globalThis.SINDIA){alDia(this);return} const n=this.matrixWorldNeedsUpdate;uw.call(this,a,b);this._mv=this.kVers=++VMU;if(!n&&this._zz)this.matrixWorldNeedsUpdate=false;if(this._fi!==null)MOV.push(this)};
  Object.defineProperty(O,'visible',{configurable:true,enumerable:true,get(){return this._vi},set(v){v=!!v;if(v===this._vi)return;this._vi=v;if(this._pe!==null&&this._pe===ESC)VISTAS.push(this)}});
  for(const [k,v] of [['material','_ma'],['geometry','_ge']]){TH.Mesh.prototype[v]=undefined;Object.defineProperty(TH.Mesh.prototype,k,{configurable:true,enumerable:true,get(){return this[v]},set(x){if(x!==this[v]){this[v]=x;if(this._fi!==null)for(const f of this._fi)calienta(f,2)}}})}
  const ad=O.add,re=O.remove;O.add=function(e){const r=ad.apply(this,arguments);if(arguments.length===1&&e&&e.isObject3D){e._qs=false;sube(this);if(this._pe!==null&&this._pe===ESC)ALTAS.push(e)}return r};O.remove=function(e){if(arguments.length===1&&e&&e._pe!==null&&e.parent===this&&e._pe===ESC)BAJAS.push(e);return re.apply(this,arguments)};
}
})();
