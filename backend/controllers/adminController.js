import User from "../models/User.js";
import Note from "../models/Note.js";

// @desc    Получить статистику и данные для админ-дашборда
// @route   GET /api/admin/dashboard
// @access  Private/Admin

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [users, notes] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }),
      Note.find().populate("user", "name email role").sort({ createdAt: -1 }),
    ]);

    const noteCountByUser = notes.reduce((acc, note) => {
      const userId = note.user?._id?.toString();
      if (userId) {
        acc[userId] = (acc[userId] || 0) + 1;
      }
      return acc;
    }, {});

    const usersWithStats = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      notesCount: noteCountByUser[u._id.toString()] || 0,
    }));

    res.status(200).json({
      stats: {
        totalUsers: users.length,
        totalNotes: notes.length,
        adminsCount: users.filter((u) => u.role === "admin").length,
      },
      users: usersWithStats,
      notes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Удалить любую заметку (модерация)
// @route   DELETE /api/admin/notes/:id
// @access  Private/Admin
export const deleteAnyNote = async (req, res, next) => {
  try {
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404);
      return next(new Error("Заметка не найдена"));
    }
    res
      .status(200)
      .json({ message: "Заметка удалена администратором", id: req.params.id });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }
    if (user.role !== "user") {
      return res
        .status(403)
        .json({ message: "Можно удалить пользователя только с ролью user" });
    }
    if (req.user && user._id.toString() === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: "Нельзя удалить собственный аккаунт" });
    }

    await Note.deleteMany({ user: user._id });
    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Пользователь и его заметки удалены",
      deletedUser: id,
    });
  } catch (error) {
    console.error("Ошибка при удалении пользователя: ", error)
    return res.status(500).json({message: "Ошибка сервера"})
  }
};
