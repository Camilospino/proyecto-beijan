import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import CustomNavbar from './components/Navbar' 
import Home from './pages/Home'
import Products from './pages/Products'
import SearchResults from './components/SearchResult'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <CustomNavbar /> 
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/products' element={<Products/>} />
        <Route path="/search" element={<SearchResults />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
)

// <Route path='/products/:id/:nombre' element={<Products/>} />