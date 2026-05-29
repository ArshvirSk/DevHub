"use client";

import Image from "next/image";

export default function Logo({ className, size = 32 }: { className?: string; size?: number }) {
  const src = process.env.NEXT_PUBLIC_APP_LOGO || "/devhub-logo.png";
  const style = { width: size, height: size };
  return (
    <div className={className} style={style}>
      <Image src={src} alt="App logo" width={size} height={size} className="object-contain rounded-md" />
    </div>
  );
}
