import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { parseCookies } from "nookies";
import { initializeUser } from "@rofodio/store/auth-slice";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/lib/stores/Store";
import { User } from "@/types/user.type";

export default function useGetUser() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [data, setData] = useState<User | null>(null);

  useEffect(() => {
    const getUserData = async () => {
      const cookies = parseCookies();
      const token = cookies.token;

      if (!token) {
        navigate("/signin");
        return;
      } else {
        const result = await dispatch(initializeUser());
        if ("payload" in result) {
          setData(result.payload);
        }
      }
    };
    getUserData();
  }, []);

  return {
    data,
  };
}
