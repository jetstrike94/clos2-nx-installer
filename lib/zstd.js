// ssasr-nx-installer (2026-11-28, the user: "make sure the installer gives the shaders compressed to save space ... like
// banjo"): the shaders' GLSL compressed against the release's dictionary (release/deko3d_glsl.dict, the native
// package's, trained on the shaders' GLSL), one zstd frame per shader, with wasm/zstd (wasm/src/zstd). The NRO reads
// such a package whole into memory (banjo_renut_deko3d.cpp OpenInstalled: version 2 with a dictionary), so it never
// reads a shader from the card while the game runs, and the package is about a tenth of the raw one (589 MB of GLSL to
// about 52 MB at level 9). banjo-nx's NRO does the same at its first start (renut-nx 2026-11-01); here the page does it.
export const GLSL_LEVEL = 9;

// clos2-nx-installer (2026-12-25): a dictionary made here from the player's own shaders (manifest build.own_dicts), so that the
// release carries no piece of the game: `count` of the items, evenly spread, one after the other, cut at `size` bytes. It has no
// zstd magic number, so zstd takes it as plain content (ZSTD_createCDict here, ZSTD_createDDict in the NRO). On this game it packs
// as well as the trained one: the texts 10.9 times at 1 MB, the compiled variants 4.8 times at 512 KB (trained, 128 KB: 11.3 and 4.3).
export function spread(items, count) {
  const n = Math.min(count, items.length);
  return Array.from({ length: n }, (_, i) => items[Math.floor((i * items.length) / n)]);
}
export function joinDict(pieces, size) {
  const out = new Uint8Array(Math.min(size, pieces.reduce((n, p) => n + p.length, 0)));
  let at = 0;
  for (const p of pieces) {
    if (at === out.length) break;
    const part = p.subarray(0, out.length - at);
    out.set(part, at);
    at += part.length;
  }
  return out;
}

// mod: wasm/zstd.mjs's module; dict: the dictionary's bytes. Returns { dict, compress(bytes) -> Uint8Array frame }.
export function zstdPacker(mod, dict, level = GLSL_LEVEL) {
  const dp = mod._zs_malloc(dict.length);
  mod.HEAPU8.set(dict, dp);  // the dictionary is copied into zstd's own (ZSTD_createCDict); this copy stays for its life
  if (mod._zs_dict(dp, dict.length, level) !== 0) throw new Error('zstd: the shaders\' dictionary was refused');
  const compress = (bytes) => {
    const src = mod._zs_malloc(bytes.length);
    mod.HEAPU8.set(bytes, src);  // HEAPU8 read after each malloc: memory growth replaces it
    const cap = mod._zs_bound(bytes.length);
    const dst = mod._zs_malloc(cap);
    const n = mod._zs_compress(dst, cap, src, bytes.length);
    const out = n ? mod.HEAPU8.slice(dst, dst + n) : null;
    mod._zs_free(src);
    mod._zs_free(dst);
    if (!out) throw new Error('zstd: a shader could not be compressed');
    return out;
  };
  return { dict, compress };
}
