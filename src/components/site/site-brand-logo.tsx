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
  if (src) {
    return <Image alt={alt} className={className} height={180} width={550} loading="eager" src={src} />;
  }

  const name = alt === ORGANIZATION_NAME ? ORGANIZATION_NAME + " (TZ)" : alt;
  return (
    <>
      {!onDark && (
        <Image
          alt={name}
          className={className + " logo-colour"}
          width={776}
          height={217}
          loading="eager"
          unoptimized
          src="/hand-in-hand-east-africa-logo.png"
        />
      )}
      <Image
        alt={name}
        className={className + (onDark ? " logo-white" : " logo-white logo-dark-theme")}
        width={805}
        height={199}
        loading="eager"
        unoptimized
        src="/hand-in-hand-east-africa-logo-on-dark.png"
      />
    </>
  );
}
