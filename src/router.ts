import { createRouter, createWebHistory } from 'vue-router';
import { useBracketStore } from './stores/bracket';
import { useScoreboardStore } from './stores/scoreboard';

import HomeView from './views/HomeView.vue';
import BracketView from './views/bracket/BracketView.vue';
import BracketCreate from './views/bracket/BracketCreate.vue';
import BracketManage from './views/bracket/BracketManage.vue';
import ScoreboardView from './views/scoreboard/ScoreboardView.vue';
import ScoreboardPlay from './views/scoreboard/ScoreboardPlay.vue';
import ShareView from './views/ShareView.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/bracket',
    name: 'bracket',
    component: BracketView,
  },
  {
    path: '/bracket/create',
    name: 'bracket-create',
    component: BracketCreate,
  },
  {
    path: '/bracket/edit',
    name: 'bracket-edit',
    component: BracketCreate,
    beforeEnter: () => {
      const store = useBracketStore();

      if (!store.currentBracket) {
        return { name: 'bracket' };
      }
    },
  },
  {
    path: '/bracket/manage',
    name: 'bracket-manage',
    component: BracketManage,
    beforeEnter: () => {
      const store = useBracketStore();

      if (!store.currentBracket) {
        return { name: 'bracket' };
      }
    },
  },
  {
    path: '/share',
    name: 'share',
    component: ShareView,
  },
  {
    path: '/scoreboard',
    name: 'scoreboard',
    component: ScoreboardView,
  },
  {
    path: '/scoreboard/play',
    name: 'scoreboard-play',
    component: ScoreboardPlay,
    beforeEnter: () => {
      const store = useScoreboardStore();

      if (!store.scoreboard) {
        return { name: 'scoreboard' };
      }
    },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
