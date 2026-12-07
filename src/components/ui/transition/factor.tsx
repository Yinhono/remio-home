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
      ...rest
    } = props;

    const { enter = delay } = timeout;
    const Tag = as as ElementType;
    const innerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      const el = innerRef.current;
      if (!animate || !el) return;
      const anim = el.animate([toFrame(initial || from), toFrame(to)], {
        duration: (animation.enter?.duration ?? duration) * 1000,
        delay: enter,
        easing: SPRING_EASING,
        fill: "backwards",
      });
      return () => anim.cancel();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <Tag
        ref={(node: HTMLElement | null) => {
          innerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as any).current = node;
        }}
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
