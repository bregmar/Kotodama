#import <UIKit/UIKit.h>
#import <dlfcn.h>
#import <objc/message.h>

@interface Puente : NSObject @end
@implementation Puente
- (void)userContentController:(id)c didReceiveScriptMessage:(id)m { NSLog(@"KTV %@", [m valueForKey:@"body"]); }
- (void)webView:(id)w didFinishNavigation:(id)n { NSLog(@"KTV cargada"); }
- (void)webView:(id)w didFailProvisionalNavigation:(id)n withError:(NSError *)e { NSLog(@"KTV fallo %@", e); }
- (void)webView:(id)w didFailNavigation:(id)n withError:(NSError *)e { NSLog(@"KTV fallo2 %@", e); }
- (void)webViewWebContentProcessDidTerminate:(id)w { NSLog(@"KTV proceso cerrado"); }
- (void)webViewDidFinishLoad:(id)w { dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 4*NSEC_PER_SEC), dispatch_get_main_queue(), ^{
  NSLog(@"KTV UIW %@", ((id(*)(id,SEL,id))objc_msgSend)(w, NSSelectorFromString(@"stringByEvaluatingJavaScriptFromString:"), @"document.title")); }); }
- (void)webView:(id)w didFailLoadWithError:(NSError *)e { NSLog(@"KTV UIW fallo %@", e); }
@end

@interface App : UIResponder <UIApplicationDelegate>
@property (nonatomic, strong) UIWindow *window;
@property (nonatomic, strong) Puente *puente;
@end
@implementation App
- (BOOL)application:(UIApplication *)a didFinishLaunchingWithOptions:(NSDictionary *)o {
  self.window = [[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
  UIViewController *vc = [UIViewController new]; self.window.rootViewController = vc; [self.window makeKeyAndVisible];
  void *h = dlopen("/System/Library/Frameworks/WebKit.framework/WebKit", RTLD_NOW);
  if (!h) h = dlopen("/System/Library/PrivateFrameworks/WebKit.framework/WebKit", RTLD_NOW);
  Class W = NSClassFromString(@"WKWebView"), U = NSClassFromString(@"UIWebView");
  NSLog(@"KTV tvOS %@ dlopen %p %s WK %@ UIW %@", UIDevice.currentDevice.systemVersion, h, h ? "" : dlerror(), W, U);
  self.puente = [Puente new];
  NSURL *url = [NSBundle.mainBundle URLForResource:@"sonda" withExtension:@"html"];
  BOOL viejo = [NSProcessInfo.processInfo.arguments containsObject:@"-uiweb"];
  if (W && !viejo) {
    id cfg = [NSClassFromString(@"WKWebViewConfiguration") new];
    id ucc = [cfg valueForKey:@"userContentController"];
    ((void(*)(id,SEL,id,id))objc_msgSend)(ucc, NSSelectorFromString(@"addScriptMessageHandler:name:"), self.puente, @"kotodama");
    UIView *w = ((id(*)(id,SEL,CGRect,id))objc_msgSend)([W alloc], NSSelectorFromString(@"initWithFrame:configuration:"), vc.view.bounds, cfg);
    [w setValue:self.puente forKey:@"navigationDelegate"]; [vc.view addSubview:w];
    ((id(*)(id,SEL,id,id))objc_msgSend)(w, NSSelectorFromString(@"loadFileURL:allowingReadAccessToURL:"), url, url.URLByDeletingLastPathComponent);
  } else if (U) {
    UIView *w = [[U alloc] initWithFrame:vc.view.bounds]; [w setValue:self.puente forKey:@"delegate"]; [vc.view addSubview:w];
    ((void(*)(id,SEL,id))objc_msgSend)(w, NSSelectorFromString(@"loadRequest:"), [NSURLRequest requestWithURL:url]);
  }
  return YES;
}
@end
int main(int c, char **v) { @autoreleasepool { return UIApplicationMain(c, v, nil, @"App"); } }
