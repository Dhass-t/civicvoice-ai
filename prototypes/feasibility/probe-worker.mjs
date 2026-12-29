try {
  await WebAssembly.instantiate(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0));
  self.postMessage(true);
} catch {
  self.postMessage(false);
}
