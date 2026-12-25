import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Register from './pages/Register';
import Admin from './pages/Admin';
import ProfessionalPage from './pages/ProfessionalPage';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import NotFound from './pages/NotFound';
import Pricing from './pages/Pricing';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-white text-[#17201e] overflow-x-hidden">
          <Routes>
            <Route path="/" element={<><Header /><main className="flex-1"><Home /></main><Footer /></>} />
            <Route path="/regjistrohu" element={<><Header /><main className="flex-1"><Register /></main><Footer /></>} />
            <Route path="/mjeshtri/:id" element={<><Header /><main className="flex-1"><ProfessionalPage /></main><Footer /></>} />
            <Route path="/abonimi" element={<><Header /><main className="flex-1"><Pricing /></main><Footer /></>} />
            <Route path="/privatesia" element={<><Header /><main className="flex-1"><Privacy /></main><Footer /></>} />
            <Route path="/kushtet" element={<><Header /><main className="flex-1"><Terms /></main><Footer /></>} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<><Header /><main className="flex-1"><NotFound /></main><Footer /></>} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
