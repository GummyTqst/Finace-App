"use client";

import { useState } from "react";
import Image from "next/image";

const AVATAR_FILES = [
  "aqua-flow-utilities.jpg",
  "buzz-marketing-group.jpg",
  "bytewise.jpg",
  "daniel-carter.jpg",
  "ecofuel-energy.jpg",
  "elevate-education.jpg",
  "ella-phillips.jpg",
  "emma-richardson.jpg",
  "ethan-clark.jpg",
  "flavor-fiesta.jpg",
  "green-plate-eatery.jpg",
  "harper-edwards.jpg",
  "james-thompson.jpg",
  "liam-hughes.jpg",
  "lily-ramirez.jpg",
  "mason-martinez.jpg",
  "nimbus-data-storage.jpg",
  "pixel-playground.jpg",
  "rina-sato.jpg",
  "savory-bites-bistro.jpg",
  "sebastian-cook.jpg",
  "serenity-spa-and-wellness.jpg",
  "sofia-peterson.jpg",
  "spark-electric-solutions.jpg",
  "sun-park.jpg",
  "swift-ride-share.jpg",
  "technova-innovations.jpg",
  "urban-services-hub.jpg",
  "william-harris.jpg",
  "yuna-kim.jpg",
] as const;

export const TRANSACTION_AVATARS = AVATAR_FILES.map((file) => ({
  id: file,
  file,
  label: file.replace(/\.jpg$/, "").replaceAll("-", " "),
}));

const fallbackAvatar = TRANSACTION_AVATARS[0];

function Avatar({ avatarId, size = "h-10 w-10" }: { avatarId: string; size?: string }) {
  const avatar = TRANSACTION_AVATARS.find((item) => item.id === avatarId) ?? fallbackAvatar;
  return (
    <Image
      src={`/avatars/${avatar.file}`}
      alt=""
      width={40}
      height={40}
      unoptimized
      className={`${size} shrink-0 rounded-full object-cover`}
    />
  );
}

export function TransactionAvatar({ avatarId }: { avatarId?: string | null }) {
  return <Avatar avatarId={avatarId ?? "receipt"} />;
}

export default function TransactionAvatarPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = TRANSACTION_AVATARS.find((avatar) => avatar.id === value) ?? fallbackAvatar;

  return (
    <div className="relative">
      <input type="hidden" name="avatar" value={selected.id} />
      <button
        type="button"
        aria-label="Choose transaction avatar"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-xl border border-grey-300 bg-white hover:border-grey-900"
      >
        <Avatar avatarId={selected.id} />
      </button>
      {isOpen && (
        <div className="absolute left-0 top-full z-30 mt-100 max-h-64 w-20 overflow-y-auto rounded-xl border border-grey-300 bg-white p-100 shadow-xl">
          {TRANSACTION_AVATARS.map((avatar) => (
            <button
              key={avatar.id}
              type="button"
              title={avatar.label}
              aria-label={avatar.label}
              className="flex w-full justify-center rounded-lg p-100 hover:bg-beige-100"
              onClick={() => {
                onChange(avatar.id);
                setIsOpen(false);
              }}
            >
              <Avatar avatarId={avatar.id} size="h-9 w-9" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
