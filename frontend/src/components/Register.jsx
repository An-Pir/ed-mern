import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import api from "../api/axios";
import Input from "./Input";
import Button from "./Button";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [isAuthSuccess, setIsAuthSuccess] = useState(false);
  const [errMessage, setErrMessage] = useState("");

  const timeoutRef = useRef(null);
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsAuthSuccess(false);
    setErrMessage("");
    try {
      const response = await api.post("api/auth/register", formData);
      const { token, name, role } = response.data;
      if (token) {
        localStorage.setItem("Token", token);
      }
      if (name) {
        localStorage.setItem("UserName", name);
      }
      if (role) {
        localStorage.setItem("UserRole", role);
      }
      setIsAuthSuccess(true);
      timeoutRef.current = setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Ошибка соединения с сервером";
      console.error("Ошибка при регистрации:", errorMessage);
      setErrMessage(errorMessage);
    }
  };

  return (
    <div className="bg-slate-800 p-8 rounded-lg shadow-lg w-full max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-emerald-400">
        Регистрация
      </h2>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input
          name="name"
          placeholder="Ваше имя"
          value={formData.name}
          onChange={handleChange}
        />
        <Input
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        <Input
          type="password"
          name="password"
          placeholder="Пароль (минимум 6 символов)"
          value={formData.password}
          onChange={handleChange}
        />

        {isAuthSuccess && (
          <p className="text-emerald-500 text-sm text-center ">
            Вы успешно зарегистрированы !
          </p>
        )}
        {errMessage && (
          <p className="text-rose-400 text-sm text-center ">
            Ошибка: {errMessage}{" "}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isAuthSuccess}>
          Зарегистрироваться
        </Button>
      </form>
    </div>
  );
};

export default Register;
