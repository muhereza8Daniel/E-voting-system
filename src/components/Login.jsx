import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../AppContext';

const Login = () => {
  const { login } = useContext(AppContext);
  const [role, setRole] = useState('admin');
  const [id, setId] = useState('');
  const navigate = useNavigate();

  const handleLogin = () => {
    login(role, id);
    if (role === 'admin') navigate('/admin');
    else if (role === 'officer') navigate('/officer');
    else if (role === 'candidate') navigate('/candidate');
    else if (role === 'voter') navigate('/voter/verify');
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="admin">Admin</option>
        <option value="officer">Returning Officer</option>
        <option value="candidate">Candidate</option>
        <option value="voter">Voter</option>
      </select>
      <input type="text" placeholder="ID (e.g., reg_no)" value={id} onChange={(e) => setId(e.target.value)} />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
};

export default Login;