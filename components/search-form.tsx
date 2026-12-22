import { ArrowRight, Search } from "@/components/icons";
import { cn } from "@/lib/format";

type SearchFormProps = {
  defaultValue?: string;
  className?: string;
};

export function SearchForm({ defaultValue = "", className }: SearchFormProps) {
  return (
    <form action="/cari" method="get" role="search" className={cn("search-pill", className)}>
      <Search className="search-icon" aria-hidden="true" />
      <label htmlFor="q" className="sr-only">
        Judul film
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Cari judul film..."
        autoComplete="off"
        maxLength={80}
        className="search-input"
      />
      <button type="submit" className="search-submit" aria-label="Cari film">
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
