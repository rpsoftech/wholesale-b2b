import { useLocation, Outlet, Navigate } from 'react-router-dom';
import useAuth from '../../../Hooks/useAuth';
import { PersistLoader } from '../../../components/common/PersistLoader/PersistLoader';

const UserRequireAuth = () => {
  const { user } = useAuth();
  console.log('userRequireAuth', user);
  
  const location = useLocation();
  
  if (!user || user.role !== 'CUSTOMER') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return <Outlet />;
};

export default UserRequireAuth;