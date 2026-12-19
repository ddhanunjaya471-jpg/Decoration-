import React from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import App from './App.jsx';
import './style.css';
const adminPath = `${import.meta.env.BASE_URL}admin`;
if (location.hash.startsWith('#/admin') || location.pathname.startsWith(adminPath)) import('./admin.css');
createRoot(document.getElementById('root')).render(<React.StrictMode><HashRouter><App/></HashRouter></React.StrictMode>);

