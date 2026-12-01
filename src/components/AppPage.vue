<template>
  <div class="app-page">
    <!-- Top Navbar -->
    <header class="top-nav">
      <IconButton name="menu" @click="toggle" />
      <router-link to="/" class="title-link">
        <img src="../assets/icon.svg" alt="Logo" class="logo" />
        <h2 class="title">
          <slot name="title"> BarryScoreboard </slot>
        </h2>
        <h3 class="sub-title">
          <slot name="sub-title"> {{ subTitle }} </slot>
        </h3>
      </router-link>
    </header>

    <!-- Backdrop (mobile + desktop overlay) -->
    <div v-if="isOpen" class="backdrop" @click="close" />

    <!-- Sidebar -->
    <aside :class="['sidebar', { open: isOpen }]">
      <div class="sidebar-header">
        <span>Menu</span>

        <IconButton
          name="x"
          :button-padding="0"
          class="close-btn"
          @click="close"
        />
      </div>
      <nav class="nav-links">
        <slot name="nav">
          <router-link to="/bracket">
            <Icon name="network" :size="18" class="rotate-90" />
            <span>Bracket</span>
          </router-link>
          <router-link to="/scoreboard">
            <Icon name="monitor" :size="18" />
            <span>Scoreboard</span>
          </router-link>
          <router-link to="/share">
            <Icon name="share" :size="18" />
            <span>Share App</span>
          </router-link>
          <button
            v-if="!isInstalled"
            class="install-link"
            type="button"
            @click="installOrShowHelp"
          >
            <Icon name="download" :size="18" />
            <span>Install App</span>
          </button>
          <div v-if="installHelpOpen" class="install-help">
            <p v-if="isIos">
              To install, tap your browser's Share button, then choose
              <strong>Add to Home Screen</strong>.
            </p>
            <p v-else>
              To install, open your browser menu and choose
              <strong>Install app</strong> or <strong>Add to Home screen</strong>,
              if available.
            </p>
          </div>
        </slot>
      </nav>
    </aside>

    <!-- Main Content -->
    <main ref="contentRef" class="content">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useBracketStore } from '../stores/bracket';

const route = useRoute();
const bracketStore = useBracketStore();

const contentRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const deferredInstallPrompt = ref<BeforeInstallPromptEvent | null>(null);
const isInstalled = ref(false);
const installHelpOpen = ref(false);
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standaloneQuery = window.matchMedia('(display-mode: standalone)');

function onBeforeInstallPrompt(event: Event) {
  event.preventDefault();
  deferredInstallPrompt.value = event as BeforeInstallPromptEvent;
}

function onAppInstalled() {
  isInstalled.value = true;
  deferredInstallPrompt.value = null;
  installHelpOpen.value = false;
}

async function installOrShowHelp() {
  if (!deferredInstallPrompt.value) {
    installHelpOpen.value = !installHelpOpen.value;
    return;
  }

  try {
    await deferredInstallPrompt.value.prompt();
    const choice = await deferredInstallPrompt.value.userChoice;
    if (choice.outcome === 'accepted') {
      installHelpOpen.value = false;
    }
  } finally {
    deferredInstallPrompt.value = null;
  }
}

function onDisplayModeChange(event: MediaQueryListEvent) {
  isInstalled.value = event.matches;
}

onMounted(() => {
  isInstalled.value = standaloneQuery.matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
  window.addEventListener('appinstalled', onAppInstalled);
  standaloneQuery.addEventListener('change', onDisplayModeChange);
});

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
  window.removeEventListener('appinstalled', onAppInstalled);
  standaloneQuery.removeEventListener('change', onDisplayModeChange);
});

function toggle() {
  isOpen.value = !isOpen.value;
}

function close() {
  isOpen.value = false;
}

const subTitle = computed(() => {
  switch (route.name) {
    case 'bracket':
      return '| Brackets';
    case 'bracket-create':
      return '| Create Bracket';
    case 'bracket-manage': {
      const bracketName = bracketStore.currentBracket?.name;
      return `| ${bracketName ?? 'Bracket'}`;
    }
    case 'share':
      return '| Share App';
    default:
      return undefined;
  }
});

function scrollToBottom() {
  contentRef.value?.scrollTo({
    top: contentRef.value.scrollHeight,
    behavior: 'smooth',
  });
}

watch(isOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : '';
});

watch(route, () => {
  isOpen.value = false;
});

provide('scrollToBottom', scrollToBottom);
</script>

<style scoped>
.app-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.top-nav {
  display: flex;
  align-items: center;
  gap: 12px;

  height: 56px;
  padding: 0 16px;

  background: var(--bg);
  border-bottom: 1px solid var(--border);

  position: sticky;
  top: 0;
  z-index: 1250;
}

.title-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: inherit;
  min-width: 0;
}

.logo {
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
}

.title,
.sub-title {
  margin: 0;
  min-width: 0;
  line-height: 1.1;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.title {
  font-size: 18px;
  font-weight: 500;

  flex-shrink: 1;
}

.sub-title {
  font-size: 14px;
  opacity: 0.75;

  flex-shrink: 1;
}

/* Sidebar */
.sidebar {
  position: fixed;
  top: 56px;
  left: 0;
  height: calc(100vh - 56px);
  overflow-y: auto;
  background: var(--bg);
  border-right: 1px solid var(--border);
  transform: translateX(-100%);
  transition: transform 0.25s ease;
  z-index: 1200;
}

/* Open state */
.sidebar.open {
  transform: translateX(0);
}

.sidebar-header {
  position: sticky;
  top: 0;
  background: var(--bg);
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text-h);
  font-size: 16px;
}

.close-btn {
  color: var(--text-h);
}

/* Desktop */
@media (min-width: 768px) {
  .sidebar {
    width: 260px;
  }
}

/* Mobile */
@media (max-width: 767px) {
  .sidebar {
    width: 100%;
  }
}

/* Backdrop */
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1150;
}

/* Nav links */
.nav-links {
  display: flex;
  flex-direction: column;
  padding: 16px;
  gap: 12px;
}

.nav-links a {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text-h);
  padding: 8px;
  border-radius: 6px;
  font-size: 16px;
}

.nav-links a:hover {
  background: var(--accent-bg);
}

.nav-links a.router-link-active {
  font-weight: bold;
  background: var(--accent-bg);
}

.install-link {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px;
  border: 0;
  border-radius: 6px;
  color: var(--text-h);
  background: transparent;
  font: inherit;
  font-size: 16px;
  text-align: left;
  cursor: pointer;
}

.install-link:hover {
  background: var(--accent-bg);
}

.install-help {
  margin: 0 8px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--code-bg);
  font-size: 0.85rem;
  line-height: 1.5;
}

/* Content */
.content {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: auto;
  padding: 16px;
}
</style>
