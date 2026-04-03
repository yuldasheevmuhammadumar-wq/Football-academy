import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Students from './pages/Students';
import Groups from './pages/Groups';
import GroupDetail from './pages/GroupDetail';
import Statistics from './pages/Statistics';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Students />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/:name" element={<GroupDetail />} />
        <Route path="/statistics" element={<Statistics />} />
      </Routes>
    </div>
  );
}

export default App;
