import { useState } from "react";

interface PasswordInputProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function PasswordInput({ placeholder = "Enter your password", value, onChange, className = "" }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full p-3 pr-14 bg-body border border-border rounded-lg text-white text-sm outline-none focus:border-accent placeholder:text-zinc-600 ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-muted hover:text-white"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
