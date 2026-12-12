import { useState } from "react";
import api from "../api/axios";
import Button from "./Button";
import { Pencil, Check, X, Trash2 } from "lucide-react";

const NoteList = ({ notes, loadingNotes, onNoteUpdate, onNoteDelete }) => {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", content: "" });
  const [savingId, setSavingId] = useState(null);
  const [editError, setEditError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const startEditing = (note) => {
    const id = note._id || note.id;
    setEditingId(id);
    setEditForm({ title: note.title || "", content: note.content || "" });
    setEditError("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({ title: "", content: "" });
    setEditError("");
  };

  const handleEditChange = (e) => {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveEdit = async (id) => {
    if (!editForm.title.trim() || !editForm.content.trim()) {
      setEditError("Заголовок и текст не должны быть пустыми");
      return;
    }

    setSavingId(id);
    setEditError("");

    try {
      const response = await api.patch(`/api/notes/${id}`, editForm);
      if (onNoteUpdate) {
        onNoteUpdate(response.data);
      }
      setEditingId(null);
    } catch (error) {
      console.error("Ошибка при обновлении заметки", error);
      setEditError(
        error.response?.data?.message || "Не удалось обновить заметку.",
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    setDeleteError("");
    try {
      await api.delete(`/api/notes/${id}`);
      if (editingId === id) {
        setEditingId(null);
      }
      if (onNoteDelete) {
        onNoteDelete(id);
      }
    } catch (error) {
      console.error("Ошибки при удалении заметки", error);
      setDeleteError(error?.data?.message || "Не удалось удалить заметку");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex-1 min-w-0 space-y-4">
      <h2 className="text-xl font-semibold text-emerald-400 md:text-start ">
        Список заметок
      </h2>

      {loadingNotes ? (
        <p className="text-slate-400 md:text-start  ">Загрузка заметок...</p>
      ) : notes.length === 0 ? (
        <p className="text-slate-400 md:text-start ">У вас пока нет заметок.</p>
      ) : (
        <div className="notes-scroll max-h-[60vh] overflow-y-auto pr-2 space-y-4">
          {notes.map((note) => {
            const id = note._id || note.id;
            const isEditing = editingId === id;

            return (
              <div
                key={id}
                className="bg-slate-800/90 p-4 rounded-lg border border-slate-700 text-left"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      name="title"
                      value={editForm.title}
                      onChange={handleEditChange}
                      className="w-full px-3 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-emerald-400 "
                    />
                    <textarea
                      name="content"
                      rows={3}
                      value={editForm.content}
                      onChange={handleEditChange}
                      className="w-full px-3 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-emerald-400 resize-y"
                    />

                    {editError && (
                      <p className="text-sm text-rose-400">{editError}</p>
                    )}

                    <div className="flex gap-2 justify-end sm:justify-around">
                      <Button
                        type="button"
                        disabled={savingId === id}
                        onClick={() => handleSaveEdit(id)}
                        title="Сохранить"
                        aria-label="Сохранить"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span className="hidden sm:inline">
                          {savingId === id ? "Сохранение..." : "Сохранить"}
                        </span>
                      </Button>
                      <Button
                        type="button"
                        disabled={savingId === id}
                        onClick={cancelEditing}
                        variant="danger"
                        title="Отмена"
                        arial-label="Отмена"
                        className="inline-flex items-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        <span className=" hidden sm:inline">Отмена</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {note.title}
                    </h3>
                    <p className="text-slate-300 whitespace-pre-line">
                      {note.content}
                    </p>
                    {deleteError && (
                      <p className="text-sm text-rose-400 mt-2">
                        {deleteError}
                      </p>
                    )}
                    <div className="flex justify-end gap-x-2">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={deletingId === id}
                        onClick={() => startEditing(note)}
                        title="Редактировать"
                        arial-label="Редактировать"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Pencil className="w-4 h-4" />
                        <span className="hidden sm:inline">Редактировать</span>
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        disabled={deletingId === id}
                        onClick={() => handleDelete(id)}
                        title="Удалить"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">
                          {deletingId === id ? "Удаление..." : "Удалить"}
                        </span>
                      </Button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NoteList;
