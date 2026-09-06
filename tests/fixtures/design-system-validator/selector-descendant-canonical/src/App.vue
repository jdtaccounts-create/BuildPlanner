<template>
  <DcColoredFrost class="sample-shell"><span><img alt=""></span></DcColoredFrost>
</template>
<style>
.sample-shell:not(.selected) img,
.sample-shell > span > img,
.dc-frost-colored img,
:is(.sample-shell > img, .dc-frost-colored > img),
img:not(.sample-shell):has(+ .sample-shell),
img[data-description=".sample-shell, .dc-frost-colored"] {
  filter: grayscale(var(--dc-deemphasized-grayscale));
}
</style>
