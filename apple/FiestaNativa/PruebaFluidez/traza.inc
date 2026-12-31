#include <TargetConditionals.h>

// Sólo se añade a la compilación local del simulador en la prueba de Hermes.
// No interceptar señales en el juego distribuido ni omitir el cierre original.
#if TARGET_OS_SIMULATOR
#include <signal.h>
#include <unistd.h>
#include <mach-o/dyld.h>
#include <sys/ucontext.h>
#include <cstdio>
#include <cstdint>
static uintptr_t ktvBase;
static void ktvFallo(int s, siginfo_t *detalle, void *estado) {
  // No usar el asignador, Objective-C, symbolication o un candado durante el fallo.
  char linea[256] = "KTV SENAL";
  size_t i = 9;
  auto valor = [&](uintptr_t v) {
    linea[i++] = ' ';
    for (int k = 60; k >= 0; k -= 4) linea[i++] = "0123456789abcdef"[(v >> k) & 15];
  };
  valor(s);
  valor(detalle->si_code);
#if defined(__arm64__)
  const auto &cpu = static_cast<ucontext_t *>(estado)->uc_mcontext->__ss;
  valor(cpu.__pc - ktvBase);
  valor(cpu.__lr - ktvBase);
#endif
  linea[i++] = '\n';
  (void)write(STDERR_FILENO, linea, i);
  // SA_RESETHAND restaura el tratamiento normal antes de la siguiente señal.
  raise(s);
}
__attribute__((constructor)) static void ktvPrepara() {
  ktvBase = reinterpret_cast<uintptr_t>(_dyld_get_image_header(0));
  struct sigaction a = {};
  a.sa_sigaction = ktvFallo;
  a.sa_flags = SA_SIGINFO | SA_RESETHAND;
  sigemptyset(&a.sa_mask);
  for (int s : {SIGABRT, SIGSEGV, SIGBUS, SIGTRAP, SIGILL, SIGFPE, SIGTERM, SIGPIPE}) {
    struct sigaction previa = {};
    if (!sigaction(s, nullptr, &previa) && previa.sa_handler == SIG_DFL) sigaction(s, &a, nullptr);
  }
  fprintf(stderr, "KTV TRAZA lista\n");
}
#endif
