import { useId } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

const SearchBar = function SearchBar() {
  const inputId = useId();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentQuery = searchParams.get('q') || '';

  const handleSearch = function handleSearch(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = String(formData.get('q') || '').trim();
    const params = new URLSearchParams({ q: query });

    //Search the complete feed, rather than only the two homepage previews
    navigate(query ? `/discover?${params.toString()}` : '/discover');
  };

  return (
    <form className="search-bar" role="search" onSubmit={handleSearch}>
      <label htmlFor={inputId} className="form-label">
        Search posts
      </label>

      <div className="d-flex gap-2">
        <input
          key={currentQuery}
          id={inputId}
          name="q"
          type="search"
          className="form-control"
          defaultValue={currentQuery}
          maxLength={200}
          placeholder="Title, keyword, or author"
        />

        <button className="btn btn-outline-success" type="submit">
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
