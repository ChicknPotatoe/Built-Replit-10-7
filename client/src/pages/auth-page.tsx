import { useEffect } from "react";
import { useLocation } from "wouter";

export default function CustomAuthPage() {
  const [, navigate] = useLocation();
  
  useEffect(() => {
    navigate("/auth");
  }, [navigate]);

  return null;
}
