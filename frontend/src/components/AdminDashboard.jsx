import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Button from "./Button";
import StatsCard from "./StatsCard";
import { Trash2 } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNotes: 0,
    adminsCount: 0,
  });
  const [users, setUsers] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/api/admin/dashboard");
        const {
          stats = { totalUsers: 0, totalNotes: 0, adminsCount: 0 },
          users = [],
          notes = [],
        } = response.data;
        setStats(stats);
        setUsers(users);
        setNotes(notes);
      } catch (error) {
        const message =
          error.response?.data?.message || "Ошибка при загрузке дашборда";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleDeleteNote = async (noteId) => {
    setError("");
    try {
      await api.delete(`/api/admin/notes/${noteId}`);
      setNotes((prevNotes) => prevNotes.filter((note) => note._id !== noteId));
      setStats((prevStats) => ({
        ...prevStats,
        totalNotes: Math.max(0, prevStats.totalNotes - 1),
      }));
    } catch (error) {
      const message =
        error.response?.data?.message || "Не удалось удалить заметку";
      setError(message);
    }
  };

  const handleDeleteUser = async (userId) => {
    setError("")
    try {
        await api.delete(`/api/admin/users/${userId}`);
        const removedNotesCount = notes.filter(
            (note) => (note.user?._id || note.user) === userId,
        ).length

        setUsers((prevUsers) => prevUsers.filter((user) => user._id !== userId));
        setNotes((prevNotes) => prevNotes.filter((note) => (note.user?._id || note.user) !== userId),)
        setStats((prevStats) => ({
            ...prevStats,
            totalUsers: Math.max(0, prevStats.totalUsers - 1),
            totalNotes: Math.max(0, prevStats.totalNotes - removedNotesCount),
        }));
    } catch (error) {
        const message = error.response?.data?.message || "Не удалось удалить пользователя";
        setError(message)
    }    
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-emerald-400">
          Панель администратора
        </h1>
        <Link to="/">
          <Button title="К заметкам">К заметкам</Button>
        </Link>
      </div>
      {loading && (
        <p className="text-slate-400 text-center"> Загрузка данных...</p>
      )}
      {error && (
        <p className="text-rose-400 bg-rose-950/40 border border-rose-800/60 rounded-lg p-3 text-center">
          Ошибка: {error}
        </p>
      )}
      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
            <StatsCard cardName="Пользователей: ">{stats.totalUsers}</StatsCard>
            <StatsCard cardName="Всего заметок: ">{stats.totalNotes}</StatsCard>
            <StatsCard cardName="Администраторов: ">
              {stats.adminsCount}
            </StatsCard>
          </div>
          <section className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 text-left mb-8">
            <h2 className="text-xl font-semibold text-emerald-400 mb-4">
              Пользователи ({users.length})
            </h2>
            {users.length === 0 ? (
              <p className="text-slate-400 text-sm">
                Пока нет зарегистрированных пользователей
              </p>
            ) : (
              <div className="space-y-3">
                {users.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-lg p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-sm text-slate-400 truncate">
                        {user.email}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row  sm:gap-6 shrink-0">
                        <div className="w-20 text-right shrink-0">
                          <span className="inline-block text-xs px-2.5 py-1 rounded bg-slate-800 text-emerald-300 border border-slate-700">
                            {user.role}
                          </span>
                          <p className="text-xs text-slate-400 mt-1">
                            Заметок: {user.notesCount ?? 0}
                          </p>
                        </div>
                        <div className="w-20 mt-2 sm:mt-0 sm:mr-4 text-right shrink-0">
                            {user.role === "user" && (
                                <Button variant="danger" title="Удалить" onClick={()=> handleDeleteUser(user._id)}>
                                        <Trash2 className="sm:hidden size-3"/>
                                        <span className="hidden sm:inline">Удалить</span>    
                                </Button>
                            )}
                        </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 text-left mb-8">
            <h2 className="text-xl font-semibold text-emerald-400 mb-4">
              Все заметки ({notes.length}){" "}
            </h2>

            {notes.length === 0 ? (
              <p className="text-slate-400 text-sm">Заметок пока нет</p>
            ) : (
              <div className="space-y-3 ">
                {notes.map((note) => (
                  <div
                    key={note._id}
                    className="flex items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-lg p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">
                        {note.title}
                      </p>
                      <p className="text-sm text-slate-300 mt-1 wrap-break-word">
                        {note.content}
                      </p>
                      <p className="text-xs text-slate-400 mt-2 truncate">
                        Автор: {note.user?.name || "Неизвестен"} ({note.user?.email || "Отсутствует"})
                      </p>
                    </div>
                    <Button
                      variant="danger"
                      onClick={() => handleDeleteNote(note._id)}
                      title="Удалить"
                    >
                      <div className="flex justify-center items-center gap-2">
                          <Trash2 className="sm:hidden size-4"/>
                          <span className="hidden sm:inline">Удалить</span>
                      </div>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
