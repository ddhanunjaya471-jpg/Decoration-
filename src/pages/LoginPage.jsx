import React,{useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../services.js';
function Login(){const [msg,S]=useState(''),[busy,B]=useState(false),nav=useNavigate();return <form className="box" onSubmit={async e=>{e.preventDefault();B(true);S('');try{await api('/api/login',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:e.target.username.value,password:e.target.password.value})});nav('/admin/dashboard')}catch(x){S(x.message)}B(false)}}><img className="mark" src="/images/logo.png"/><h1>Admin Login</h1><label>Username<input name="username" autoComplete="username" required/></label><label>Password<input type="password" name="password" autoComplete="current-password" required/></label><p className="message error">{msg}</p><button className="button" disabled={busy}>Login</button><a href="/">&larr; Back to website</a></form>}
export default Login;
