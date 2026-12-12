<script setup lang="ts">
const { machine } = useChoices()
const year = useRuntimeConfig().public.buildYear
</script>

<template>
  <div class="font-sans text-[17px] leading-[1.65] text-neutral-950">
    <a href="#page" class="skip">Skip to the page</a>
    <header class="edges border-b border-neutral-200 py-[18px]">
      <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <NuxtLink to="/" class="display text-[40px] no-underline">AC6502 Docs</NuxtLink>
        <nav aria-label="AC6502" class="flex flex-wrap items-center gap-x-[22px] gap-y-2">
          <SearchBox />
          <ul class="flex flex-wrap items-center gap-x-[22px] gap-y-2 text-[15px] font-medium">
            <li v-for="[label, href, shown] in [
              ['Website', `https://ac6502.org/${machine}`],
              ['Emulator', 'https://emulator.ac6502.org', 'not-kim'],
              ['KIMulator', 'https://kimulator.ac6502.org', 'only-kim'],
              ['GitHub', 'https://github.com/AC6502'],
            ]" :key="label" :class="shown">
              <a :href="href" class="no-underline hover:text-neutral-600 hover:underline">{{ label }}</a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
    <MachineMenu />
    <slot />
    <footer class="edges bg-neutral-950 py-10 text-sm text-neutral-400">
      <div class="flex flex-wrap items-center justify-between gap-6">
        <span class="display text-[32px] text-white">AC6502</span>
        <span>Open-source hardware and software. Designed by A.C. Wright.</span>
        <span>© {{ year }} A.C. Wright Design</span>
      </div>
    </footer>
  </div>
</template>
