<template><div class="multiline" /></template>
<style scoped>
.multiline::before {
  /* le parseur doit ignorer ce commentaire sans perdre les lignes */
  background:
    radial-gradient(20px 20px at 50% 50%, color-mix(in srgb, #fff 50%, transparent), transparent 73%),
    linear-gradient(180deg, #101010, #202020);
  border-inline-start:
    1px solid
    #ffffff;
  box-shadow:
    0 3px 8px rgb(0 0 0 / 8%),
    0 0 0 1px color-mix(in srgb, #fff 40%, transparent);
  outline:
    1px solid #ff00aa;
  backdrop-filter:
    blur(10px);
  filter:
    blur(2px);
  border-radius:
    12px;
}
</style>
