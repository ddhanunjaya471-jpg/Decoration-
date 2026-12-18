import React from 'react';
import {Routes,Route,Navigate} from 'react-router-dom';
import {Home} from './pages/Home.jsx';
import QRPage from './pages/QRPage.jsx';
import Login from './pages/LoginPage.jsx';
import Setup from './pages/SetupPage.jsx';
import Dashboard from './pages/DashboardPage.jsx';
export default function App(){return <Routes><Route path="/" element={<Home/>}/><Route path="/qr.html" element={<QRPage/>}/><Route path="/admin/setup" element={<div className="center"><Setup/></div>}/><Route path="/admin" element={<div className="center"><Login/></div>}/><Route path="/admin/dashboard" element={<Dashboard/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
