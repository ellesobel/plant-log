import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route } from "react-router"

import './index.css'
import App from './App.jsx'
import Garden from './Garden.jsx'
import Graveyard from './Graveyard.jsx'
import PlantPage from './PlantPage';

ReactDOM.createRoot(document.getElementById('root')).render(

  <HashRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="garden" element={<Garden />} />
      <Route path="graveyard" element={<Graveyard />} />
      <Route path="/plants/:id" element={<PlantPage />} />
    </Routes>
  </HashRouter>

)
