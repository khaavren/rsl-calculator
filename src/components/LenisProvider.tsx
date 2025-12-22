"use client";

import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function LenisProvider({ children }: Props) {
  const frameRef = useRef<number>();
  const lenisRef = useRef<Lenis>();

  useEffect(() => {
    const lenis = new Lenis({
      smoothWheel: true,
      smoothTouch: false,
      duration: 1.1
    });
    lenisRef.current = lenis;

    const raf = (time: number) => {
      lenis.raf(time);
      frameRef.current = requestAnimationFrame(raf);
    };

    frameRef.current = requestAnimationFrame(raf);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      lenisRef.current?.destroy();
    };
  }, []);

  return <>{children}</>;
}
