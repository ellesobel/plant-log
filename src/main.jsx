import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from "react-router"

import './theme.css'
import './index.css'
import './buttons.css'
import AnimatedRoutes from './AnimatedRoutes.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(

  <HashRouter>
    <AnimatedRoutes />
  </HashRouter>

)
