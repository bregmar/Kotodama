// Hermes por dentro (JSI) y JavaScriptCore por fuera. Todo corre en el hilo principal, como antes.
#if KTV_HERMES
#import "HJS.h"
#include <hermes/hermes.h>
#include <jsi/instrumentation.h>
#include <deque>
#include <cmath>
#include <limits>
using namespace facebook;
using jsi::Value; using jsi::Object; using jsi::Function; using jsi::Runtime;

// El estado de un motor. Los valores que se entregan sueltos (JSValueRef) viven en `suelto` hasta que termina la entrada más externa.
struct Hilo { std::unique_ptr<jsi::Runtime> dueno; Runtime *rt = nullptr; __weak HJSContext *obj = nil; std::deque<Value> suelto; int hondo = 0; bool vaciando = false;
  std::unique_ptr<Object> global; ~Hilo() { global.reset(); suelto.clear(); dueno.reset(); } };
static Hilo &H(JSContextRef c) { return *reinterpret_cast<Hilo *>(const_cast<OpaqueJSContext *>(c)); }
static const Value &V(JSValueRef v) { static const Value nada; return v ? *reinterpret_cast<const Value *>(v) : nada; }
static JSObjectRef R(const Value *v) { return reinterpret_cast<JSObjectRef>(const_cast<Value *>(v)); }
static JSObjectRef deja(Hilo &h, Value v) { if (h.hondo == 0 && h.suelto.size() > 4096) h.suelto.clear(); h.suelto.push_back(std::move(v)); return R(&h.suelto.back()); }
static NSString *cadena(const std::string &s) { return [[NSString alloc] initWithBytes:s.data() length:s.size() encoding:NSUTF8StringEncoding] ?: @""; }

@interface HJSValue () { @public std::shared_ptr<Hilo> h; Value v; }
- (instancetype)initCon:(Value)x hilo:(std::shared_ptr<Hilo>)k ctx:(HJSContext *)c;
@end
@interface HJSContext () { @public std::shared_ptr<Hilo> h; }
- (void)falla:(const jsi::JSError *)e texto:(NSString *)t;
@end
static HJSValue *caja(HJSContext *c, Value v) { return [[HJSValue alloc] initCon:std::move(v) hilo:c->h ctx:c]; }

// Una entrada desde la app. Al salir de la más externa se atienden las promesas, igual que hace JavaScriptCore.
struct Entra { Hilo &h; Entra(Hilo &x) : h(x) { h.hondo++; }
  ~Entra() { if (h.hondo == 1 && !h.vaciando) { h.vaciando = true; for (int i = 0; i < 1000; i++) { try { if (h.rt->drainMicrotasks()) break; } catch (const jsi::JSError &e) { [h.obj falla:&e texto:nil]; } catch (const std::exception &e) { [h.obj falla:nullptr texto:@(e.what())]; } }; h.vaciando = false; h.suelto.clear(); }; h.hondo--; } };
template <class F> static Value corre(HJSContext *c, F f) { Entra e(*c->h); try { return f(*c->h->rt); } catch (const jsi::JSError &x) { [c falla:&x texto:nil]; } catch (const std::exception &x) { [c falla:nullptr texto:@(x.what())]; }; return Value(); }

static Value aJS(Hilo &h, id o);
static double numero(Runtime &rt, const Value &v) { if (v.isNumber()) return v.getNumber(); if (v.isBool()) return v.getBool(); if (v.isNull()) return 0; if (v.isUndefined()) return NAN; return rt.global().getPropertyAsFunction(rt, "Number").call(rt, v).asNumber(); }
static int64_t entero(double d) { return std::isfinite(d) ? (int64_t)d : 0; }
static bool cierto(Runtime &rt, const Value &v) { if (v.isBool()) return v.getBool(); if (v.isNumber()) return v.getNumber() != 0 && !std::isnan(v.getNumber()); if (v.isString()) return !v.getString(rt).utf8(rt).empty(); return !v.isNull() && !v.isUndefined(); }
static id deJS(Runtime &rt, const Value &v) { if (v.isNumber()) return @(v.getNumber()); if (v.isString()) return cadena(v.getString(rt).utf8(rt)); if (v.isBool()) return v.getBool() ? @YES : @NO; if (!v.isObject()) return NSNull.null;
  Object o = v.getObject(rt); if (o.isArray(rt)) { jsi::Array a = o.getArray(rt); size_t n = a.size(rt); NSMutableArray *r = [NSMutableArray arrayWithCapacity:n]; for (size_t i = 0; i < n; i++) [r addObject:deJS(rt, a.getValueAtIndex(rt, i))]; return r; }
  if (o.isFunction(rt)) return @{}; jsi::Array k = o.getPropertyNames(rt); size_t n = k.size(rt); NSMutableDictionary *d = [NSMutableDictionary dictionaryWithCapacity:n]; for (size_t i = 0; i < n; i++) { jsi::String s = k.getValueAtIndex(rt, i).toString(rt); d[cadena(s.utf8(rt))] = deJS(rt, o.getProperty(rt, s)); }; return d; }

// ---------- bloques de Swift como funciones ----------
struct Bloque { void *isa; int flags, reserved; void *invoke; struct { unsigned long reserved, size; } *desc; };
static const char *firma(id b) { Bloque *q = (__bridge Bloque *)b; if (!(q->flags & (1 << 30))) return nullptr; uint8_t *d = (uint8_t *)q->desc + 2 * sizeof(unsigned long); if (q->flags & (1 << 25)) d += 2 * sizeof(void *); return *(const char **)d; }
static Value funcion(Hilo &h, id b) { const char *s = firma(b); if (!s) return Value(); NSMethodSignature *m = [NSMethodSignature signatureWithObjCTypes:s]; NSUInteger n = m.numberOfArguments - 1; std::string t; for (NSUInteger i = 0; i < n; i++) { const char *a = [m getArgumentTypeAtIndex:i + 1]; t += a[0] != '@' ? a[0] : strstr(a, "NSString") ? 'S' : strstr(a, "NSArray") ? 'A' : 'V'; }; char r = m.methodReturnType[0]; Hilo *hh = &h; id bl = [b copy];
  return Function::createFromHostFunction(*h.rt, jsi::PropNameID::forAscii(*h.rt, "nativa"), (unsigned)n, [=](Runtime &rt, const Value &, const Value *a, size_t na) -> Value { @autoreleasepool {
    NSInvocation *q = [NSInvocation invocationWithMethodSignature:m]; __strong id g[16]; static const Value nada; HJSContext *c = hh->obj; if (!c || n > 16) return Value();
    for (NSUInteger i = 0; i < n; i++) { const Value &x = i < na ? a[i] : nada; NSInteger k = i + 1; switch (t[i]) {
      case 'q': { int64_t z = entero(numero(rt, x)); [q setArgument:&z atIndex:k]; break; } case 'i': { int32_t z = (int32_t)entero(numero(rt, x)); [q setArgument:&z atIndex:k]; break; }
      case 'd': { double z = numero(rt, x); [q setArgument:&z atIndex:k]; break; } case 'f': { float z = (float)numero(rt, x); [q setArgument:&z atIndex:k]; break; }
      case 'B': case 'c': { BOOL z = cierto(rt, x); [q setArgument:&z atIndex:k]; break; }
      case 'S': g[i] = cadena(x.toString(rt).utf8(rt)); goto objeto; case 'A': { id y = deJS(rt, x); g[i] = [y isKindOfClass:NSArray.class] ? y : @[]; goto objeto; } default: g[i] = caja(c, Value(rt, x)); objeto: { __unsafe_unretained id z = g[i]; [q setArgument:&z atIndex:k]; } } }
    [q invokeWithTarget:bl];
    switch (r) { case 'v': return Value(); case 'q': { int64_t z; [q getReturnValue:&z]; return Value((double)z); } case 'i': { int32_t z; [q getReturnValue:&z]; return Value(z); } case 'd': { double z; [q getReturnValue:&z]; return Value(z); } case 'B': case 'c': { BOOL z; [q getReturnValue:&z]; return Value((bool)z); }
      case '@': { __unsafe_unretained id z = nil; [q getReturnValue:&z]; return aJS(*hh, z); } default: return Value(); } } }); }

static Value aJS(Hilo &h, id o) { Runtime &rt = *h.rt; if (!o) return Value(); if (o == NSNull.null) return Value::null(); if ([o isKindOfClass:HJSValue.class]) return Value(rt, ((HJSValue *)o)->v);
  if ([o isKindOfClass:NSNumber.class]) return CFGetTypeID((__bridge CFTypeRef)o) == CFBooleanGetTypeID() ? Value((bool)[o boolValue]) : Value([o doubleValue]);
  if ([o isKindOfClass:NSString.class]) { NSData *d = [o dataUsingEncoding:NSUTF8StringEncoding allowLossyConversion:YES]; return jsi::String::createFromUtf8(rt, (const uint8_t *)d.bytes, d.length); }
  if ([o isKindOfClass:NSArray.class]) { NSArray *a = o; jsi::Array r(rt, a.count); size_t i = 0; for (id x in a) r.setValueAtIndex(rt, i++, aJS(h, x)); return r; }
  if ([o isKindOfClass:NSDictionary.class]) { Object r(rt); for (NSString *k in (NSDictionary *)o) r.setProperty(rt, k.UTF8String, aJS(h, ((NSDictionary *)o)[k])); return r; }
  if ([o isKindOfClass:NSClassFromString(@"NSBlock")]) return funcion(h, o); return Value(); }

struct Memoria : jsi::MutableBuffer { uint8_t *p; size_t n; JSTypedArrayBytesDeallocator d; void *c; Memoria(void *a, size_t b, JSTypedArrayBytesDeallocator x, void *y) : p((uint8_t *)a), n(b), d(x), c(y) {} ~Memoria() override { if (d) d(p, c); } size_t size() const override { return n; } uint8_t *data() override { return p; } };
struct Archivo : jsi::Buffer { NSData *d; Archivo(NSData *x) : d(x) {} size_t size() const override { return d.length; } const uint8_t *data() const override { return (const uint8_t *)d.bytes; } };

@implementation HJSContext
- (instancetype)init { if ((self = [super init])) { h = std::make_shared<Hilo>(); auto c = ::hermes::vm::RuntimeConfig::Builder().withGCConfig(::hermes::vm::GCConfig::Builder().withInitHeapSize(64u << 20).withMaxHeapSize(1024u << 20).withName("fiesta").build()).withES6BlockScoping(true).withMicrotaskQueue(true).withEnableSampleProfiling(false).build(); h->dueno = facebook::hermes::makeHermesRuntime(c); h->rt = h->dueno.get(); h->obj = self; h->global = std::make_unique<Object>(h->rt->global());
  // Para medir: nMonton(recoge) dice cuánto ocupa el motor, en MB.
  h->global->setProperty(*h->rt, "nMonton", Function::createFromHostFunction(*h->rt, jsi::PropNameID::forAscii(*h->rt, "nMonton"), 1, [](Runtime &rt, const Value &, const Value *a, size_t n) -> Value { if (n && a[0].isNumber()) rt.instrumentation().collectGarbage("medida"); std::string t; for (auto &k : rt.instrumentation().getHeapInfo(false)) if (k.first.find("llocated") != std::string::npos || k.first.find("eapSize") != std::string::npos || k.first.find("xternal") != std::string::npos || k.first.find("numColl") != std::string::npos) t += k.first.substr(k.first.rfind('_') == std::string::npos ? 0 : k.first.rfind('_') + 1) + " " + std::to_string(k.second > 100000 ? k.second >> 20 : k.second) + ", "; return jsi::String::createFromUtf8(rt, t); })); }; return self; }
- (void)falla:(const jsi::JSError *)e texto:(NSString *)t { if (!self.exceptionHandler) return; Runtime &rt = *h->rt; try { self.exceptionHandler(self, caja(self, e ? Value(rt, const_cast<jsi::JSError *>(e)->value()) : aJS(*h, t))); } catch (...) {} }
- (JSGlobalContextRef)JSGlobalContextRef { return reinterpret_cast<JSGlobalContextRef>(h.get()); }
- (HJSValue *)evaluateScript:(NSString *)s { return [self evaluateScript:s withSourceURL:nil]; }
- (HJSValue *)evaluateScript:(NSString *)s withSourceURL:(NSURL *)u { std::string t = s.UTF8String ?: "", n = u.absoluteString.UTF8String ?: "app"; return caja(self, corre(self, [&](Runtime &rt) { return rt.evaluateJavaScript(std::make_shared<jsi::StringBuffer>(t), n); })); }
- (BOOL)correArchivo:(NSURL *)u { NSData *d = [NSData dataWithContentsOfURL:u options:NSDataReadingMappedIfSafe error:nil]; if (!d) return NO; BOOL bien = NO; corre(self, [&](Runtime &rt) { rt.evaluateJavaScript(std::make_shared<Archivo>(d), "juego"); bien = YES; return Value(); }); return bien; }
- (HJSValue *)objectForKeyedSubscript:(id)k { return caja(self, corre(self, [&](Runtime &rt) { return h->global->getProperty(rt, [k description].UTF8String); })); }
- (void)setObject:(id)o forKeyedSubscript:(NSObject<NSCopying> *)k { corre(self, [&](Runtime &rt) { h->global->setProperty(rt, k.description.UTF8String, aJS(*h, o)); return Value(); }); }
@end

@implementation HJSValue
- (instancetype)initCon:(Value)x hilo:(std::shared_ptr<Hilo>)k ctx:(HJSContext *)c { if ((self = [super init])) { v = std::move(x); h = std::move(k); _context = c; }; return self; }
// Un valor puede soltarse desde el hilo que lee sonidos: el motor solo se toca en el principal. También se suelta antes que su motor.
- (void)dealloc { if (NSThread.isMainThread) { v = Value(); return; }; auto *p = new Value(std::move(v)); auto k = new std::shared_ptr<Hilo>(std::move(h)); dispatch_async(dispatch_get_main_queue(), ^{ delete p; delete k; }); }
+ (HJSValue *)valueWithNewObjectInContext:(HJSContext *)c { return caja(c, Object(*c->h->rt)); }
+ (HJSValue *)valueWithUndefinedInContext:(HJSContext *)c { return caja(c, Value()); }
+ (HJSValue *)valueWithJSValueRef:(JSValueRef)x inContext:(HJSContext *)c { return caja(c, Value(*c->h->rt, V(x))); }
- (JSObjectRef)JSValueRef { return R(&v); }
- (BOOL)isObject { return v.isObject(); }
- (BOOL)isUndefined { return v.isUndefined(); }
- (BOOL)isNull { return v.isNull(); }
- (NSArray *)toArray { id r = nil; corre(_context, [&](Runtime &rt) { r = deJS(rt, v); return Value(); }); return [r isKindOfClass:NSArray.class] ? r : nil; }
- (NSString *)toString { NSString *r = @""; corre(_context, [&](Runtime &rt) { r = cadena(v.toString(rt).utf8(rt)); return Value(); }); return r; }
- (double)toDouble { double r = NAN; if (v.isNumber()) return v.getNumber(); corre(_context, [&](Runtime &rt) { r = numero(rt, v); return Value(); }); return r; }
- (int32_t)toInt32 { return (int32_t)entero(self.toDouble); }
- (BOOL)toBool { return cierto(*h->rt, v); }
- (HJSValue *)llama:(NSArray *)a nuevo:(BOOL)n { return caja(_context, corre(_context, [&](Runtime &rt) { std::vector<Value> z; z.reserve(a.count); for (id x in a) z.push_back(aJS(*h, x)); Function f = v.asObject(rt).asFunction(rt); return n ? f.callAsConstructor(rt, (const Value *)z.data(), z.size()) : f.call(rt, (const Value *)z.data(), z.size()); })); }
- (HJSValue *)callWithArguments:(NSArray *)a { return [self llama:a nuevo:NO]; }
- (HJSValue *)constructWithArguments:(NSArray *)a { return [self llama:a nuevo:YES]; }
- (HJSValue *)valueAtIndex:(NSInteger)i { return caja(_context, corre(_context, [&](Runtime &rt) { Object o = v.asObject(rt); return o.isArray(rt) ? (i < (NSInteger)o.getArray(rt).size(rt) ? o.getArray(rt).getValueAtIndex(rt, i) : Value()) : o.getProperty(rt, std::to_string(i).c_str()); })); }
- (HJSValue *)objectForKeyedSubscript:(id)k { return caja(_context, corre(_context, [&](Runtime &rt) { return v.isObject() ? v.getObject(rt).getProperty(rt, [k description].UTF8String) : Value(); })); }
- (void)setObject:(id)o forKeyedSubscript:(NSObject<NSCopying> *)k { corre(_context, [&](Runtime &rt) { v.asObject(rt).setProperty(rt, k.description.UTF8String, aJS(*h, o)); return Value(); }); }
@end

// ---------- la interfaz en C: el camino corto para lo que se llama cientos de veces por cuadro ----------
struct OpaqueJSString { std::string s; };
static bool trozo(Hilo &h, JSObjectRef o, size_t &ini, size_t &bytes, size_t &n, uint8_t *&p) { const Value &v = V(o); if (!v.isObject()) return false; Runtime &rt = *h.rt; try { Object x = v.getObject(rt); if (!x.isTypedArray(rt)) return false; jsi::TypedArray t = x.getTypedArray(rt); ini = t.byteOffset(rt); bytes = t.byteLength(rt); n = t.length(rt); p = t.buffer(rt).data(rt); return true; } catch (const std::exception &) { return false; } }
extern "C" {
JSStringRef JSStringCreateWithUTF8CString(const char *s) { return new OpaqueJSString{s}; }
void JSStringRelease(JSStringRef s) { delete s; }
JSObjectRef JSContextGetGlobalObject(JSContextRef c) { Hilo &h = H(c); return deja(h, Value(*h.rt, *h.global)); }
JSValueRef JSValueMakeUndefined(JSContextRef) { return nullptr; }
JSValueRef JSValueMakeNumber(JSContextRef c, double x) { return deja(H(c), Value(x)); }
JSValueRef JSValueMakeBoolean(JSContextRef c, bool x) { return deja(H(c), Value(x)); }
bool JSValueIsObject(JSContextRef, JSValueRef v) { return V(v).isObject(); }
double JSValueToNumber(JSContextRef c, JSValueRef v, JSValueRef *) { const Value &x = V(v); if (x.isNumber()) return x.getNumber(); try { return numero(*H(c).rt, x); } catch (const std::exception &) { return NAN; } }
JSObjectRef JSValueToObject(JSContextRef, JSValueRef v, JSValueRef *) { return const_cast<JSObjectRef>(v); }
void *JSObjectGetTypedArrayBytesPtr(JSContextRef c, JSObjectRef o, JSValueRef *) { size_t a, b, n; uint8_t *p; return trozo(H(c), o, a, b, n, p) ? p : nullptr; }
size_t JSObjectGetTypedArrayByteOffset(JSContextRef c, JSObjectRef o, JSValueRef *) { size_t a, b, n; uint8_t *p; return trozo(H(c), o, a, b, n, p) ? a : 0; }
size_t JSObjectGetTypedArrayByteLength(JSContextRef c, JSObjectRef o, JSValueRef *) { size_t a, b, n; uint8_t *p; return trozo(H(c), o, a, b, n, p) ? b : 0; }
size_t JSObjectGetTypedArrayLength(JSContextRef c, JSObjectRef o, JSValueRef *) { size_t a, b, n; uint8_t *p; return trozo(H(c), o, a, b, n, p) ? n : 0; }
bool JSObjectHasProperty(JSContextRef c, JSObjectRef o, JSStringRef n) { Runtime &rt = *H(c).rt; try { return V(o).asObject(rt).hasProperty(rt, n->s.c_str()); } catch (const std::exception &) { return false; } }
void JSObjectSetProperty(JSContextRef c, JSObjectRef o, JSStringRef n, JSValueRef v, JSPropertyAttributes, JSValueRef *) { Runtime &rt = *H(c).rt; try { V(o).asObject(rt).setProperty(rt, n->s.c_str(), Value(rt, V(v))); } catch (const std::exception &) {} }
JSObjectRef JSObjectMakeFunctionWithCallback(JSContextRef c, JSStringRef n, JSObjectCallAsFunctionCallback f) { Hilo *h = &H(c); Runtime &rt = *h->rt;
  return deja(*h, Function::createFromHostFunction(rt, jsi::PropNameID::forUtf8(rt, n->s), 0, [h, f](Runtime &rt, const Value &, const Value *a, size_t na) -> Value { JSValueRef z[24]; na = std::min<size_t>(na, 24); for (size_t i = 0; i < na; i++) z[i] = R(&a[i]); size_t marca = h->suelto.size(); h->hondo++; JSValueRef r = f(reinterpret_cast<JSContextRef>(h), nullptr, nullptr, na, z, nullptr); Value s(rt, V(r)); h->hondo--; while (h->suelto.size() > marca) h->suelto.pop_back(); return s; })); }
JSObjectRef JSObjectMakeArrayBufferWithBytesNoCopy(JSContextRef c, void *p, size_t n, JSTypedArrayBytesDeallocator d, void *dc, JSValueRef *) { Hilo &h = H(c); return deja(h, jsi::ArrayBuffer(*h.rt, std::make_shared<Memoria>(p, n, d, dc))); }
JSValueRef JSEvaluateScript(JSContextRef c, JSStringRef s, JSObjectRef, JSStringRef, int, JSValueRef *) { Hilo &h = H(c); try { return deja(h, h.rt->evaluateJavaScript(std::make_shared<jsi::StringBuffer>(s->s), "app")); } catch (const std::exception &) { return nullptr; } }
void JSGarbageCollect(JSContextRef c) { H(c).rt->instrumentation().collectGarbage("app"); }
}
#endif
