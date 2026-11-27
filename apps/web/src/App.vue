<script setup>
import { useCssModule } from 'vue';
import Navbar from '@/components/navigation/Navbar.vue';
// import { Hello } from '@repo/ui';

const style = useCssModule();
</script>

<template>
    <div class="h-dvh flex flex-col bg-surface-default">
        <Navbar />

        <main
            class="grow px-6 py-4"
            :class="style.main"
        >
            <RouterView />
        </main>
    </div>
</template>

<style module>
.main {
    background: #020617;
    background: linear-gradient(140deg, #020617, #111827, #312e81);
}
</style>
