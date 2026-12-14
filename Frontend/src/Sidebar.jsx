import "./Sidebar.css";
import { useContext, useEffect, useState } from "react";
import { MessageSquare, Plus, Search, Trash2, X, History, Heart } from "lucide-react";
import { MyContext } from "./MyContext";
import { listThreads, loadThread, removeThread } from "./api";

export default function Sidebar() {
    const {loading, setLoading, setError, allThreads, setAllThreads, currThreadId, setPrompt,
        setCurrThreadId, setPrevChats, mobile, open, setOpen, newChat} = useContext(MyContext);
    const [query, setQuery] = useState("");
    const matches = allThreads.filter(t => t.title.toLowerCase().includes(query.trim().toLowerCase()));

    useEffect(() => {
        let active = true;
        listThreads().then(threads => {
            if (active) setAllThreads(threads);
        }).catch(() => {
            if (active) setError("Could not load chat history.");
        });
        return () => { active = false; };
    }, [setAllThreads, setError]);

    useEffect(() => {
        if (!open || !mobile) return;
        const close = e => { if (e.key === "Escape") setOpen(false); };
        window.addEventListener("keydown", close);
        return () => window.removeEventListener("keydown", close);
    }, [open, mobile, setOpen]);

    async function changeThread(id) {
        setLoading(true);
        setError("");
        try {
            setPrevChats(await loadThread(id));
            setCurrThreadId(id);
            setPrompt("");
            if (mobile) setOpen(false);
        } catch {
            setError("Could not load this chat.");
        } finally {
            setLoading(false);
        }
    }

    async function deleteThread(id) {
        if (!window.confirm("Delete this conversation?")) return;
        setLoading(true);
        try {
            await removeThread(id);
            setAllThreads(prev => prev.filter(thread => thread.threadId !== id));
            if (id === currThreadId) newChat();
        } catch {
            setError("Could not delete this chat.");
        } finally {
            setLoading(false);
        }
    }

    if (!open) return null;
    return <>
        {mobile && <div className="shade" onClick={() => setOpen(false)} />}
        <aside aria-label="Chat history">
            <div className="brand">
                <img src="/plane.svg" alt="" />SigmaGPT
                {mobile && <button autoFocus className="icon" aria-label="Close sidebar" onClick={() => setOpen(false)}><X /></button>}
            </div>
            <button className="new" disabled={loading} onClick={() => { setQuery(""); newChat(); }}>
                <Plus size={18} /> New chat
            </button>
            <label className="search"><Search size={17} />
                <input type="search" placeholder="Search chats" aria-label="Search chats" value={query} onChange={e => setQuery(e.target.value)} />
            </label>
            <h2>Recent chats</h2>
            <div className="history">
                {!matches.length && <div className="empty"><History size={23} />{query ? "No matching chats" : "No chats yet"}</div>}
                {matches.map(({threadId, title}) =>
                    <div key={threadId} className={threadId === currThreadId ? "thread selected" : "thread"}>
                        <button disabled={loading} onClick={() => changeThread(threadId)} title={title}>
                            <MessageSquare size={16} /><span>{title}</span>
                        </button>
                        <button disabled={loading} className="icon delete" title="Delete chat" aria-label="Delete chat" onClick={() => deleteThread(threadId)}><Trash2 size={16} /></button>
                    </div>
                )}
            </div>
            <footer>By Arvind <Heart size={14} fill="currentColor" /></footer>
        </aside>
    </>;
}
