/*
 * @Author: kasuie
 * @Date: 2024-08-17 10:47:06
 * @LastEditors: kasuie
 * @LastEditTime: 2024-10-22 21:33:33
 * @Description:
 */
"use client";
import { ExternalLink, Setting } from "@kasuie/icon";
import { clsx } from "@kasuie/utils";
import { Anim } from "@/components/ui/anim/Anim";
import type { MotionSpec } from "@/lib/motion";
import { ThemeSwitcher } from "../ui/switcher/ThemeSwitcher";
import { getMotion, showMotion } from "@/lib/motion";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import dynamic from "next/dynamic";

const MuteSwitcher = dynamic(
  async () =>
    (await import("@/components/ui/switcher/MuteSwitcher")).MuteSwitcher
);

export function Controller({
  motions,
  theme,
  hasMedia,
  handleMuteUnmute,
}: {
  motions?: MotionSpec;
  theme?: string;
  hasMedia?: boolean;
  handleMuteUnmute?: Function;
}) {
  const { setTheme } = useTheme();

  useEffect(() => {
    // Touch devices have no hover, so the gear panel is unreachable.
    // Follow the system theme instead of offering a manual toggle.
    if (window.matchMedia("(pointer: coarse)").matches) {
      setTheme("system");
    }
  }, []);

  const hidden = !hasMedia && theme != "switcher";

  return (
    <Anim
      motion={motions}
      className={clsx(
        "group fixed bottom-6 right-6 z-10 flex cursor-pointer select-none flex-col items-center justify-center gap-2 whitespace-nowrap text-sm text-white/90 [@media(pointer:coarse)]:hidden",
        {
          hidden: hidden,
        }
      )}
    >
      <div className="hidden h-0 flex-col gap-2 duration-300 group-hover:flex group-hover:h-auto">
        <ThemeSwitcher theme={theme} />
        {hasMedia && <MuteSwitcher onSwitch={handleMuteUnmute} />}
      </div>
      <div className="px-2">
        <Setting size={22} />
      </div>
    </Anim>
  );
}
