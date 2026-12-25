import { useEffect, useState } from 'react';
import { TextField } from '../components/ui/TextField';

interface SearchFieldProps {
  label: string;
  value: string;
  onCommit: (value: string) => void;
}

/** A text filter that reports changes only after the user pauses typing. */
export function SearchField({ label, value, onCommit }: SearchFieldProps) {
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);

  // Follow outside changes (back button, clearing filters) by adjusting during render.
  if (value !== synced) {
    setSynced(value);
    setDraft(value);
  }

  useEffect(() => {
    if (draft === value) return;
    const timer = setTimeout(() => onCommit(draft), 300);
    return () => clearTimeout(timer);
  }, [draft, value, onCommit]);

  return (
    <TextField
      label={label}
      type="search"
      maxLength={100}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
    />
  );
}
