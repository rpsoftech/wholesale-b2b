import { useNavigate } from "react-router-dom";
import { axiosPrivate } from "../api/axios";
import useAuth from "./useAuth";
import { toast } from "sonner";
import { userLogout } from "../api/User/AuthApi";

const useLogout = () => {
  const { setUser, setIsAdmin } = useAuth();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const logout = async () => {
    try {
      const res = await userLogout();

      toast.success("Logout successful!", {
        description: "You have been logged out.",
      });

      if (isAdmin?.role === "ADMIN" || isAdmin) {
        setIsAdmin(null);
        navigate("/admin/login");
      } else {
        setTimeout(() => {
          navigate("/login");
          setUser(null);
        }, 1000);
      }
    } catch (err) {
      console.log(err);
    }
  };

  return logout;
};

export default useLogout;
