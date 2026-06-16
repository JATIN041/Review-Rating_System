import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header';
import Home from './pages/Home';
import CompanyDetail from './pages/CompanyDetail';

function App() {
  const [searchVal, setSearchVal] = useState('');

  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col">
            <Header searchVal={searchVal} onSearchChange={setSearchVal} />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<Home searchVal={searchVal} />} />
                <Route path="/company/:id" element={<CompanyDetail />} />
              </Routes>
            </div>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
