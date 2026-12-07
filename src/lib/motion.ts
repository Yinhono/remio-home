/*
 * @Author: kasuie
 * @Date: 2024-05-30 10:45:37
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-28 10:47:10
 * @Description: 入场动画参数，原 framer-motion 版已改为 CSS 动画，
 * MotionSpec 描述 from 状态，Anim 组件据此生成 mio-enter 动画。
 */
export interface MotionSpec {
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  duration: number;
  delay: number;
}

export const showMotion: MotionSpec = {
  y: -100,
  duration: 0.5,
  delay: 0,
};

export const getMotion = (
  gap: number = 0.3,
  index: number = 0,
  duration: number = 0.3,
  animate: boolean = true,
  key: string = "toBottom"
): MotionSpec | undefined => {
  if (!animate) return undefined;
  return {
    y: key === "toTop" ? 30 : -100,
    duration,
    delay: Math.max(gap * index - gap / 2, 0),
  };
};

export interface BgVariant {
  initial: { opacity: number; x?: number; y?: number; scale?: number };
  animate: { opacity: number; x?: number; y?: number; scale?: number };
  exit: { opacity: number; x?: number; y?: number; scale?: number };
}

export const variants: Record<string, BgVariant> = {
  default: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  toBottom: {
    initial: { opacity: 0.5, y: -15, scale: 1 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0.5, y: 15, scale: 1 },
  },
  toTop: {
    initial: { opacity: 0.5, y: 15, scale: 1 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0.5, y: -15, scale: 1 },
  },
  toLeft: {
    initial: { opacity: 0.5, x: 15, scale: 1 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0.5, x: -15, scale: 1 },
  },
  toRight: {
    initial: { opacity: 0.5, x: -15, scale: 1 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0.5, x: 15, scale: 1 },
  },
  toIn: {
    initial: { opacity: 0.5, scale: 1.1 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 0.9 },
  },
  toOut: {
    initial: { opacity: 0.5, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 1.1 },
  },
  toInOut: {
    initial: { opacity: 0.5, scale: 1.1 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 1.1 },
  },
  toOutIn: {
    initial: { opacity: 0.5, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 0.9 },
  },
};
