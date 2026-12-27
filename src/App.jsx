import React from 'react'
import axios from 'axios'
import { NavLink } from 'react-router-dom'

import './App.css'


const apiUrl = "https://perenual.com/docs/api";
const apiKey = "sk-Kpae681501237719310187";
axios.defaults.headers.common['x-api-key'] = apiKey;

function App() {
  return (
    <div className="app">

      <div id="home">
        <h1 id="title">Plant Portfolio</h1>
        <NavLink id="first-garden-link" className="btn btn-secondary" to='/garden' end>
          Enter my garden
        </NavLink>
      </div>
    </div>
  );
}

export default App