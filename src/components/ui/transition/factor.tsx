/*
 * @Author: kasuie
 * @Date: 2024-06-06 21:23:41
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-11 17:28:55
 * @Description:
 */
"use client";

import { forwardRef, memo, useEffect, useRef } from "react";
import type { ElementType, PropsWithChildren } from "react";
import type { BaseTransitionProps } from "./typings";

export interface TransitionTarget {
  x?: number;
  y?: number;
  translateX?: number;
  translateY?: number;
  scale?: number;
  opacity?: number;
}

export interface TransitionViewParams {
  from?: TransitionTarget;
  to?: TransitionTarget;
  initial?: TransitionTarget;
  preset?: { type?: string; stiffness?: number; damping?: number };
}

const toFrame = (t?: TransitionTarget): Keyframe => {
  if (!t) return {};
  const x = t.x ?? t.translateX ?? 0;
  const y = t.y ?? t.translateY ?? 0;
  const frame: Keyframe = {
    transform: `translate(${x}px, ${y}px) scale(${t.scale ?? 1})`,
  };
  if (t.opacity !== undefined) frame.opacity = t.opacity;
  return frame;
};

// 原 framer-motion spring(stiffness 300, damping 20) 的近似曲线，带一点回弹
const SPRING_EASING = "cubic-bezier(0.34, 1.3, 0.64, 1)";

export const createTransitionView = (params: TransitionViewParams) => {
  const { from, to, initial } = params;

  const TransitionView = forwardRef<
    HTMLElement,
    PropsWithChildren<BaseTransitionProps>
  >((props, ref) => {
    const {
      timeout = {},
      duration = 0.5,
      animate = true,
      animation = {},
      as = "div",
      delay = 0,
      lcpOptimization = false,
      transitionkey,
      style,
      ...rest
    } = props;

    const { enter = delay } = timeout;
    const Tag = as as ElementType;
    const innerRef = useRef<HTMLElement | null>(null);

    // SSR 先把 from 状态写进内联样式，hydration 前元素就是隐藏的，
    // 否则 JS 没跑到之前元素会先露出来再跳回去播动画（原 framer-motion 也是 SSR 写 initial）。
    const fromFrame = toFrame(initial || from);
    const initialStyle: Record<string, string | number> = animate
      ? {
          ...(fromFrame.opacity !== undefined && fromFrame.opacity !== null
            ? { opacity: fromFrame.opacity as string | number }
            : {}),
          transform: fromFrame.transform as string,
        }
      : {};

    useEffect(() => {
      const el = innerRef.current;
      if (!animate || !el) return;
      const anim = el.animate([toFrame(initial || from), toFrame(to)], {
        duration: (animation.enter?.duration ?? duration) * 1000,
        delay: enter,
        easing: SPRING_EASING,
        fill: "backwards",
      });
      // 动画结束后清掉 SSR 的 from 内联样式，不然 fill 失效后元素会弹回隐藏状态
      anim.onfinish = () => {
        el.style.opacity = "";
        el.style.transform = "";
      };
      return () => {
        anim.cancel();
        el.style.opacity = "";
        el.style.transform = "";
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <Tag
        ref={(node: HTMLElement | null) => {
          innerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as any).current = node;
        }}
        style={{ ...initialStyle, ...style }}
        {...rest}
      >
        {props.children}
      </Tag>
    );
  });
  TransitionView.displayName = `forwardRef(TransitionView)`;
  const MemoedTransitionView = memo(TransitionView);
  MemoedTransitionView.displayName = `MemoedTransitionView`;
  return MemoedTransitionView;
};
