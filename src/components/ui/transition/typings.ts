/*
 * @Author: kasuie
 * @Date: 2024-06-06 21:24:37
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-11 17:16:05
 * @Description:
 */
import { TransitionsProps } from "@kasuie/utils";
import type { HTMLAttributes, ReactNode } from "react";

export interface BaseTransitionProps extends HTMLAttributes<HTMLElement> {
  duration?: number;

  timeout?: {
    exit?: number;
    enter?: number;
  };

  delay?: number;

  animate?: boolean;

  transitionkey?: TransitionsProps;

  animation?: {
    enter?: { duration?: number; delay?: number };
    exit?: { duration?: number; delay?: number };
  };

  lcpOptimization?: boolean;
  as?: string;
  children?: ReactNode;
}
