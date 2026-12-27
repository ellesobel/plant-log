import React, {useEffect} from 'react'
import axios from 'axios'
import { NavLink, Link, useNavigate } from 'react-router-dom'

import './App.css'


const apiUrl = "https://perenual.com/docs/api";
const apiKey = "sk-Kpae681501237719310187";
axios.defaults.headers.common['x-api-key'] = apiKey;

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const link = document.getElementById('garden-link');
    if (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const home = document.getElementById('home');
        home.classList.add('fade-out');
        setTimeout(() => {
          navigate('/garden');
        }, 500);

      });
    }
  }, []);

  return (
    <div className="app">

      <div id="home">
        <h1 id="title">Plant Portfolio</h1>
        <NavLink id="first-garden-link" to='/garden' end>
          Enter My Garden
        </NavLink>
      </div>
    </div>
  );
}

export default App