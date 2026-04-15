import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

const API = `${API_BASE_URL}/api/todos`;

export default function Dashboard({ setAuth }) {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("Low");
  const [category, setCategory] = useState("General");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("All"); 
  const [activeCategory, setActiveCategory] = useState("All");
  const [user, setUser] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    document.title = "Dashboard | TaskFlow Pro";
    fetchTodos();
    fetchUser();
  }, []);

  async function fetchUser() {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUser(data);
    } catch (err) {
      console.error("Failed to fetch user", err);
    }
  }

  async function fetchTodos() {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch(API, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setTodos(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function addTodo() {
    if (!text.trim()) return;

    const token = localStorage.getItem("token");
    await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        text,
        priority,
        category,
        dueDate: dueDate || null,
        description
      }),
    });

    setText("");
    setDueDate("");
    setPriority("Low");
    setDescription("");
    fetchTodos();
  }

  async function toggleTodo(id, completed) {
    const token = localStorage.getItem("token");
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ completed: !completed }),
    });
    fetchTodos();
  }

  async function deleteTodo(id) {
    const token = localStorage.getItem("token");
    await fetch(`${API}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchTodos();
  }

  function logout() {
    localStorage.removeItem("token");
    setAuth(false);
  }

  const categories = ["All", ...new Set(todos.map(t => t.category || "General"))];

  const filteredTodos = todos
    .filter((t) => t.text.toLowerCase().includes(search.toLowerCase()))
    .filter((t) => {
      if (filter === "Active") return !t.completed;
      if (filter === "Completed") return t.completed;
      return true;
    })
    .filter((t) => {
      if (activeCategory === "All") return true;
      return (t.category || "General") === activeCategory;
    });

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-72 bg-slate-900 border-r border-slate-800 relative z-20">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-xl font-black tracking-tight text-white italic underline underline-offset-8 decoration-blue-500/50">TASKFLOW</span>
          </div>

          <div className="space-y-8">
            <nav className="space-y-1">
              <h3 className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Operations</h3>
              {[
                { id: "All", label: "Fleet View", icon: "M4 6h16M4 10h16M4 14h16M4 18h16" },
                { id: "Active", label: "In Production", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
                { id: "Completed", label: "Delivered", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${filter === f.id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.icon} />
                  </svg>
                  <span className="text-sm font-bold">{f.label}</span>
                </button>
              ))}
            </nav>

            <div className="space-y-1">
              <h3 className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Projects</h3>
              <div className="max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${activeCategory === cat
                      ? "text-blue-400 font-bold bg-blue-400/5"
                      : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                      }`}
                  >
                    <span className="opacity-40 text-xs">#</span>
                    <span className="text-sm">{cat}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto p-6 space-y-3">
          <Link
            to="/pricing"
            className="flex items-center gap-3 p-4 rounded-xl bg-blue-800 text-white shadow-xl shadow-blue-900/40 group hover:bg-blue-700 transition-all border border-blue-600/50"
          >
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-black text-[10px]">PRO</div>
            <div className="text-left">
              <p className="text-xs font-black">Elite Protocol</p>
              <p className="text-[10px] opacity-70">Scale production</p>
            </div>
          </Link>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-400/5 transition-all font-bold text-sm"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout session
          </button>
        </div>
      </aside>

      {/* CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="flex justify-between items-center px-10 py-5 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Locate objectives or records..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 outline-none transition-all focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 text-sm font-medium"
              />
              <svg className="h-4 w-4 text-slate-400 absolute left-3.5 top-[11px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-xs font-black text-slate-900 mb-0.5">{user?.name || "Corporate User"}</span>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{user?.subscriptionPlan || "Standard"} License</span>
            </div>
            <button 
              onClick={() => setShowProfile(!showProfile)}
              className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white border border-slate-700 shadow-lg hover:scale-105 transition-all"
            >
              <span className="text-sm font-black">{user?.name?.[0]?.toUpperCase() || "C"}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-10 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            {/* WELCOME */}
            <div className="mb-12">
              <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Mission Control</h2>
              <p className="text-slate-500 font-medium italic">Status: {todos.length - completedCount > 0 ? `${todos.length - completedCount} active objectives remaining` : "All production targets met"}</p>
            </div>

            {/* QUICK STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
              {[
                { label: "Delivered", val: completedCount, color: "text-emerald-600", bg: "bg-emerald-50" },
                { label: "At Risk", val: todos.filter(t => t.priority === "High" && !t.completed).length, color: "text-red-600", bg: "bg-red-50" },
                { label: "Efficiency", val: `${todos.length > 0 ? Math.round((completedCount/todos.length)*100) : 0}%`, color: "text-blue-600", bg: "bg-blue-50" }
              ].map((s, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{s.label}</p>
                  <p className={`text-3xl font-black ${s.color}`}>{s.val}</p>
                </div>
              ))}
            </div>

            {/* INPUT */}
            <section className="bg-white border border-slate-200 rounded-3xl p-10 mb-12 shadow-md">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="flex-1 w-full">
                    <input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Initialize new objective..."
                      className="w-full text-2xl font-bold bg-transparent border-none outline-none focus:ring-0 text-slate-900 placeholder-slate-300"
                    />
                    <input
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Add technical specifications or context..."
                      className="w-full text-sm font-medium bg-transparent border-none outline-none focus:ring-0 text-slate-500 placeholder-slate-400 mt-1"
                    />
                  </div>
                  <button
                    onClick={addTodo}
                    disabled={!text.trim()}
                    className="px-10 py-4 bg-blue-900 text-white rounded-xl font-bold text-sm hover:bg-blue-950 transition-all shadow-xl shadow-blue-900/20 disabled:hidden"
                  >
                    Execute Command
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-8 pt-8 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Priority</span>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 px-3 py-1.5 outline-none focus:border-blue-500"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tag</span>
                    <input
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Operations"
                      className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 px-3 py-1.5 outline-none w-32 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deadline</span>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 px-3 py-1.5 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* LIST */}
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {filteredTodos.map((todo) => (
                  <motion.div
                    key={todo._id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-900/5 transition-all cursor-pointer"
                    onClick={() => setSelectedTask(todo)}
                  >
                    <div className="flex items-center gap-6 flex-1 min-w-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleTodo(todo._id, todo.completed); }}
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${todo.completed ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-50 border-slate-200"}`}
                      >
                        {todo.completed && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                      </button>
                      <div className="flex-1 truncate pr-6">
                        <h3 className={`text-lg font-bold transition-all ${todo.completed ? "text-slate-300 italic line-through" : "text-slate-900"}`}>{todo.text}</h3>
                        <div className="flex items-center gap-4 mt-1">
                          <span className={`text-[9px] font-black uppercase tracking-widest ${todo.priority === "High" ? "text-red-500" : "text-blue-500"}`}>{todo.priority} Priority</span>
                          {todo.category && <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1.5"><div className="w-1 h-1 rounded-full bg-slate-300" />{todo.category}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); deleteTodo(todo._id); }} className="p-2 text-slate-400 hover:text-red-600 transition-all">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setSelectedTask(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] w-full max-w-2xl p-12 shadow-2xl relative border border-slate-200"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedTask(null)}
                className="absolute top-8 right-8 text-slate-300 hover:text-slate-900 transition-all font-bold text-xl"
              >✕</button>
              <div className="mb-10">
                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 ${selectedTask.priority === "High" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"}`}>{selectedTask.priority} PRIORITY</span>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">{selectedTask.text}</h2>
              </div>
              <div className="space-y-10">
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Specifications</h4>
                  <p className="text-slate-700 text-lg leading-relaxed font-medium bg-slate-50 p-6 rounded-2xl border border-slate-100 italic">{selectedTask.description || "No technical documentation provided."}</p>
                </div>
                <div className="flex flex-wrap gap-8 items-center text-slate-500">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Tag</p>
                    <p className="text-sm font-bold text-slate-900">#{selectedTask.category || "General"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Deadline</p>
                    <p className="text-sm font-bold text-slate-900">{selectedTask.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString() : "No timestamp"}</p>
                  </div>
                </div>
                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={() => { toggleTodo(selectedTask._id, selectedTask.completed); setSelectedTask(null); }}
                    className="flex-1 py-4 bg-blue-900 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20"
                  >
                    {selectedTask.completed ? "Re-open Mission" : "Mark as Delivered"}
                  </button>
                  <button onClick={() => { deleteTodo(selectedTask._id); setSelectedTask(null); }} className="px-6 py-4 bg-white border border-slate-200 text-red-600 rounded-xl font-bold hover:bg-red-50">Archive</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROFILE */}
      <AnimatePresence>
        {showProfile && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-24 right-10 bg-white border border-slate-200 rounded-2xl p-6 w-80 shadow-2xl z-50"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-xl bg-slate-900 flex items-center justify-center text-white text-2xl font-black mb-4">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <h3 className="text-lg font-black text-slate-900 leading-tight">{user?.name}</h3>
              <p className="text-xs text-slate-400 font-bold mt-1">{user?.email}</p>
              <div className="w-full h-px bg-slate-100 my-6" />
              <button 
                onClick={logout}
                className="w-full py-3 rounded-lg text-red-600 font-bold hover:bg-red-50 transition-all text-sm"
              >
                Terminate Session
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
