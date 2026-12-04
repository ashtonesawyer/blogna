import PostFeed from "./PostFeed";

//Display the complete feed seperatley from the homepage preview
const Discover = function Discover () {
    return (
        <main> 
            <h1 className="my-4">Discover Stories</h1>
            <PostFeed />
        </main>
    );
};

export default Discover;
