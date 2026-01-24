import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './home.jsx';
import AppLogin from './applogin.jsx';
import LanguageSelection from './languageselection.jsx';
import RoleSelection from './roleselection.jsx';
import DonorDashboard from './donordashboard.jsx';
// Import other dashboards as needed
import ReceiverDashboard from './receiverdashboard.jsx';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/AppLogin" element={<AppLogin />} />
                <Route path="/LanguageSelection" element={<LanguageSelection />} />
                <Route path="/RoleSelection" element={<RoleSelection />} />
                <Route path="/DonorDashboard" element={<DonorDashboard />} />
                <Route path="/ReceiverDashboard" element={<ReceiverDashboard />} />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
