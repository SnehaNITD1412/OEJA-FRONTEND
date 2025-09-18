import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.removeItem('accessToken');
    } catch {
      /* ignore localStorage errors */
    }
    navigate('/signin', { replace: true });
  }, [navigate]);

  return null;
}











