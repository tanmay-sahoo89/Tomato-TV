import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Loader from "./components/Loader.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const MovieDetails = lazy(() => import("./pages/MovieDetails.jsx"));

export default function App() {
  return (
    <div className="min-h-screen bg-bg font-body">
      <Navbar />
      <Suspense fallback={<Loader fullPage />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movie/:id" element={<MovieDetails />} />
        </Routes>
      </Suspense>
    </div>
  );
}
