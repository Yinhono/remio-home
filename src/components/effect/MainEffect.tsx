/*
 * @Author: kasuie
 * @Date: 2024-05-26 16:56:52
 * @LastEditors: kasuie
 * @LastEditTime: 2024-10-22 22:03:02
 * @Description:
 */
"use client";
import { BgConfig } from "@/config/config";
import { isClientSide, aSakura, clsx } from "@kasuie/utils";
import { useEffect, useRef, useState } from "react";
import { variants, type BgVariant, type MotionSpec } from "@/lib/motion";
import { Controller } from "../controller/Controller";

type BgTarget = BgVariant["initial"];

const toFrame = (t: BgTarget): Keyframe => ({
  opacity: t.opacity,
  transform: `translate(${t.x ?? 0}px, ${t.y ?? 0}px) scale(${t.scale ?? 1})`,
});

/**
 * 背景层：挂载时播进入动画，exiting 时播退出动画后回调移除。
 * 首帧不播进入动画，背景直接可见，不拖 LCP。
 */
function BgLayer({
  url,
  isMbg,
  layerKey,
  exiting,
  animateEnter,
  onExited,
  variant,
  transitionTime,
  autoAnimate,
  baseClass,
  videoRef,
  isVideo,
}: {
  url: string;
  isMbg: boolean;
  layerKey: number;
  exiting: boolean;
  animateEnter: boolean;
  onExited: () => void;
  variant: BgVariant;
  transitionTime?: number;
  autoAnimate?: boolean;
  baseClass: string;
  videoRef: React.RefObject<HTMLVideoElement>;
  isVideo: (url: string) => boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const duration = (transitionTime || 0.7) * 1000;

  useEffect(() => {
    const el = ref.current;
    if (!el || !animateEnter) return;
    const anim = el.animate([toFrame(variant.initial), toFrame(variant.animate)], {
      duration,
      easing: "ease-in-out",
      fill: "backwards",
    });
    return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !exiting) return;
    const anim = el.animate([toFrame(variant.animate), toFrame(variant.exit)], {
      duration,
      easing: "ease-in-out",
      fill: "forwards",
    });
    anim.onfinish = onExited;
    const fallback = setTimeout(onExited, duration + 100);
    return () => {
      anim.cancel();
      clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exiting]);

  const classNames = clsx(baseClass, {
    "md:hidden": isMbg,
    "[@media(max-width:768px)]:hidden": !isMbg,
  });

  if (isVideo(url)) {
    return (
      <video
        ref={videoRef as any}
        className={clsx(`${classNames} object-cover`)}
        preload="auto"
        src={url}
        loop
        muted
        autoPlay
      ></video>
    );
  }

  return (
    <div
      ref={ref as any}
      className={clsx(classNames, {
        "animate-[mio-bg-top_6s_linear_reverse_infinite]":
          layerKey % 4 == 0 && autoAnimate,
        "animate-[mio-bg-bottom_6s_linear_reverse_infinite]":
          layerKey % 4 == 1 && autoAnimate,
        "animate-[mio-bg-right_6s_linear_reverse_infinite]":
          layerKey % 4 == 2 && autoAnimate,
        "animate-[mio-bg-left_6s_linear_reverse_infinite]":
          layerKey % 4 == 3 && autoAnimate,
      })}
      style={{
        backgroundImage: `url(${url})`,
      }}
    ></div>
  );
}

export function MainEffect({
  bgArr,
  mbgArr,
  bgStyle,
  blur,
  audio,
  carousel = true,
  carouselGap = 6,
  transitionTime,
  transitionStyle = "default",
  autoAnimate,
  theme,
  motions,
}: BgConfig & {
  bgArr: string[];
  mbgArr: string[];
  theme?: string;
  motions?: MotionSpec;
}) {
  const videoExtensions = [
    ".mp4",
    ".webm",
    ".ogg",
    ".mov",
    ".avi",
    ".flv",
    ".mkv",
  ];

  const [index, setIndex] = useState<number>(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);

  const [mindex, setMindex] = useState<number>(0);
  const [prevMindex, setPrevMindex] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [aPlaying, setAPlaying] = useState(false);

  const [hasMedia, setHasMedia] = useState(false);

  const [vPlaying, setVPlaying] = useState(false);

  const variant: BgVariant = autoAnimate
    ? variants.default
    : variants[transitionStyle] || variants.default;

  useEffect(() => {
    if (isClientSide && bgStyle && document) {
      if (!document.querySelector("#remio_sakura")) {
        aSakura(bgStyle);
      }
    }
    if (audioRef.current) {
      audioRef.current.play();
      setAPlaying(true);
    }
  });

  useEffect(() => {
    if (audio) {
      setHasMedia(true);
    }
  }, [audio]);

  useEffect(() => {
    if (bgArr && bgArr.length > 1 && carousel) {
      const timer = setInterval(
        () => {
          setIndex((prev) => {
            setPrevIndex(prev);
            return (prev + 1) % bgArr.length;
          });
        },
        Math.max((carouselGap || 5) * 1000, 3000)
      );
      return () => clearInterval(timer);
    }
  }, [bgArr, carousel]);

  useEffect(() => {
    if (mbgArr && mbgArr.length > 1 && carousel) {
      const timer = setInterval(
        () => {
          setMindex((prev) => {
            setPrevMindex(prev);
            return (prev + 1) % mbgArr.length;
          });
        },
        Math.max((carouselGap || 5) * 1000, 3000)
      );
      return () => clearInterval(timer);
    }
  }, [mbgArr, carousel]);

  useEffect(() => {
    if (mbgArr?.length) {
      const index = mbgArr.findIndex((v: string) => isVideo(v));
      if (index > -1) {
        setHasMedia(true);
      }
    }
    if (bgArr?.length) {
      const index = bgArr.findIndex((v: string) => isVideo(v));
      if (index > -1) {
        setHasMedia(true);
      }
    }
  }, [mbgArr, bgArr]);

  const isVideo = (url: string) => {
    const lowerCaseUrl = url?.toLowerCase();
    if (!lowerCaseUrl) return false;
    const sourceUrl = lowerCaseUrl.split("?")[0];
    return videoExtensions.some((extension) => sourceUrl.endsWith(extension));
  };

  // 切换播放/暂停状态
  const togglePlayPause = () => {
    if (audioRef.current) {
      if (aPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setAPlaying(!aPlaying);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  const handleMuteUnmute = (muted: boolean) => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      }
      videoRef.current.muted = muted;
    }
  };

  const className = clsx(
    "fixed brightness-50 dark:brightness-[.25] h-full w-full top-0 left-0 bg-cover bg-fixed bg-center bg-no-repeat",
    {
      "blur-none": blur == "none",
      "blur-sm": blur == "sm",
      "blur-md": blur == "md",
      "blur-lg": blur == "lg",
    }
  );

  const renderAudio = (url: string) => {
    return <audio ref={audioRef} src={url} />;
  };

  const renderLayers = (
    arr: string[] | undefined,
    current: number,
    prev: number | null,
    clearPrev: () => void,
    isMbg: boolean
  ) => {
    if (!arr?.length) return null;
    return (
      <>
        {prev !== null && prev !== current && arr[prev] && (
          <BgLayer
            key={`prev:${prev}:${arr[prev]}`}
            url={arr[prev]}
            isMbg={isMbg}
            layerKey={prev}
            exiting
            animateEnter={false}
            onExited={clearPrev}
            variant={variant}
            transitionTime={transitionTime}
            autoAnimate={autoAnimate}
            baseClass={className}
            videoRef={videoRef}
            isVideo={isVideo}
          />
        )}
        {arr[current] && (
          <BgLayer
            key={`cur:${current}:${arr[current]}`}
            url={arr[current]}
            isMbg={isMbg}
            layerKey={current}
            exiting={false}
            animateEnter={prev !== null}
            onExited={() => {}}
            variant={variant}
            transitionTime={transitionTime}
            autoAnimate={autoAnimate}
            baseClass={className}
            videoRef={videoRef}
            isVideo={isVideo}
          />
        )}
      </>
    );
  };

  return (
    <section className="z-0">
      {renderLayers(bgArr, index, prevIndex, () => setPrevIndex(null), false)}
      {renderLayers(mbgArr, mindex, prevMindex, () => setPrevMindex(null), true)}
      {audio && renderAudio(audio)}
      <Controller
        theme={theme}
        hasMedia={hasMedia}
        motions={motions}
        handleMuteUnmute={audio ? togglePlayPause : handleMuteUnmute}
      />
    </section>
  );
}
