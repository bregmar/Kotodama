// El motor Hermes con la misma cara que JavaScriptCore: la app usa los mismos nombres con uno u otro.
// Solo existe si se compila con KTV_HERMES=1.
#if KTV_HERMES
#import <Foundation/Foundation.h>

typedef const struct OpaqueJSContext *JSContextRef;
typedef struct OpaqueJSContext *JSGlobalContextRef;
typedef const struct OpaqueJSValue *JSValueRef;
typedef struct OpaqueJSValue *JSObjectRef;
typedef struct OpaqueJSString *JSStringRef;
typedef unsigned JSPropertyAttributes;
enum { kJSPropertyAttributeNone = 0 };
typedef JSValueRef (*JSObjectCallAsFunctionCallback)(JSContextRef ctx, JSObjectRef function, JSObjectRef thisObject, size_t argumentCount, const JSValueRef arguments[], JSValueRef *exception);
typedef void (*JSTypedArrayBytesDeallocator)(void *bytes, void *deallocatorContext);

#ifdef __cplusplus
extern "C" {
#endif
JSStringRef JSStringCreateWithUTF8CString(const char *s);
void JSStringRelease(JSStringRef s);
JSObjectRef JSContextGetGlobalObject(JSContextRef c);
JSValueRef JSValueMakeUndefined(JSContextRef c);
JSValueRef JSValueMakeNumber(JSContextRef c, double x);
JSValueRef JSValueMakeBoolean(JSContextRef c, bool x);
bool JSValueIsObject(JSContextRef c, JSValueRef v);
double JSValueToNumber(JSContextRef c, JSValueRef v, JSValueRef *e);
JSObjectRef JSValueToObject(JSContextRef c, JSValueRef v, JSValueRef *e);
// El principio del bloque, sin sumar el sitio del trozo; quien llama suma JSObjectGetTypedArrayByteOffset.
void *JSObjectGetTypedArrayBytesPtr(JSContextRef c, JSObjectRef o, JSValueRef *e);
size_t JSObjectGetTypedArrayByteOffset(JSContextRef c, JSObjectRef o, JSValueRef *e);
size_t JSObjectGetTypedArrayByteLength(JSContextRef c, JSObjectRef o, JSValueRef *e);
size_t JSObjectGetTypedArrayLength(JSContextRef c, JSObjectRef o, JSValueRef *e);
bool JSObjectHasProperty(JSContextRef c, JSObjectRef o, JSStringRef n);
void JSObjectSetProperty(JSContextRef c, JSObjectRef o, JSStringRef n, JSValueRef v, JSPropertyAttributes a, JSValueRef *e);
JSObjectRef JSObjectMakeFunctionWithCallback(JSContextRef c, JSStringRef n, JSObjectCallAsFunctionCallback f);
JSObjectRef JSObjectMakeArrayBufferWithBytesNoCopy(JSContextRef c, void *p, size_t n, JSTypedArrayBytesDeallocator d, void *dc, JSValueRef *e);
JSValueRef JSEvaluateScript(JSContextRef c, JSStringRef s, JSObjectRef t, JSStringRef u, int l, JSValueRef *e);
void JSGarbageCollect(JSContextRef c);
#ifdef __cplusplus
}
#endif

@class HJSValue;

NS_SWIFT_NAME(JSContext)
@interface HJSContext : NSObject
- (instancetype)init;
@property (copy) void (^exceptionHandler)(HJSContext *context, HJSValue *exception);
@property (readonly) JSGlobalContextRef JSGlobalContextRef NS_SWIFT_NAME(jsGlobalContextRef);
- (HJSValue *)evaluateScript:(NSString *)s NS_SWIFT_NAME(evaluateScript(_:));
- (HJSValue *)evaluateScript:(NSString *)s withSourceURL:(NSURL *)u NS_SWIFT_NAME(evaluateScript(_:withSourceURL:));
/// Corre un archivo ya compilado con hermesc. Devuelve false si falló.
- (BOOL)correArchivo:(NSURL *)u NS_SWIFT_NAME(correArchivo(_:));
- (HJSValue *)objectForKeyedSubscript:(id)k;
- (void)setObject:(id)o forKeyedSubscript:(NSObject<NSCopying> *)k;
@end

NS_SWIFT_NAME(JSValue)
@interface HJSValue : NSObject
+ (HJSValue *)valueWithNewObjectInContext:(HJSContext *)c NS_SWIFT_NAME(init(newObjectIn:));
+ (HJSValue *)valueWithUndefinedInContext:(HJSContext *)c NS_SWIFT_NAME(init(undefinedIn:));
+ (HJSValue *)valueWithJSValueRef:(JSValueRef)v inContext:(HJSContext *)c NS_SWIFT_NAME(init(jsValueRef:in:));
@property (readonly, strong) HJSContext *context;
@property (readonly) JSObjectRef JSValueRef NS_SWIFT_NAME(jsValueRef);
@property (readonly) BOOL isObject;
@property (readonly) BOOL isUndefined;
@property (readonly) BOOL isNull;
- (NSArray *)toArray;
- (NSString *)toString;
- (int32_t)toInt32;
- (double)toDouble;
- (BOOL)toBool;
- (HJSValue *)callWithArguments:(NSArray *)a NS_SWIFT_NAME(call(withArguments:));
- (HJSValue *)constructWithArguments:(NSArray *)a NS_SWIFT_NAME(construct(withArguments:));
- (HJSValue *)valueAtIndex:(NSInteger)i NS_SWIFT_NAME(atIndex(_:));
- (HJSValue *)objectAtIndexedSubscript:(NSInteger)i;
- (HJSValue *)objectForKeyedSubscript:(id)k;
- (void)setObject:(id)o forKeyedSubscript:(NSObject<NSCopying> *)k;
@end
#endif
