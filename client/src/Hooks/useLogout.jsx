import { useNavigate } from "react-router-dom";
import { axiosPrivate } from "../api/axios";
import useAuth from "./useAuth";
import { userLogout } from "../api/User/AuthApi";
import { toast } from "sonner";

const useLogout = () => {
  const { setUser, setIsAuthenticated } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    try {
      const res = await userLogout();
      console.log(res);

      setUser({});
      setIsAuthenticated(false);
      toast.success("Logout successful!", {
        description: "You have been logged out.",
      });
      sessionStorage.removeItem("user");
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      console.log(err);
    }
  };

  return logout;
};

export default useLogout;
