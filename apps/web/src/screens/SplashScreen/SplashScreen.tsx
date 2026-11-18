import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(
      () => navigate("/onboarding", { replace: true }),
      1800,
    );
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <>
      <h1>EventAtlas</h1>
      <p>Твой путь к незабываемым моментам</p>
      <p>Загрузка...</p>
    </>
  );
}
