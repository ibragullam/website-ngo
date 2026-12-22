import Image from "next/image";
import {
  BookOpen,
  Droplets,
  HandHeart,
  HeartPulse,
  Leaf,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import type { SiteMessages } from "@/lib/i18n";

const fieldPhotos = ["23-2", "24-1", "29-1", "21-2", "20-1", "12-2"];

const programStyles: { icon: LucideIcon; color: string }[] = [
  { icon: HandHeart, color: "forest" },
  { icon: BookOpen, color: "green" },
  { icon: Leaf, color: "gold" },
  { icon: HeartPulse, color: "blue" },
  { icon: Droplets, color: "teal" },
  { icon: UsersRound, color: "rose" },
];

export function ProgramCard({
  program,
  index,
}: {
  program: SiteMessages["programs"]["items"][number];
  index: number;
}) {
  const style = programStyles[index];
  const Icon = style.icon;

  return (
    <article className={`program-card program-card-${style.color}`}>
      <Image className="program-photo" alt="" width={640} height={360} unoptimized
        src={`/newsletters/july-october-2026/photo-${fieldPhotos[index]}.webp`} />
      <div className="program-card-top">
        <span className="program-icon">
          <Icon aria-hidden="true" className="size-6" strokeWidth={1.7} />
        </span>
        <span className="program-card-index">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <h3>{program.name}</h3>
      <p>{program.description}</p>
      <ul className="program-tags">
        {program.focus.map((focus) => (
          <li key={focus}>{focus}</li>
        ))}
      </ul>
    </article>
  );
}
