import { useLocation, Outlet, Navigate } from 'react-router-dom';
import { PersistLoader } from '../../../components/common/PersistLoader/PersistLoader';
import useAuth from '../../../Hooks/useAuth';

const AdminRequireAuth = () => {
  const { isAdmin } = useAuth();
  const location = useLocation();
  
  
  if (!isAdmin?.role === 'ADMIN') {
    return <PersistLoader path={'/admin/login'} state={{ from: location }} />;
  }
  
  return <Outlet />;
};

export default AdminRequireAuth;