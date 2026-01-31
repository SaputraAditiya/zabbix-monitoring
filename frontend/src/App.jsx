// src/App.jsx
import { Routes, Route, Link } from "react-router-dom";
import Users from "./components/Users";
import Attendance from "./components/Attendance";

function App() {
  return (
    <div>
      <nav style={{ margin: 20 }}>
        <Link to="/users" style={{ marginRight: 10 }}>Users</Link>
        <Link to="/attendance">Attendance</Link>
      </nav>

      <Routes>
        <Route path="/users" element={<Users />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="*" element={<Users />} />
      </Routes>
    </div>
  );
}

export default App;
