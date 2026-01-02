import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import UserForm from './pages/Users/UserForm';
import UserList from './pages/Users/UsersList';
import Profile from './pages/Users/Profile';
import TaskList from './pages/Tasks/TaskList';
import TaskForm from './pages/Tasks/TaskForm';
import TaskDetails from './pages/Tasks/TaskDetails';
import TaskAssignment from './pages/Tasks/TaskAssignment';
import VehicleList from './pages/Vehicles/VehicleList';
import MyTasks from './pages/Assignments/MyTasks';
import Chat from './pages/Communication/Chat';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>; // TODO: Better loading spinner

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="users" element={<ProtectedRoute allowedRoles={['coordinator', 'superadmin']}><UserList /></ProtectedRoute>} />
              <Route path="users/new" element={<ProtectedRoute allowedRoles={['coordinator', 'superadmin']}><UserForm /></ProtectedRoute>} />
              <Route path="users/edit/:id" element={<ProtectedRoute allowedRoles={['coordinator', 'superadmin']}><UserForm /></ProtectedRoute>} />
              <Route path="profile" element={<Profile />} />
              {/* Future routes: tasks, etc */}
              <Route path="tasks" element={<TaskList />} />
              <Route path="tasks/new" element={<TaskForm />} />
              <Route path="tasks/edit/:id" element={<TaskForm />} />
              <Route path="tasks/:id" element={<TaskDetails />} />
              <Route path="tasks/:id/assign" element={<TaskAssignment />} />
              <Route path="my-tasks" element={<MyTasks />} />
              <Route path="chat" element={<Chat />} />
              <Route path="vehicles" element={<VehicleList />} />
            </Route>
          </Routes>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
