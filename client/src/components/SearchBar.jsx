import { useState } from 'react';
import { useNavigate } from 'react-router';

const SearchBar = function SearchBar() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSubmit = function handleSubmit(e) {
    e.preventDefault();

    navigate('/results', {state: { search }});
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <label htmlFor="search" className="form-label">
        Search posts
      </label>
      <input
        id="search"
        type="text"
        className="form-control"
        placeholder="Search by titles or keyword"
        onChange={(event) => setSearch(event.target.value)}
      />
    </form>
  );
};

export default SearchBar;
