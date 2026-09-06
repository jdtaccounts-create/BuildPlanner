<template>
  <DcColoredFrost class="sample-shell">
    <DcCompactControl class="nested-control" />
    <span class="legacy-descendant" />
  </DcColoredFrost>
</template>
<style>
.sample-shell {
  filter: grayscale(var(--dc-deemphasized-grayscale));
  box-shadow: 0 0 12px #000;
  background: #121212;
  border: 1px solid #fff;
  border-radius: 6px;
}
.sample-shell > .nested-control { filter: blur(2px); opacity: .5; }
.sample-shell > .legacy-descendant { background: #112233; }
:is(.sample-shell, .unrelated):hover { filter: grayscale(var(--dc-deemphasized-grayscale)); }
:where(.sample-shell):focus-visible { box-shadow: 0 0 8px #fff; }
.sample-shell::before { background: #000; }
.sample-shell img, .sample-shell:active { border-color: #000; }
.dc-frost-colored { filter: grayscale(var(--dc-deemphasized-grayscale)); }
</style>
