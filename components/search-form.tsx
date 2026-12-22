import { Search } from "@/components/icons";

export function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form
      action="/cari"
      method="get"
      role="search"
      className="mt-8 flex max-w-2xl items-center border-b-2 border-ink transition-colors focus-within:border-accent"
    >
      <Search className="ml-1 h-5 w-5 shrink-0 text-ink-soft" />
      <label htmlFor="q" className="sr-only">
        Judul film
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Ketik judul film…"
        autoComplete="off"
        maxLength={80}
        className="min-w-0 flex-1 appearance-none border-0 bg-transparent px-3 py-3.5 text-base text-ink placeholder:text-ink-faint focus:outline-none sm:text-lg"
      />
      <button type="submit" className="btn btn-ink my-1.5 shrink-0">
        Cari
      </button>
    </form>
  );
}
