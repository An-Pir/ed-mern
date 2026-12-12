import { useState } from "react";
import Input from "./Input";
import Button from "./Button";
import api from "../api/axios";

const NoteForm = ({ onNoteCreated }) => {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;
    setError("");
    setSubmitting(true);
    try {
      const response = await api.post("/api/notes", formData);
      setFormData({ title: "", content: "" });
      if (onNoteCreated) {
        onNoteCreated(response.data);
      }
    } catch (error) {
      console.error("Ошибка при создании заметки: ", error);
      setError(
        error.response?.data?.message ||
          "Не удалось сохранить заметку. Попробуйте еще раз.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-800 p-6 rounded-lg shadow-md w-full  md:w-72 shrink-0  text-left ml-auto"
    >
      <h2 className="text-xl md:text-start text-center font-semibold text-emerald-400 mb-4">
        Новая заметка
      </h2>
      <div className="mb-4">
        <Input
          name="title"
          placeholder="Заголовок заметки"
          value={formData.title}
          onChange={handleChange}
        />
      </div>
      <div className="mb-4">
        <textarea
          name="content"
          rows={4}
          placeholder="Текст заметки"
          value={formData.content}
          onChange={handleChange}
          className="w-full max-w-auto px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 border border-slate-600 focus:outline-none focus:border-emerald-400 resize-y"
        />
      </div>
      {error && (
        <p className="text-sm text-rose-400 bg-rose-950/50 border border-rose-800/70 rounded-lg px-3 py-2 mb-4">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Сохранение..." : "Добавить заметку"}
      </Button>
    </form>
  );
};

export default NoteForm;
