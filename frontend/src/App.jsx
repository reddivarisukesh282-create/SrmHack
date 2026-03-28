import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/AuthContext";
import Navbar from "./components/Layout/Navbar";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DoctorDashboard from "./pages/DoctorDashboard";
import CompanyDashboard from "./pages/CompanyDashboard";
import AnnotatePage from "./pages/AnnotatePage";
import ReviewPage from "./pages/ReviewPage";
import "./index.css";

function App() {
  return (
    <WalletProvider>
      <Router>
        <div className="min-h-screen bg-dark-900 bg-grid">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/doctor" element={<DoctorDashboard />} />
              <Route path="/company" element={<CompanyDashboard />} />
              <Route path="/annotate/:taskId" element={<AnnotatePage />} />
              <Route path="/review/:taskId" element={<ReviewPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </WalletProvider>
  );
}

export default App;
