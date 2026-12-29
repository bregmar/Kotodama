// Kotodama Fiesta Japón para Apple TV. Muestra la Fiesta 3D a pantalla completa y le pasa los mandos y la voz.
// tvOS no ofrece un visor web público: esta edición lo carga por nombre. Sirve para instalar desde Xcode, no para la App Store.
#import <UIKit/UIKit.h>
#import <GameController/GameController.h>
#import <AVFoundation/AVFoundation.h>
#import <dlfcn.h>
#import <objc/message.h>

static id Llama(id o, NSString *s, id a) { return ((id(*)(id,SEL,id))objc_msgSend)(o, NSSelectorFromString(s), a); }
static id Llama2(id o, NSString *s, id a, id b) { return ((id(*)(id,SEL,id,id))objc_msgSend)(o, NSSelectorFromString(s), a, b); }
// Para métodos que no devuelven nada: con Llama, ARC retendría un valor basura y la app se cae.
static void Haz(id o, NSString *s, id a) { ((void(*)(id,SEL,id))objc_msgSend)(o, NSSelectorFromString(s), a); }
static void Haz2(id o, NSString *s, id a, id b) { ((void(*)(id,SEL,id,id))objc_msgSend)(o, NSSelectorFromString(s), a, b); }
static void Pon(id o, NSString *s, NSInteger v) { SEL q = NSSelectorFromString(s); if ([o respondsToSelector:q]) ((void(*)(id,SEL,NSInteger))objc_msgSend)(o, q, v); }

@interface Pantalla : GCEventViewController
@property (nonatomic, strong) UIView *web;
@property (nonatomic, strong) UILabel *aviso;
@property (nonatomic, strong) CADisplayLink *reloj;
@property (nonatomic, strong) NSMutableArray *plazas;
@property (nonatomic, strong) AVSpeechSynthesizer *voz;
@property (nonatomic, copy) NSString *ultimo;
@property (nonatomic) NSTimeInterval enviado;
@property (nonatomic) BOOL enviando, lista, wk;
@end

@implementation Pantalla
- (NSURL *)direccion {
  NSArray *a = NSProcessInfo.processInfo.arguments; NSUInteger i = [a indexOfObject:@"-url"];
  if (i != NSNotFound && i + 1 < a.count) return [NSURL URLWithString:a[i + 1]];
  if ([a containsObject:@"-sonda"]) return [NSBundle.mainBundle URLForResource:@"sonda" withExtension:@"html"];
  return [NSURL URLWithString:[NSBundle.mainBundle objectForInfoDictionaryKey:@"KotodamaDireccion"]];
}
- (void)viewDidLoad {
  [super viewDidLoad];
  self.controllerUserInteractionEnabled = NO; // el juego lee los mandos directamente
  self.view.backgroundColor = [UIColor colorWithRed:.12 green:.07 blue:.24 alpha:1];
  self.plazas = [NSMutableArray array]; self.voz = [AVSpeechSynthesizer new];
  [AVAudioSession.sharedInstance setCategory:AVAudioSessionCategoryPlayback error:nil];
  [AVAudioSession.sharedInstance setActive:YES error:nil];
  self.aviso = [[UILabel alloc] initWithFrame:CGRectInset(self.view.bounds, 160, 160)];
  self.aviso.numberOfLines = 0; self.aviso.textAlignment = NSTextAlignmentCenter; self.aviso.textColor = UIColor.whiteColor;
  self.aviso.font = [UIFont systemFontOfSize:44 weight:UIFontWeightBold]; self.aviso.text = @"Kotodama Fiesta Japón";
  [self.view addSubview:self.aviso];
  [self abrir];
  self.reloj = [CADisplayLink displayLinkWithTarget:self selector:@selector(cuadro)];
  [self.reloj addToRunLoop:NSRunLoop.mainRunLoop forMode:NSRunLoopCommonModes];
}
- (void)abrir {
  void *h = dlopen("/System/Library/Frameworks/WebKit.framework/WebKit", RTLD_NOW);
  if (!h) h = dlopen("/System/Library/PrivateFrameworks/WebKit.framework/WebKit", RTLD_NOW);
  Class W = NSClassFromString(@"WKWebView"), U = NSClassFromString(@"UIWebView");
  NSLog(@"KTV tvOS %@ escala %.0f WebKit %@ WK %@ UIW %@", UIDevice.currentDevice.systemVersion, UIScreen.mainScreen.scale, h ? @"sí" : @"no", W, U);
  NSURL *url = [self direccion]; [self.web removeFromSuperview]; self.lista = NO;
  self.wk = W && ![NSProcessInfo.processInfo.arguments containsObject:@"-uiweb"];
  NSString *js = [NSString stringWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"mandos" withExtension:@"js"] encoding:NSUTF8StringEncoding error:nil] ?: @"";
  if (self.wk) {
    id cfg = [NSClassFromString(@"WKWebViewConfiguration") new], ucc = [cfg valueForKey:@"userContentController"];
    Pon(cfg, @"setMediaTypesRequiringUserActionForPlayback:", 0); Pon(cfg, @"setAllowsInlineMediaPlayback:", 1);
    Haz2(ucc, @"addScriptMessageHandler:name:", self, @"kotodama");
    id sc = ((id(*)(id,SEL,id,NSInteger,BOOL))objc_msgSend)([NSClassFromString(@"WKUserScript") alloc], NSSelectorFromString(@"initWithSource:injectionTime:forMainFrameOnly:"), js, 0, YES);
    Haz(ucc, @"addUserScript:", sc);
    self.web = ((id(*)(id,SEL,CGRect,id))objc_msgSend)([W alloc], NSSelectorFromString(@"initWithFrame:configuration:"), self.view.bounds, cfg);
    [self.web setValue:self forKey:@"navigationDelegate"];
    if ([self.web respondsToSelector:NSSelectorFromString(@"setInspectable:")]) Pon(self.web, @"setInspectable:", 1);
  } else if (U) {
    self.web = [[U alloc] initWithFrame:self.view.bounds]; [self.web setValue:self forKey:@"delegate"];
    Pon(self.web, @"setMediaPlaybackRequiresUserAction:", 0); Pon(self.web, @"setAllowsInlineMediaPlayback:", 1);
  } else { self.aviso.text = @"Este Apple TV no trae el visor que necesita la Fiesta."; return; }
  self.web.backgroundColor = self.view.backgroundColor; self.web.opaque = NO; self.web.userInteractionEnabled = NO;
  UIScrollView *sv = [self.web valueForKey:@"scrollView"]; sv.scrollEnabled = NO; sv.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
  [self.view addSubview:self.web];
  if (url.isFileURL && self.wk) Llama2(self.web, @"loadFileURL:allowingReadAccessToURL:", url, url.URLByDeletingLastPathComponent);
  else Haz(self.web, @"loadRequest:", [NSURLRequest requestWithURL:url]);
}
- (void)viewDidLayoutSubviews {
  [super viewDidLayoutSubviews]; self.web.frame = self.view.bounds;
}
- (void)js:(NSString *)s {
  if (self.wk) { __weak Pantalla *yo = self; ((void(*)(id,SEL,id,id))objc_msgSend)(self.web, NSSelectorFromString(@"evaluateJavaScript:completionHandler:"), s, ^(id r, NSError *e) { yo.enviando = NO; }); }
  else { Llama(self.web, @"stringByEvaluatingJavaScriptFromString:", s); self.enviando = NO; }
}

// ---------- mandos: mismo orden de botones que Safari (0 A, 1 B, 2 X, 3 Y, 4-7 L/R, 8-9 menú, 10-11 palancas, 12-15 cruceta) ----------
- (NSString *)leer:(GCController *)c {
  GCExtendedGamepad *g = c.extendedGamepad; NSString *id_ = [NSString stringWithFormat:@"%@ %@", c.vendorName ?: @"", c.productCategory ?: @""];
  id_ = [[id_ stringByReplacingOccurrencesOfString:@"\"" withString:@""] stringByReplacingOccurrencesOfString:@"\\" withString:@""];
  if (g) {
    float b[17] = { g.buttonA.value, g.buttonB.value, g.buttonX.value, g.buttonY.value, g.leftShoulder.value, g.rightShoulder.value, g.leftTrigger.value, g.rightTrigger.value,
      g.buttonOptions.value, g.buttonMenu.value, g.leftThumbstickButton.value, g.rightThumbstickButton.value, g.dpad.up.value, g.dpad.down.value, g.dpad.left.value, g.dpad.right.value, g.buttonHome.value };
    NSMutableString *s = [NSMutableString string]; for (int i = 0; i < 17; i++) [s appendFormat:@"%.2f,", b[i]];
    return [NSString stringWithFormat:@"[\"%@\",[%@],[%.2f,%.2f,%.2f,%.2f]]", id_, [s substringToIndex:s.length - 1], g.leftThumbstick.xAxis.value, -g.leftThumbstick.yAxis.value, g.rightThumbstick.xAxis.value, -g.rightThumbstick.yAxis.value];
  }
  GCMicroGamepad *m = c.microGamepad; if (!m) return @"null"; m.reportsAbsoluteDpadValues = NO; m.allowsRotation = NO;
  float x = m.dpad.xAxis.value, y = m.dpad.yAxis.value; BOOL h = fabsf(x) > fabsf(y);
  return [NSString stringWithFormat:@"[\"Siri Remote\",[%.0f,%.0f,0,0,0,0,0,0,0,%.0f,0,0,%d,%d,%d,%d,0],[%.2f,%.2f,0,0]]", m.buttonA.value, m.buttonMenu.value, m.buttonX.value,
    !h && y > .55, !h && y < -.55, h && x < -.55, h && x > .55, x, -y];
}
- (void)cuadro {
  if (!self.lista || self.enviando) return;
  NSArray *todos = GCController.controllers; NSMutableArray *vivos = [NSMutableArray array];
  for (GCController *c in todos) if (c.extendedGamepad) [vivos addObject:c];
  if (!vivos.count) for (GCController *c in todos) if (c.microGamepad) { [vivos addObject:c]; break; }
  for (NSUInteger i = 0; i < self.plazas.count; i++) if (![vivos containsObject:self.plazas[i]]) self.plazas[i] = NSNull.null;
  for (GCController *c in vivos) if (![self.plazas containsObject:c]) {
    NSUInteger k = [self.plazas indexOfObject:NSNull.null];
    if (k == NSNotFound) { if (self.plazas.count < 4) [self.plazas addObject:c]; } else self.plazas[k] = c;
    c.playerIndex = (GCControllerPlayerIndex)MIN([self.plazas indexOfObject:c], 3);
  }
  NSMutableArray *t = [NSMutableArray array]; for (id c in self.plazas) [t addObject:c == NSNull.null ? @"null" : [self leer:c]];
  NSString *s = [NSString stringWithFormat:@"window.KFJ_MANDOS&&KFJ_MANDOS([%@])", [t componentsJoinedByString:@","]];
  if ([s isEqualToString:self.ultimo]) return; // solo se avisa al cambiar algo
  self.ultimo = s; self.enviando = YES; [self js:s];
}

// ---------- mensajes de la página ----------
- (void)userContentController:(id)u didReceiveScriptMessage:(id)m { [self mensaje:[m valueForKey:@"body"]]; }
- (void)mensaje:(id)b {
  if ([b isKindOfClass:NSDictionary.class]) {
    NSString *t = b[@"t"];
    if ([t isEqual:@"voz"]) {
      [self.voz stopSpeakingAtBoundary:AVSpeechBoundaryImmediate]; NSString *x = b[@"x"]; if (![x isKindOfClass:NSString.class] || !x.length) return;
      AVSpeechUtterance *a = [AVSpeechUtterance speechUtteranceWithString:x]; a.voice = [AVSpeechSynthesisVoice voiceWithLanguage:b[@"l"] ?: @"es-MX"]; [self.voz speakUtterance:a];
    } else if ([t isEqual:@"calla"]) [self.voz stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
    else NSLog(@"KTV %@ %@", t, b[@"x"]);
  } else NSLog(@"KTV %@", b);
}
- (void)cargada { self.lista = YES; self.ultimo = nil; NSLog(@"KTV cargada"); }
- (void)fallo:(NSError *)e {
  if (e.code == NSURLErrorCancelled) return; NSLog(@"KTV fallo %@", e.localizedDescription);
  self.web.hidden = YES; self.aviso.text = @"No hay conexión con la Fiesta.\nRevisa el wifi del Apple TV. Se vuelve a intentar solo.\n\nNo connection. Retrying…";
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 6 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{ [self abrir]; });
}
- (void)webView:(id)w didFinishNavigation:(id)n { [self cargada]; }
- (void)webView:(id)w didFailProvisionalNavigation:(id)n withError:(NSError *)e { [self fallo:e]; }
- (void)webView:(id)w didFailNavigation:(id)n withError:(NSError *)e { [self fallo:e]; }
- (void)webViewWebContentProcessDidTerminate:(id)w { NSLog(@"KTV el sistema cerró la página; se abre otra vez"); [self abrir]; }
- (void)webViewDidFinishLoad:(id)w {
  NSString *js = [NSString stringWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"mandos" withExtension:@"js"] encoding:NSUTF8StringEncoding error:nil]; [self js:js ?: @""]; [self cargada];
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 4 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{ NSLog(@"KTV UIW %@", Llama(self.web, @"stringByEvaluatingJavaScriptFromString:", @"document.title")); });
}
- (void)webView:(id)w didFailLoadWithError:(NSError *)e { [self fallo:e]; }
@end

@interface App : UIResponder <UIApplicationDelegate>
@property (nonatomic, strong) UIWindow *window;
@end
@implementation App
- (BOOL)application:(UIApplication *)a didFinishLaunchingWithOptions:(NSDictionary *)o {
  a.idleTimerDisabled = YES;
  self.window = [[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
  self.window.rootViewController = [Pantalla new]; [self.window makeKeyAndVisible]; return YES;
}
@end
int main(int c, char **v) { @autoreleasepool { return UIApplicationMain(c, v, nil, @"App"); } }
