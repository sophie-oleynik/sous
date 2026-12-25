import { useToggleFavorite } from '../api/recipes';
import { Button } from '../components/ui/Button';

interface FavoriteButtonProps {
  id: string;
  title: string;
  isFavorite: boolean;
}

export function FavoriteButton({ id, title, isFavorite }: FavoriteButtonProps) {
  const toggle = useToggleFavorite(id);

  return (
    <Button
      variant="ghost"
      className="size-11 !px-0 text-xl text-accent"
      aria-pressed={isFavorite}
      aria-label={`Favorite ${title}`}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate(!isFavorite)}
    >
      <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
    </Button>
  );
}
