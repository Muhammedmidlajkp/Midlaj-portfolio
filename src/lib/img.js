// URL of a file in public/img, with its content version (scripts/img-versions.mjs).
//   img('weddesy', '640.avif') -> /img/weddesy-640.avif?v=3f9a1c
export const img = (set, file) => `/img/${set}-${file}?v=${__IMG_VERSIONS__[set]}`;
