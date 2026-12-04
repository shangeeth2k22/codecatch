import {Routes , Route , Navigate} from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import NewComparison from "./pages/NewComparison";
import Report from "./pages/Report";

export default function App(){
  return(
    <Routes>
      <Route path="/login" element = {<Login />} />
      <Route path="/signup" element = {<Signup />} />
      <Route path="/" 
        element = {
          <ProtectedRoute>
              <Home />
          </ProtectedRoute>
            } />
      <Route path="/new" element={<ProtectedRoute><NewComparison /></ProtectedRoute>} />
      <Route path="/c/:id" element={<ProtectedRoute><Report /></ProtectedRoute>}  />
      <Route path="*" element = {<Navigate to="/" />} />
    </Routes>
  )
}