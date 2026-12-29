// Traduce los sombreadores propios del juego (GLSL de three.js) a Metal. Cada programa queda como una struct: uniformes, varyings y funciones son miembros.
var GLSL=(()=>{ const N={float:1,vec2:2,vec3:3,vec4:4,int:1,bool:1}, sw=n=>['','x','xy','xyz','xyzw'][n];
  const limpia=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  const prep=(s,D)=>{ const o=[],p=[];for(const l of s.split('\n')){const t=l.trim();let m;const on=p.every(x=>x);if(m=t.match(/^#ifdef\s+(\w+)/))p.push(m[1] in D);else if(m=t.match(/^#ifndef\s+(\w+)/))p.push(!(m[1] in D));else if(m=t.match(/^#if\s+(.*)/)){let v=false;try{v=!!Function('return '+m[1].replace(/defined\s*\(?\s*(\w+)\s*\)?/g,(a,k)=>k in D).replace(/\b[A-Za-z_]\w*\b/g,k=>/^(true|false)$/.test(k)?k:k in D?D[k]||1:0))()}catch(e){}p.push(v)}else if(/^#else/.test(t))p.push(!p.pop());else if(/^#endif/.test(t))p.pop();else if(on)o.push(l)}return o.join('\n') };
  const TROZOS={common:'',fog_pars_vertex:'varying float vFogDepth;',fog_vertex:'vFogDepth = -mvPosition.z;',fog_pars_fragment:'varying float vFogDepth;',tonemapping_fragment:'',colorspace_fragment:'',fog_fragment:'gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor_, smoothstep(fogNear_, fogFar_, vFogDepth));',begin_vertex:'vec3 transformed = position;',project_vertex:'vec4 mvPosition = vec4(transformed, 1.); mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;'};
  const cuerpo=(s)=>{ // de GLSL a MSL
    s=s.replace(/\bprecision\s+\w+\s+\w+\s*;/g,'').replace(/\b(lowp|mediump|highp)\b/g,'').replace(/\bvec([234])\b/g,'float$1').replace(/\bivec([234])\b/g,'int$1').replace(/\bbvec([234])\b/g,'bool$1').replace(/\bmat([234])\b/g,'float$1x$1').replace(/\bdFdx\b/g,'dfdx').replace(/\bdFdy\b/g,'dfdy').replace(/\binversesqrt\b/g,'rsqrt').replace(/\bmod\s*\(/g,'mod_(').replace(/\bfloat3x3\s*\(\s*(\w+)\s*\)/g,'m3_($1)').replace(/\batan\s*\(/g,'atan_(').replace(/\bdiscard\b/g,'discard_fragment()').replace(/\bradians\s*\(/g,'radians_(').replace(/\b(texture2D|texture2DLodEXT|textureLod|texture)\s*\(\s*(\w+)\s*,/g,(a,f,t)=>`tex_(${t}, ${t}_s,`);
    return s.replace(/(\b[\w]+\s+[\w]+\s*)\(([^()]*)\)(\s*\{)/g,(a,h,p,f)=>/^(return|else)/.test(h.trim())?a:h+'('+p.replace(/\b(inout|out)\s+(\w+)\s+/g,'thread $2 &').replace(/\bin\s+/g,'')+')'+f) };
  const parte=(src,def,vert)=>{ let s=limpia(src);s=s.replace(/#include\s*<(\w+)>/g,(a,k)=>TROZOS[k]!==undefined?TROZOS[k]:'');s=limpia(prep(s,def)); const D=[],uni=[],vary=[],attr=[];
    s=s.replace(/^\s*#define\s+(\w+)(\([^)]*\))?[ \t]*(.*)$/gm,(a,k,p,v)=>{D.push([k,p||'',v]);return ''}).replace(/^\s*#(extension|version)[^\n]*$/gm,'');
    const dec=(re,to)=>{s=s.replace(re,(a,t,l)=>{l.split(',').forEach(x=>{const m=x.trim().match(/^(\w+)\s*(?:\[\s*(\w+)\s*\])?$/);if(!m)return;let n=m[2];if(n&&isNaN(n)){const d=D.find(q=>q[0]===n);n=d?d[2]:n}to.push({t,n:m[1],a:n?+n:0})});return ''})};
    dec(/\buniform\s+(?:lowp\s+|mediump\s+|highp\s+)?(\w+)\s+([^;]+);/g,uni);dec(/\bvarying\s+(?:lowp\s+|mediump\s+|highp\s+)?(\w+)\s+([^;]+);/g,vary);if(vert)dec(/\battribute\s+(\w+)\s+([^;]+);/g,attr);
    s=s.replace(/^([ \t]*)const\s+(\w+)\s+(\w+)\s*=\s*([^;]+);/gm,(a,e,t,k,v,o)=>{let q=0;for(let i=0;i<o;i++){if(s[i]==='{')q++;if(s[i]==='}')q--}if(q)return a;D.push([k,'','('+v+')']);return ''});
    return {s:cuerpo(s).replace(/\bvoid\s+main\s*\(\s*(void)?\s*\)/,'void main_()'),D,uni,vary,attr} };
  const PRE=`#include <metal_stdlib>
using namespace metal;
template<typename T> static T mod_(T x, T y) { return x - y * floor(x / y); }
template<typename T> static T mod_(T x, float y) { return x - y * floor(x / y); }
static float atan_(float y, float x) { return atan2(y, x); } static float atan_(float x) { return atan(x); } template<typename T> static T radians_(T x) { return x * .017453292; }
static float4 tex_(texture2d<float> t, sampler s, float2 u) { float4 c = t.sample(s, u); return c.a > 0 ? float4(c.rgb / c.a, c.a) : c; } static float4 tex_(texture2d<float> t, sampler s, float2 u, float l) { float4 c = t.sample(s, u, level(l)); return c.a > 0 ? float4(c.rgb / c.a, c.a) : c; }
static float3 aces_(float3 c) { c *= 1.05 / .6; c = float3x3(float3(.59719, .076, .0284), float3(.35458, .90834, .13383), float3(.04823, .01566, .83777)) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081); return saturate(float3x3(float3(1.60475, -.10208, -.00327), float3(-.53108, 1.10813, -.07276), float3(-.07367, -.00605, 1.07602)) * c); }
static float3 cod_(float3 c) { return select(1.055 * pow(max(c, 0.), 1 / 2.4) - .055, c * 12.92, c <= .0031308); }
#define PI 3.141592653589793
#define saturate_ saturate
static float3x3 m3_(float4x4 m) { return float3x3(m[0].xyz, m[1].xyz, m[2].xyz); } static float3x3 m3_(float3x3 m) { return m; }
struct Esc_ { float4x4 vp, v, p; float4 ojo, niebla, aj; };
`;
  const lee=u=>u.t==='sampler2D'?'':null;
  return m=>{ const def=Object.assign({},m.defines||{});if(m.fog)def.USE_FOG='';const V=parte(m.vertexShader,def,true),F=parte(m.fragmentShader,def,false); const U=[],T=[],vis={};
    for(const u of [...V.uni,...F.uni]){if(vis[u.n]||/^(projectionMatrix|viewMatrix|modelMatrix|modelViewMatrix|normalMatrix|cameraPosition)$/.test(u.n))continue;vis[u.n]=1;if(/^sampler/.test(u.t))T.push(u.n);else U.push(u)}
    let sl=0;const carga=[],decl=[];for(const u of U){const mt=/^mat([234])$/.exec(u.t),c=mt?+mt[1]:1,n=u.a||1;u.sl=sl;const ty=mt?`float${mt[1]}x${mt[1]}`:u.t.replace('vec','float');decl.push(`${ty} ${u.n}${u.a?`[${u.a}]`:''};`);for(let k=0;k<n;k++){const de=mt?`${ty}(${[...Array(c).keys()].map(j=>`u_[${sl+k*c+j}].${sw(+mt[1])}`).join(', ')})`:/^(int|bool)$/.test(u.t)?`${u.t}(u_[${sl+k}].x)`:`u_[${sl+k}].${sw(N[u.t]||4)}`;carga.push(`p.${u.n}${u.a?`[${k}]`:''} = ${de};`)}sl+=c*n}
    const VA=[];for(const v of [...V.vary,...F.vary])if(!VA.find(x=>x.n===v.n))VA.push(v); const AT=V.attr.filter(a=>!/^(position|normal|uv|color|instanceMatrix)$/.test(a.n)); const tn=t=>t.replace('vec','float'); const defs=D=>D.map(([k,p,v])=>`#undef ${k}\n#define ${k}${p} ${cuerpo(v)}`).join('\n'); const und=D=>D.map(d=>`#undef ${d[0]}`).join('\n');
    const inst=/instanceMatrix/.test(m.vertexShader);
    const src=PRE+`struct Sal_ { float4 pos [[position]]; float tam [[point_size]]; ${VA.map((v,i)=>`float4 v${i};`).join(' ')} };
${defs(V.D)}
struct PV_ { ${decl.join(' ')} ${VA.map(v=>`${tn(v.t)} ${v.n};`).join(' ')} ${AT.map(a=>`${tn(a.t)} ${a.n};`).join(' ')} float3 position, normal, cameraPosition; float2 uv; float4 color; float4x4 modelMatrix, viewMatrix, projectionMatrix, modelViewMatrix, instanceMatrix; float3x3 normalMatrix; float4 gl_Position; float gl_PointSize; ${T.map(t=>`texture2d<float> ${t}; sampler ${t}_s;`).join(' ')}
${V.s}
};
vertex Sal_ v_(uint i [[vertex_id]], uint q [[instance_id]], device const packed_float3 *P [[buffer(0)]], constant Esc_ &E [[buffer(1)]], constant float4x4 &M [[buffer(2)]], device const packed_float3 *N_ [[buffer(3)]], device const packed_float2 *U_ [[buffer(4)]], device const packed_float4 *C_ [[buffer(5)]], ${inst?'device const packed_float4 *I_ [[buffer(6)]], ':''}constant float4 *u_ [[buffer(8)]]${AT.map((a,k)=>`, device const float *a${k} [[buffer(${9+k})]]`).join('')}${T.map((t,k)=>`, texture2d<float> t${k} [[texture(${k})]], sampler s${k} [[sampler(${k})]]`).join('')}) { PV_ p; ${carga.join(' ')} ${T.map((t,k)=>`p.${t} = t${k}; p.${t}_s = s${k};`).join(' ')}
  p.position = P[i]; p.normal = N_[i]; p.uv = U_[i]; p.color = C_[i]; p.cameraPosition = E.ojo.xyz; p.modelMatrix = M; p.viewMatrix = E.v; p.projectionMatrix = E.p; p.modelViewMatrix = E.v * M; p.normalMatrix = float3x3(p.modelViewMatrix[0].xyz, p.modelViewMatrix[1].xyz, p.modelViewMatrix[2].xyz); p.instanceMatrix = ${inst?'float4x4(float4(I_[q * 4]), float4(I_[q * 4 + 1]), float4(I_[q * 4 + 2]), float4(I_[q * 4 + 3]))':'float4x4(1)'}; p.gl_PointSize = 1; ${VA.map(v=>`p.${v.n} = ${tn(v.t)}(0);`).join(' ')}
  ${AT.map((a,k)=>`p.${a.n} = ${N[a.t]===1?`a${k}[i]`:`${tn(a.t)}(${[...Array(N[a.t]).keys()].map(j=>`a${k}[i * ${N[a.t]} + ${j}]`).join(', ')})`};`).join(' ')} p.main_(); Sal_ o; o.pos = p.gl_Position; o.pos.z = (o.pos.z + o.pos.w) * .5; o.tam = p.gl_PointSize; ${VA.map((v,i)=>`o.v${i} = float4(${N[v.t]===4?`p.${v.n}`:N[v.t]===1?`p.${v.n}, 0, 0, 0`:`p.${v.n}, ${Array(4-N[v.t]).fill(0).join(', ')}`});`).join(' ')} return o; }
${und(V.D)}
${defs(F.D)}
struct PF_ { ${decl.join(' ')} ${VA.map(v=>`${tn(v.t)} ${v.n};`).join(' ')} float3 cameraPosition, fogColor_; float fogNear_, fogFar_; float4x4 viewMatrix; float4 gl_FragColor, gl_FragCoord; float2 gl_PointCoord; bool gl_FrontFacing; ${T.map(t=>`texture2d<float> ${t}; sampler ${t}_s;`).join(' ')}
float3 toneMapping(float3 c) { return c; } float4 linearToOutputTexel(float4 c) { return c; } float4 sRGBTransferOETF(float4 c) { return float4(cod_(c.rgb), c.a); }
${F.s}
};
fragment float4 f_(Sal_ i [[stage_in]], bool fr [[front_facing]], ${/gl_PointCoord/.test(m.fragmentShader)?'float2 pc [[point_coord]], ':''}constant Esc_ &E [[buffer(1)]], constant float4 *u_ [[buffer(8)]]${T.map((t,k)=>`, texture2d<float> t${k} [[texture(${k})]], sampler s${k} [[sampler(${k})]]`).join('')}) { PF_ p; ${carga.join(' ')} ${T.map((t,k)=>`p.${t} = t${k}; p.${t}_s = s${k};`).join(' ')} ${VA.map((v,i)=>`p.${v.n} = i.v${i}${N[v.t]<4?'.'+sw(N[v.t]):''};`).join(' ')}
  p.cameraPosition = E.ojo.xyz; p.viewMatrix = E.v; p.fogColor_ = E.niebla.rgb; p.fogNear_ = E.aj.x; p.fogFar_ = E.aj.y; p.gl_FragCoord = float4(i.pos.x, E.aj.w - i.pos.y, i.pos.z, i.pos.w); p.gl_FrontFacing = fr; ${/gl_PointCoord/.test(m.fragmentShader)?'p.gl_PointCoord = float2(pc.x, 1 - pc.y);':''} p.gl_FragColor = float4(0); p.main_(); return p.gl_FragColor; }
`; return {src,uni:U.map(u=>({n:u.n,t:u.t,a:u.a,sl:u.sl})),n:sl,tex:T,atr:AT.map(a=>[a.n,N[a.t]])} } })();
