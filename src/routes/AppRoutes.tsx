import { Routes, Route } from 'react-router'
import Home from '../pages/Home'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="*"
        element={
          <>
            <title>Page not found</title>
            <h1>Page not found</h1>
          </>
        }
      />
    </Routes>
  )
}
