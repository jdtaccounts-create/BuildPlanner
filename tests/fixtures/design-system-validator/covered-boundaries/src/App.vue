<template>
  <DcColoredFrost class="slot-card" data-frost-surface data-liquid-emitter :style="{ background: 'linear-gradient(#fff, #000)' }" />
  <section class="level-shell"><DcQuasarFieldAdapter class="search-covered" /></section>
  <button class="clear-legacy" :style="dynamicClearGeometry" />
</template>
<style scoped>
.slot-card.fm-exotic:hover {
  background:
    linear-gradient(180deg, #ff00aa, #000000);
  box-shadow:
    0 0 12px #ff00aa;
}
.slot-card.fm-overmage { background: #150018; }
.slot-card.preset-gradient[semantic-state="danger"]:active { border-color: #c80000; }
.slot-card::before { border: 1px solid #ff00aa; }
.search-covered { border: 1px solid #fff !important; }
.level-shell { background: #202020; }
.clear-legacy { background: #101010; }
@media (max-width: 1400px) { .slot-card { width: 72px; height: 72px; } }
</style>
