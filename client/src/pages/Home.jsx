import FeaturedMovies from "../components/FeaturedMovies";
import Heromovies from "../components/Heromovies";
import TrailerMovie from "../components/TrailerMovie";

const Home = () => {
  return (
    <main>
      <Heromovies />
      <FeaturedMovies />
      <TrailerMovie />
    </main>
  );
};

export default Home;
