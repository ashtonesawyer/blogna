import { useLocation } from 'react-router';
import PostFeed from './PostFeed';

export const Results = function Results() {
  const location = useLocation();
  const search = location.state?.search || null;

  return <Discover search={search} />
}

//Display the complete feed seperatley from the homepage preview
const Discover = function Discover({ search }) {
  return (
    <main>
      <h1 className="my-4">Discover Stories</h1>
      <PostFeed search={search}/>
    </main>
  );
};

export default Discover;
