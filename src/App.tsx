import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Booth from './pages/Booth';
import Review from './pages/Review';
import Finish from './pages/Finish';
import Manual from './pages/Manual';
import Credits from './pages/Credits';
import Share from './pages/Share';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/booth" element={<Booth />} />
        <Route path="/review" element={<Review />} />
        <Route path="/finish" element={<Finish />} />
        <Route path="/manual" element={<Manual />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/share" element={<Share />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
