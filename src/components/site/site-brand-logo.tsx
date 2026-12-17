import Image from "next/image";

import { ORGANIZATION_NAME } from "@/lib/branding";

export function SiteBrandLogo({
  className,
  onDark = false,
  src,
  alt = ORGANIZATION_NAME,
}: {
  className: string;
  onDark?: boolean;
  src?: string;
  alt?: string;
}) {
  return (
    <Image
      alt={alt}
      className={className}
      height={180}
      loading="eager"
      src={src ?? (
        onDark
          ? "/hand-in-hand-east-africa-logo-on-dark.png"
          : "/hand-in-hand-east-africa-logo.png"
      )}
      width={550}
    />
  );
}
