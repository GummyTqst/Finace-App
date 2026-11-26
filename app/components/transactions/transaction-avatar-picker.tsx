"use client";

import { useState } from "react";

export const TRANSACTION_AVATARS = [
  { id: "receipt", label: "Receipt", symbol: "▤", color: "#201f24" },
  { id: "home", label: "Home", symbol: "⌂", color: "#c94736" },
  { id: "shopping", label: "Shopping", symbol: "◈", color: "#f2c94c" },
  { id: "travel", label: "Travel", symbol: "➤", color: "#277c78" },
  { id: "entertainment", label: "Entertainment", symbol: "◆", color: "#826cb0" },
  { id: "food", label: "Food", symbol: "●", color: "#c47b4d" },
  { id: "health", label: "Health", symbol: "+", color: "#597c7c" },
  { id: "utilities", label: "Utilities", symbol: "⌁", color: "#82c9d7" },
  { id: "person", label: "Person", symbol: "●", color: "#af81ba" },
] as const;

function Avatar({ avatarId, size = "h-10 w-10" }: { avatarId: string; size?: string }) {
  const avatar = TRANSACTION_AVATARS.find((item) => item.id === avatarId) ?? TRANSACTION_AVATARS[0];
  return (
    <span
      className={`grid ${size} shrink-0 place-items-center rounded-full text-lg font-bold text-white`}
      style={{ backgroundColor: avatar.color }}
      aria-hidden="true"
    >
      {avatar.symbol}
    </span>
  );
}

export function TransactionAvatar({ avatarId }: { avatarId?: string | null }) {
  return <Avatar avatarId={avatarId ?? "receipt"} />;
}

export default function TransactionAvatarPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = TRANSACTION_AVATARS.find((avatar) => avatar.id === value) ?? TRANSACTION_AVATARS[0];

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
