import Hero from './Hero';
import PostFeed from './PostFeed';
import SearchBar from './SearchBar';
import Sidebar from './Sidebar';

const Home = function Home() {
  return (
    <main>
      <Hero />

      <section id="stories">
        <div className="stories-header">
          <h2>Latest Stories</h2>
          <SearchBar />
        </div>

        <div className="content">
          {/* Show two previews here; Discover displays the complete feed. */}
          <PostFeed limit={2} />
          <Sidebar />
        </div>
      </section>
    </main>
  );
};

export default Home;
