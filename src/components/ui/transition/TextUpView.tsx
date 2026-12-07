/*
 * @Author: kasuie
 * @Date: 2024-06-11 14:12:32
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-11 20:29:31
 * @Description:
 */
"use client";

import React from "react";
import type { ElementType, FC, JSX } from "react";

export const TextUpView: FC<
  {
    text?: string;
    children?: string | React.ReactNode;
    appear?: boolean;
    as?: string;
    rootAs?: string;
    eachDelay?: number;
    initialDelay?: number;
  } & JSX.IntrinsicElements["div"]
> = (props) => {
  const {
    appear = true,
    eachDelay = 0.1,
    initialDelay = 0,
    children,
    text,
    rootAs = "div",
    as = "div",
    ...rest
  } = props;

  const RootElement = rootAs as ElementType;
  const CharElement = as as ElementType;

  if (!appear) {
    return <div {...rest}>{text ?? children}</div>;
  }

  return (
    <RootElement {...rest}>
      {Array.from(text ?? (children as string)).map((char, i) => (
        <CharElement
          key={i}
          className="inline-block whitespace-pre"
          style={{
            animation: `mio-char 0.35s cubic-bezier(0.34, 1.3, 0.64, 1) ${
              i * eachDelay + initialDelay
            }s backwards`,
          }}
        >
          {char}
        </CharElement>
      ))}
    </RootElement>
  );
};
