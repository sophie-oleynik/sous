import { useState } from 'react';
import { Button } from '../ui/Button';

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  };

  return (
    <Button
      variant="ghost"
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="size-11 !px-0"
    >
      <span aria-hidden="true">{dark ? '☀️' : '🌙'}</span>
    </Button>
  );
}
