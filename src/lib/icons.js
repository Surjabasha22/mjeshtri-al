import {
  Zap, Droplets, BrickWall, Hammer, PaintRoller, Laptop, Ellipsis, Wrench,
  Cog, HardHat, Briefcase, Car, Trees, Scissors, Sparkles,
} from 'lucide-react';

const map = {
  zap: Zap,
  droplets: Droplets,
  'brick-wall': BrickWall,
  hammer: Hammer,
  'paint-roller': PaintRoller,
  laptop: Laptop,
  ellipsis: Ellipsis,
  wrench: Wrench,
  cog: Cog,
  'hard-hat': HardHat,
  briefcase: Briefcase,
  car: Car,
  trees: Trees,
  scissors: Scissors,
  sparkles: Sparkles,
};

export function getIcon(name) {
  return map[name] || Ellipsis;
}
