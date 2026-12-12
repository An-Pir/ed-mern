import api from "../api/axios";
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Button from "./Button";
import NoteForm from "./NoteForm";
import NoteList from "./NoteList";
import NavBar from "./NavBar";

const Home = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("Token")),
  );
  const [userName, setUserName] = useState(
    localStorage.getItem("UserName") || "",
  );
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  const userRole = localStorage.getItem("UserRole") || "user";

  useEffect(() => {
    const token = localStorage.getItem("Token");
    const savedName = localStorage.getItem("UserName") || "";
    setIsAuthenticated(Boolean(token));
    setUserName(savedName);

    if (!token) {
      setNotes([]);
      return;
    }

    const fetchNotes = async () => {
      setLoadingNotes(true);
      try {
        const response = await api.get("/api/notes");
        setNotes(response.data);
      } catch (error) {
        console.error("Ошибка при загрузке: ", error);
      } finally {
        setLoadingNotes(false);
      }
    };
    fetchNotes();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("Token");
    localStorage.removeItem("UserName");
    localStorage.removeItem("UserRole");
    window.dispatchEvent(new Event("authChange"));
    setIsAuthenticated(false);
    setUserName("");
    navigate("/");
  };

  const handleNoteCreated = (newNote) => {
    setNotes((prevNotes) => [newNote, ...prevNotes]);
  };

  const handleNoteUpdated = (updatedNote) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        (note._id || note.id) === (updatedNote._id || updatedNote.id)
          ? updatedNote
          : note,
      ),
    );
  };

  const handleNoteDelete = (deletedId) => {
    setNotes((prevNotes) =>
      prevNotes.filter((note) => (note._id || note.id) !== deletedId),
    );
  };
  return (
    <div className=" text-center w-full">
      <h1 className="text-5xl font-bold text-emerald-400 mb-6">Твои заметки</h1>
      {isAuthenticated ? (
        <div className="w-full max-w-5xl mx-auto px-6 ">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-800/80 px-4 py-3 rounded-lg border border-slate-700 mb-6">
            <p className="text-pink-300 font-medium ">
              Пользователь:<span className="text-white px-2">{userName}</span>
            </p>
            <div className="flex gap-4">
              {userRole === "admin" && (
                <Link to="/admin/dashboard">
                  <Button>Админ-панель</Button>
                </Link>
              )}
              <Button variant="danger" onClick={handleLogout}>
                Выйти
              </Button>
            </div>
          </div>
          <div className="flex  flex-col gap-6 md:flex-row ">
            <NoteList
              notes={notes}
              loadingNotes={loadingNotes}
              onNoteUpdate={handleNoteUpdated}
              onNoteDelete={handleNoteDelete}
            />
            <div className="flex justify-center items-center w-full md:w-96 shrink-0 ">
              <NoteForm onNoteCreated={handleNoteCreated} />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-pink-300">
            Пожалуйста, авторизуйтесь или зарегистрируйтесь.
          </p>
          <div className="flex justify-center">
            <NavBar />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
