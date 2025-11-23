import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useRole } from '../hooks/useRole';

const Dashboard = () => {
  const { user, loading } = useAuth();
  const role = useRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/login');
      } else {
        // Redirect based on role
        switch (role) {
          case 'admin':
            navigate('/admin/hotels');
            break;
          case 'enterprise':
            navigate('/manage-hotels');
            break;
          case 'user':
            navigate('/hotels');
            break;
          default:
            navigate('/hotels');
        }
      }
    }
  }, [user, loading, role, navigate]);

  return (
    <div className="loading">
      <div className="spinner"></div>
    </div>
  );
};

export default Dashboard;

