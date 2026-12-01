import {
  ArrowBigLeft,
  ArrowBigRight,
  Check,
  Copy,
  Download,
  Frame,
  Menu,
  Minus,
  Monitor,
  Network,
  Pencil,
  Plus,
  RotateCcw,
  Share2,
  Trash,
  Trophy,
  X,
} from '@lucide/vue';
import Baseball from './Baseball.vue';
import Basketball from './Basketball.vue';
import Football from './Football.vue';

const icons = {
  // Lucide Icons
  arrowBigLeft: ArrowBigLeft,
  arrowBigRight: ArrowBigRight,
  check: Check,
  copy: Copy,
  download: Download,
  frame: Frame,
  menu: Menu,
  minus: Minus,
  monitor: Monitor,
  network: Network,
  pencil: Pencil,
  plus: Plus,
  rotateCcw: RotateCcw,
  share: Share2,
  trash: Trash,
  trophy: Trophy,
  x: X,

  // Custom Icons
  baseball: Baseball,
  basketball: Basketball,
  football: Football,
} as const;

export default icons;

export type IconName = keyof typeof icons;
