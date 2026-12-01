<template>
  <section class="share-page">
    <section class="intro">
      <h2>
        <Icon name="share" :size="18" />
        Share
      </h2>
      <p>
        Let someone scan this code or share the link to open BarryScoreboard on
        their device. They can install their own copy from there.
      </p>
    </section>

    <div class="share-card">
      <div class="qr-frame" aria-live="polite">
        <img
          v-if="qrCodeUrl"
          :src="qrCodeUrl"
          alt="QR code linking to BarryScoreboard"
          class="qr-code"
        />
        <p v-else-if="qrError" class="qr-error">{{ qrError }}</p>
        <p v-else class="qr-loading">Generating QR code…</p>
      </div>

      <p class="share-hint">Scan with your phone's camera to open the app.</p>

      <div class="share-url">
        <span>{{ appUrl }}</span>
      </div>

      <div class="share-actions">
        <button class="primary-btn flex-btn" type="button" @click="shareApp">
          <Icon name="share" :size="18" />
          Share app
        </button>
        <button class="secondary-btn flex-btn" type="button" @click="copyLink">
          <Icon name="copy" :size="18" />
          {{ copied ? 'Copied!' : 'Copy link' }}
        </button>
      </div>
      <p v-if="feedback" class="share-feedback" role="status">
        {{ feedback }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import QRCode from 'qrcode';

const appUrl = computed(
  () => new URL(import.meta.env.BASE_URL, window.location.origin).href,
);
const qrCodeUrl = ref('');
const qrError = ref('');
const copied = ref(false);
const feedback = ref('');

onMounted(async () => {
  try {
    qrCodeUrl.value = await QRCode.toDataURL(appUrl.value, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 280,
      color: {
        dark: '#111827',
        light: '#ffffff',
      },
    });
  } catch {
    qrError.value =
      'The QR code could not be generated. You can still copy the link below.';
  }
});

async function copyLink() {
  try {
    await navigator.clipboard.writeText(appUrl.value);
    copied.value = true;
    feedback.value = 'Link copied to clipboard.';
    window.setTimeout(() => (copied.value = false), 2000);
  } catch {
    feedback.value =
      'Could not access the clipboard. Please copy the link above.';
  }
}

async function shareApp() {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'BarryScoreboard',
        text: 'Try BarryScoreboard for tournament brackets and live scores.',
        url: appUrl.value,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        feedback.value =
          'Sharing was unavailable. You can copy the link instead.';
      }
    }
  } else {
    await copyLink();
    feedback.value =
      'Native sharing is not available here, so the link was copied instead.';
  }
}
</script>

<style scoped>
.share-page {
  max-width: 680px;
  margin: 0 auto;
  padding: 8px 8px 32px;
}

.intro {
  text-align: center;
  margin: 8px auto 32px;
}

.intro h2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.share-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  padding: 28px 20px;
  border: 1px solid var(--card-border);
  border-radius: 16px;
  background: var(--card-bg);
  box-shadow: var(--card-shadow);
}

.qr-frame {
  display: grid;
  place-items: center;
  width: min(100%, 320px);
  min-height: 280px;
  padding: 12px;
  box-sizing: border-box;
  border-radius: 12px;
  background: #fff;
}

.qr-code {
  display: block;
  width: 100%;
  height: auto;
  image-rendering: pixelated;
}

.qr-loading,
.qr-error {
  color: #374151;
  text-align: center;
  font-size: 0.9rem;
}

.share-hint {
  text-align: center;
  font-size: 0.9rem;
  opacity: 0.75;
}

.share-url {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  overflow-wrap: anywhere;
  text-align: center;
  color: var(--text-h);
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 0.85rem;
}

.share-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

.share-feedback {
  min-height: 1.3em;
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.85rem;
}

@media (max-width: 480px) {
  .share-card {
    padding: 20px 14px;
  }

  .share-actions {
    width: 100%;
  }

  .share-actions button {
    flex: 1;
    justify-content: center;
  }
}
</style>
