import { useLocation, Navigate, Outlet } from 'react-router-dom';
import { PersistLoader } from '../../../components/common/PersistLoader/PersistLoader';
import useAuth from '../../../Hooks/useAuth';

const AdminPersist = () => {
  const { isAdmin } = useAuth();
  const location = useLocation();
  console.log('isAdmin', isAdmin.role);
  

  if (isAdmin?.role === 'ADMIN') {
    // If admin is logged in, redirect to dashboard page
    return <PersistLoader path="/admin/dashboard" />;
  }

  return <Outlet />;
};

export default AdminPersist;