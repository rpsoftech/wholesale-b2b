import { useLocation, Outlet, Navigate } from 'react-router-dom';
import useAuth from '../../../Hooks/useAuth';
import { PersistLoader } from '../../../components/common/PersistLoader/PersistLoader';

const UserRequireAuth = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  if (!user?.role === 'CUSTOMER' ) {
    return <PersistLoader path={'/login'} state={{ from: location }} />;
  }
  
  return <Outlet />;
};

export default UserRequireAuth;