import { useNavigate } from "react-router-dom";
import { axiosPrivate } from "../api/axios";
import useAuth from "./useAuth";
import { userLogout } from "../api/User/AuthApi";


const useLogout = () => {
  const { setAuth, setPersist } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    setAuth({});
    setPersist(false);
    try {
      const response = await userLogout();
      
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  return logout;
};

export default useLogout;