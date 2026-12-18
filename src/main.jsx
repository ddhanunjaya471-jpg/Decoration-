import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import App from './App.jsx';
import './style.css';
const adminPath = `${import.meta.env.BASE_URL}admin`;
if (location.pathname.startsWith(adminPath)) import('./admin.css');
createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter basename={import.meta.env.BASE_URL}><App/></BrowserRouter></React.StrictMode>);

