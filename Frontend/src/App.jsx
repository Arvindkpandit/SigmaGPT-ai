import '@fontsource-variable/inter/index.css';
import './App.css';
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import { MyContext } from "./MyContext";
import { useEffect, useState } from 'react';
import { v4 as uuid } from "uuid";

const compact = window.matchMedia("(max-width: 800px)");

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [currThreadId, setCurrThreadId] = useState(() => uuid());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [prevChats, setPrevChats] = useState([]);
  const [allThreads, setAllThreads] = useState([]);
  const [mobile, setMobile] = useState(compact.matches);
  const [open, setOpen] = useState(!compact.matches);
  const [dark, setDark] = useState(() => localStorage.getItem("sigma-theme") === "dark");

  useEffect(() => {
    function resize() {
      setMobile(compact.matches);
      setOpen(!compact.matches);
    }
    compact.addEventListener("change", resize);
    return () => compact.removeEventListener("change", resize);
  }, []);

  function toggleTheme() {
    localStorage.setItem("sigma-theme", dark ? "light" : "dark");
    setDark(!dark);
  }

  function newChat() {
    if (loading) return;
    setError("");
    setPrompt("");
    setCurrThreadId(uuid());
    setPrevChats([]);
    if (mobile) setOpen(false);
  }

  const value = {
    loading, setLoading, error, setError, prompt, setPrompt, currThreadId, setCurrThreadId,
    prevChats, setPrevChats, allThreads, setAllThreads, mobile, open, setOpen, newChat
  };
  return (
    <MyContext.Provider value={value}>
      <div className={dark ? "app dark" : "app"}>
        <Sidebar />
        <ChatWindow dark={dark} toggleTheme={toggleTheme} />
      </div>
    </MyContext.Provider>
  );
}
