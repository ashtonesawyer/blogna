import { Link, useSearchParams } from 'react-router';
import PostFeed from './PostFeed';
import SearchBar from './SearchBar';

//Display all posts/results for the search term in the URL
const Discover = function Discover() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();

  return (
    <main>
      <div className="stories-header mt-4">
        <h1>Discover Stories</h1>
        <SearchBar />
      </div>

      {query && (
        <Link className="d-inline-block mb-3" to="/discover">
          Clear search
        </Link>
      )}

      <PostFeed query={query} />
    </main>
  );
};

export default Discover;
