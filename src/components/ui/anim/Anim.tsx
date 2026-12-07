import type { CSSProperties, ElementType, ReactNode } from "react";
import type { MotionSpec } from "@/lib/motion";

/**
 * 入场动画容器，替代 framer-motion 的 motion.*。
 * motion 描述 from 状态，动画用 globals.css 的 mio-enter 关键帧，
 * fill backwards 只在延迟和播放期间生效，结束后不覆盖 hover 等类样式。
 * extraAnimation 用于和类上的常驻动画（如头像 glint）叠加。
 */
export function Anim({
  as: Tag = "div",
  motion,
  extraAnimation,
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  motion?: MotionSpec;
  extraAnimation?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [key: string]: any;
}) {
  const parts: string[] = [];
  const vars: Record<string, string> = {};
  if (motion) {
    parts.push(
      `mio-enter ${motion.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${motion.delay}s backwards`
    );
    vars["--anim-x"] = `${motion.x ?? 0}px`;
    vars["--anim-y"] = `${motion.y ?? 0}px`;
    vars["--anim-scale"] = `${motion.scale ?? 1}`;
    vars["--anim-opacity"] = `${motion.opacity ?? 0}`;
  }
  if (extraAnimation) parts.push(extraAnimation);
  const animStyle: CSSProperties = parts.length
    ? ({ animation: parts.join(", "), ...vars } as CSSProperties)
    : {};
  return (
    <Tag style={{ ...animStyle, ...style }} {...rest}>
      {children}
    </Tag>
  );
}
