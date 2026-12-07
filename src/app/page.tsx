/*
 * @Author: kasuie
 * @Date: 2024-05-20 16:08:41
 * @LastEditors: kasuie
 * @LastEditTime: 2025-04-17 16:44:07
 * @Description:
 */
import { Loader } from "@/components/ui/loader/Loader";
import { Suspense } from "react";
import ReactDOM from "react-dom";
import { getConfig, transformConfig } from "@/lib/config";
import { MainEffect } from "@/components/effect/MainEffect";
import { getMotion } from "@/lib/motion";
import { Footer } from "@/components/layout/Footer";
import dynamic from "next/dynamic";
import { Controller } from "@/components/controller/Controller";

const Horizontal = dynamic(
  async () => (await import("@/components/content/Horizontal")).Horizontal
);

const Vertical = dynamic(
  async () => (await import("@/components/content/Vertical")).Vertical
);

export default async function Home() {
  const {
    staticSites,
    modalSites,
    varStyle,
    istTransition,
    gapSize,
    style,
    bgConfig,
    footer,
    globalStyle,
    resources,
    footers,
    ...others
  } = transformConfig(await getConfig());

  const { bodyHtml } = resources || {};

  // 首屏背景图提前预加载，不等 CSS 和 JS 发现它再下载
  const videoExts = [".mp4", ".webm", ".ogg", ".mov", ".avi", ".flv", ".mkv"];
  const isVideoUrl = (url?: string) =>
    !!url && videoExts.some((ext) => url.split("?")[0].toLowerCase().endsWith(ext));
  const firstBg = bgConfig?.bgs?.[0];
  const firstMbg = bgConfig?.mbgs?.[0];
  // React 18 的 preload 不支持 media，用 imageSrcSet 按视口宽度选图，
  // 选中的 URL 与 CSS 背景请求的 URL 一致，不会重复下载
  if (firstBg && firstMbg && !isVideoUrl(firstBg) && !isVideoUrl(firstMbg)) {
    ReactDOM.preload(firstBg, {
      as: "image",
      fetchPriority: "high",
      imageSrcSet: `${firstMbg} 768w, ${firstBg} 1280w`,
      imageSizes: "100vw",
    });
  } else if (firstBg && !isVideoUrl(firstBg)) {
    ReactDOM.preload(firstBg, { as: "image", fetchPriority: "high" });
  } else if (firstMbg && !isVideoUrl(firstMbg)) {
    ReactDOM.preload(firstMbg, { as: "image", fetchPriority: "high" });
  }

  const renderMain = (props: any) => {
    if (style === "horizontal") {
      return <Horizontal {...props} />;
    } else {
      return <Vertical {...props} />;
    }
  };

  return (
    <Suspense
      fallback={
        <Loader warpClass="h-screen bg-black" miao>
          ᓚᘏᗢ猫猫正在努力加载...
        </Loader>
      }
    >
      {renderMain({
        // 只传布局组件真正用到的字段，其余 config 字段不进 flight 载荷
        name: others.name,
        avatarConfig: others.avatarConfig,
        subTitle: others.subTitle,
        subTitleConfig: others.subTitleConfig,
        links: others.links,
        socialConfig: others.socialConfig,
        sliders: others.sliders,
        sitesConfig: others.sitesConfig,
        primaryColor: others.primaryColor,
        cardOpacity: bgConfig?.cardOpacity,
        footers,
        gapSize,
        istTransition,
        staticSites,
        modalSites,
        style: varStyle,
      })}
      <MainEffect
        bgArr={bgConfig.bgs}
        mbgArr={bgConfig.mbgs}
        bgStyle={bgConfig?.bgStyle}
        blur={bgConfig?.blur || "sm"}
        audio={bgConfig?.audio}
        theme={globalStyle?.theme}
        motions={getMotion(0.1, 4, 0.2, istTransition)}
      />
      {footer ? (
        <Footer
          motions={getMotion(0.1, 4, 0.2, istTransition)}
          footer={footer}
        />
      ) : null}
      {bodyHtml && (
        <section
          id="remio-bodyHtml"
          className="relative z-20"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        ></section>
      )}
    </Suspense>
  );
}
