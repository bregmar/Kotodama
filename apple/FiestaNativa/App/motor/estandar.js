// Material estándar de three.js en piezas cortas. Los parches originales (onBeforeCompile) se insertan en su sitio y todo se traduce a Metal.
var ESTANDAR=(()=>{ const inc=l=>l.map(k=>`#include <${k}>`).join('\n');
  const VERT=`#define STANDARD
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec2 vMapUv;
varying vec2 vCruda_;
varying vec4 vColor;
varying vec3 vMundo_;
uniform vec4 mapT_;
#include <common>
#include <fog_pars_vertex>
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
void main() {
${inc(['uv_vertex','color_vertex','beginnormal_vertex','morphnormal_vertex','skinbase_vertex','skinnormal_vertex','defaultnormal_vertex','normal_vertex','begin_vertex','morphtarget_vertex','skinning_vertex','displacementmap_vertex','project_vertex','logdepthbuf_vertex','clipping_planes_vertex'])}
vViewPosition = - mvPosition.xyz;
${inc(['worldpos_vertex','shadowmap_vertex','fog_vertex'])}
}`;
  const FRAG=`#define STANDARD
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
uniform float brillo_;
uniform float alphaTest;
uniform float recibe_;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec2 vMapUv;
varying vec2 vCruda_;
varying vec4 vColor;
varying vec3 vMundo_;
${inc(['common','fog_pars_fragment','map_pars_fragment','roughnessmap_pars_fragment','metalnessmap_pars_fragment','emissivemap_pars_fragment','alphamap_pars_fragment','lights_physical_pars_fragment','bumpmap_pars_fragment','normalmap_pars_fragment'])}
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
vec3 reflectedLight_dd = vec3(0.), reflectedLight_ds = vec3(0.), reflectedLight_id = vec3(0.), reflectedLight_is = vec3(0.);
vec3 totalEmissiveRadiance = emissive;
${inc(['logdepthbuf_fragment','map_fragment','color_fragment','alphamap_fragment','alphatest_fragment','alphahash_fragment','roughnessmap_fragment','metalnessmap_fragment','normal_fragment_begin','normal_fragment_maps','emissivemap_fragment','lights_physical_fragment','lights_fragment_begin','lights_fragment_maps','lights_fragment_end','aomap_fragment'])}
vec3 totalDiffuse = reflectedLight_dd + reflectedLight_id;
vec3 totalSpecular = reflectedLight_ds + reflectedLight_is;
vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
${inc(['opaque_fragment','tonemapping_fragment','colorspace_fragment','fog_fragment','premultiplied_alpha_fragment','dithering_fragment'])}
}`;
  const TROZOS={ uv_vertex:'vMapUv = uv * mapT_.xy + mapT_.zw; vCruda_ = uv;', color_vertex:'vColor = vec4(1.);\n#ifdef USE_COLOR\nvColor = color;\n#endif\n#ifdef USE_INSTANCING\nvColor.rgb *= instanceColor.rgb;\n#endif',
    beginnormal_vertex:'vec3 objectNormal = normal;',
    skinning_pars_vertex:'#ifdef USE_SKINNING\nuniform mat4 bindMatrix;\nuniform mat4 bindMatrixInverse;\n#endif',
    morphtarget_pars_vertex:'#ifdef USE_MORPHTARGETS\nuniform float morphTargetInfluences[MORPHTARGETS_COUNT];\nvec4 getMorph(int v, int m, int o) { return vec4(morfo_(v, m), 0.); }\n#endif',
    skinbase_vertex:'#ifdef USE_SKINNING\nmat4 boneMat = hueso_(skinIndex, skinWeight);\nmat4 skinMat = bindMatrixInverse * boneMat * bindMatrix;\n#endif',
    skinnormal_vertex:'#ifdef USE_SKINNING\nobjectNormal = vec4(skinMat * vec4(objectNormal, 0.)).xyz;\n#endif',
    defaultnormal_vertex:'vec3 transformedNormal = objectNormal;\n#ifdef USE_INSTANCING\nmat3 im_ = mat3(instanceMatrix);\ntransformedNormal /= vec3(dot(im_[0], im_[0]), dot(im_[1], im_[1]), dot(im_[2], im_[2]));\ntransformedNormal = im_ * transformedNormal;\n#endif\ntransformedNormal = normalMatrix * transformedNormal;',
    normal_vertex:'vNormal = normalize(transformedNormal);', begin_vertex:'vec3 transformed = position;',
    morphtarget_vertex:'#ifdef USE_MORPHTARGETS\nif (toca_(gl_VertexID)) { for (int i = 0; i < MORPHTARGETS_COUNT; i++) { if (morphTargetInfluences[i] != 0.) transformed += getMorph(gl_VertexID, i, 0).xyz * morphTargetInfluences[i]; } }\n#endif',
    skinning_vertex:'#ifdef USE_SKINNING\ntransformed = vec4(skinMat * vec4(transformed, 1.)).xyz;\n#endif',
    project_vertex:'vec4 mvPosition = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nmvPosition = instanceMatrix * mvPosition;\n#endif\nvec4 worldPosition = modelMatrix * mvPosition;\nmvPosition = viewMatrix * worldPosition;\ngl_Position = projectionMatrix * mvPosition;',
    worldpos_vertex:'vMundo_ = worldPosition.xyz;',
    map_pars_fragment:'#ifdef USE_MAP\nuniform sampler2D map;\n#endif', roughnessmap_pars_fragment:'#ifdef USE_ROUGHNESSMAP\nuniform sampler2D roughnessMap;\nuniform vec4 roughnessMapT_;\n#endif', metalnessmap_pars_fragment:'#ifdef USE_METALNESSMAP\nuniform sampler2D metalnessMap;\nuniform vec4 metalnessMapT_;\n#endif', emissivemap_pars_fragment:'#ifdef USE_EMISSIVEMAP\nuniform sampler2D emissiveMap;\nuniform vec4 emissiveMapT_;\n#endif', alphamap_pars_fragment:'#ifdef USE_ALPHAMAP\nuniform sampler2D alphaMap;\nuniform vec4 alphaMapT_;\n#endif',
    bumpmap_pars_fragment:'#ifdef USE_BUMPMAP\nuniform sampler2D bumpMap;\nuniform vec4 bumpMapT_;\nuniform float bumpScale;\n#endif', normalmap_pars_fragment:'#ifdef USE_NORMALMAP\nuniform sampler2D normalMap;\nuniform vec4 normalMapT_;\nuniform vec2 normalScale;\n#endif',
    map_fragment:'#ifdef USE_MAP\ndiffuseColor *= texture2D(map, vMapUv);\n#endif', color_fragment:'diffuseColor *= vColor;', alphamap_fragment:'#ifdef USE_ALPHAMAP\ndiffuseColor.a *= texture2D(alphaMap, vCruda_ * alphaMapT_.xy + alphaMapT_.zw).g;\n#endif', alphatest_fragment:'#ifdef USE_ALPHATEST\nif (diffuseColor.a < alphaTest) discard;\n#endif',
    roughnessmap_fragment:'float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\nroughnessFactor *= texture2D(roughnessMap, vCruda_ * roughnessMapT_.xy + roughnessMapT_.zw).g;\n#endif', metalnessmap_fragment:'float metalnessFactor = metalness;\n#ifdef USE_METALNESSMAP\nmetalnessFactor *= texture2D(metalnessMap, vCruda_ * metalnessMapT_.xy + metalnessMapT_.zw).b;\n#endif',
    normal_fragment_begin:'float faceDirection = gl_FrontFacing ? 1. : - 1.;\n#ifdef FLAT_SHADED\nvec3 normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));\n#else\nvec3 normal = normalize(vNormal);\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif\n#endif\nvec3 nonPerturbedNormal = normal;',
    normal_fragment_maps:`#ifdef USE_NORMALMAP
{ vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(vCruda_) * normalMapT_.xy, st1 = dFdy(vCruda_) * normalMapT_.xy; vec3 q1p = cross(q1, normal), q0p = cross(normal, q0); vec3 tt = q1p * st0.x + q0p * st1.x, bb = q1p * st0.y + q0p * st1.y; float dt = max(dot(tt, tt), dot(bb, bb)); float es = dt == 0. ? 0. : inversesqrt(dt); vec3 mapN = texture2D(normalMap, vCruda_ * normalMapT_.xy + normalMapT_.zw).xyz * 2. - 1.; mapN.xy *= normalScale; mapN.xy *= normalScale_y(); normal = normalize(tt * es * mapN.x + bb * es * mapN.y + normal * mapN.z); }
#endif
#ifdef USE_BUMPMAP
{ vec2 dx_ = dFdx(vCruda_) * bumpMapT_.xy, dy_ = dFdy(vCruda_) * bumpMapT_.xy; float h0 = bumpScale * texture2D(bumpMap, vCruda_ * bumpMapT_.xy + bumpMapT_.zw).x; vec2 dh = vec2(bumpScale * texture2D(bumpMap, vCruda_ * bumpMapT_.xy + bumpMapT_.zw + dx_).x - h0, bumpScale * texture2D(bumpMap, vCruda_ * bumpMapT_.xy + bumpMapT_.zw + dy_).x - h0); vec3 sx = normalize(dFdx(-vViewPosition)), sy = normalize(dFdy(-vViewPosition)); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1) * faceDirection; vec3 gr = sign(de) * (dh.x * r1 + dh.y * r2); normal = normalize(abs(de) * normal - gr); }
#endif`,
    emissivemap_fragment:'#ifdef USE_EMISSIVEMAP\ntotalEmissiveRadiance *= texture2D(emissiveMap, vCruda_ * emissiveMapT_.xy + emissiveMapT_.zw).rgb;\n#endif',
    lights_physical_fragment:'vec3 difusa_ = diffuseColor.rgb * (1. - metalnessFactor), f0_ = mix(vec3(.04 * brillo_), diffuseColor.rgb, metalnessFactor); float f90_ = mix(brillo_, 1., metalnessFactor); vec3 dxy_ = max(abs(dFdx(nonPerturbedNormal)), abs(dFdy(nonPerturbedNormal))); float rug_ = min(max(roughnessFactor, .0525) + max(max(dxy_.x, dxy_.y), dxy_.z), 1.);',
    lights_fragment_begin:`vec3 geometryPosition = - vViewPosition; vec3 geometryNormal = normal; vec3 geometryViewDir = normalize(vViewPosition);
{ float nv = saturate(dot(normal, geometryViewDir)); vec3 l = normalize(vec4(viewMatrix * vec4(solDir_.xyz, 0.)).xyz); float nl = saturate(dot(normal, l)); if (nl > 0.) { vec3 h = normalize(l + geometryViewDir); vec3 irr = nl * solCol_.rgb * (recibe_ > .5 ? sombra_(vMundo_, vec4(vec4(normal, 0.) * viewMatrix).xyz) : 1.); float vh = saturate(dot(geometryViewDir, h)); float fr = exp2((-5.55473 * vh - 6.98316) * vh); vec3 F = f0_ * (1. - fr) + f90_ * fr; reflectedLight_dd += irr * difusa_ * .3183098862; reflectedLight_ds += irr * F * ggx_(saturate(dot(normal, h)), nv, nl, rug_); }
if (foco_.w > 0.) { vec3 d = foco_.xyz - vMundo_; float q = length(d); vec3 lp = normalize(vec4(viewMatrix * vec4(d, 0.)).xyz); float at = pow(saturate(1. - pow(q / foco_.w, 4.)), 2.) / max(q * q, .01); reflectedLight_dd += focoCol_.rgb * saturate(dot(normal, lp)) * at * difusa_ * .3183098862; }
reflectedLight_id += mix(suelo_.rgb, cielo_.rgb, .5 * dot(normal, vec4(viewMatrix * vec4(0., 1., 0., 0.)).xyz) + .5) * difusa_ * .3183098862; }`,
    opaque_fragment:'#ifdef OPAQUE\ndiffuseColor.a = 1.;\n#endif\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );' };
  const abre=(s,n=0)=>s.replace(/^[ \t]*#include\s+<([\w\d./]+)>/gm,(a,k)=>TROZOS[k]!==undefined?(n<4?abre(TROZOS[k],n+1):''):/^(fog_|tonemapping|colorspace)/.test(k)?a:'');
  // sombreador virtual de un material estándar: conserva sus uniformes vivos
  return (m,o)=>{ const geo=o.geometry,A=geo.attributes, val=(f)=>({get value(){return f()}}); const u={diffuse:val(()=>m.color),emissive:{get value(){const e=m.emissive,k=m.emissiveIntensity;return e?[e.r*k,e.g*k,e.b*k]:[0,0,0]}},roughness:val(()=>m.roughness),metalness:val(()=>m.metalness),opacity:val(()=>m.opacity),brillo_:val(()=>m.specularIntensity==null?1:m.specularIntensity),alphaTest:val(()=>m.alphaTest),mapT_:{get value(){const t=m.map;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},alphaMapT_:{get value(){const t=m.alphaMap;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},roughnessMapT_:{get value(){const t=m.roughnessMap;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},metalnessMapT_:{get value(){const t=m.metalnessMap;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},emissiveMapT_:{get value(){const t=m.emissiveMap;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},normalMapT_:{get value(){const t=m.normalMap;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},bumpMapT_:{get value(){const t=m.bumpMap;return t?[t.repeat.x,t.repeat.y,t.offset.x,t.offset.y]:[1,1,0,0]}},map:val(()=>m.map),roughnessMap:val(()=>m.roughnessMap),metalnessMap:val(()=>m.metalnessMap),emissiveMap:val(()=>m.emissiveMap),alphaMap:val(()=>m.alphaMap),bumpMap:val(()=>m.bumpMap),bumpScale:val(()=>m.bumpScale),normalMap:val(()=>m.normalMap),normalScale:val(()=>m.normalScale)};
    const d=Object.assign({},m.defines||{});const p=(c,k,v='')=>{if(c)d[k]=v}; p(m.map,'USE_MAP');p(m.roughnessMap,'USE_ROUGHNESSMAP');p(m.metalnessMap,'USE_METALNESSMAP');p(m.emissiveMap,'USE_EMISSIVEMAP');p(m.alphaMap,'USE_ALPHAMAP');p(m.bumpMap,'USE_BUMPMAP');p(m.normalMap,'USE_NORMALMAP');p(m.vertexColors&&A.color,'USE_COLOR');p(m.alphaTest>0,'USE_ALPHATEST');p(m.side===2,'DOUBLE_SIDED');p(m.flatShading,'FLAT_SHADED');p(!m.transparent,'OPAQUE');p(o.isInstancedMesh,'USE_INSTANCING');p(o.isSkinnedMesh,'USE_SKINNING');p(geo.morphAttributes&&geo.morphAttributes.position&&o.morphTargetInfluences,'USE_MORPHTARGETS');if('USE_MORPHTARGETS' in d)d.MORPHTARGETS_COUNT=o.morphTargetInfluences.length;p(1,'USE_UV');
    const sh={uniforms:u,vertexShader:VERT,fragmentShader:FRAG,defines:d,name:m.name};m.onBeforeCompile(sh,{capabilities:{isWebGL2:true}});
    const f=abre(sh.fragmentShader).replace(/reflectedLight\.directDiffuse/g,'reflectedLight_dd').replace(/reflectedLight\.directSpecular/g,'reflectedLight_ds').replace(/reflectedLight\.indirectDiffuse/g,'reflectedLight_id').replace(/reflectedLight\.indirectSpecular/g,'reflectedLight_is').replace(/mapN\.xy \*= normalScale_y\(\);/,'');
    return {estandar:true,vertexShader:abre(sh.vertexShader).replace(/MORPHTARGETS_COUNT/g,String(d.MORPHTARGETS_COUNT||0)),fragmentShader:f,defines:d,fog:m.fog!==false,uniforms:sh.uniforms} } })();
