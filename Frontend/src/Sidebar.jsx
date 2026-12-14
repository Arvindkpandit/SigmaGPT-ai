import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import {v4 as uuid} from "uuid";
import logo from "./assets/blacklogo.png";
import {listThreads, loadThread, removeThread} from "./api";

function Sidebar() {
    const {loading, setLoading, setError, allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats} = useContext(MyContext);

    useEffect(() => {
        let active = true;
        listThreads().then(threads => {
            if (active) setAllThreads(threads);
        }).catch(() => {
            if (active) setError("Could not load chat history.");
        });
        return () => { active = false; };
    }, [setAllThreads, setError]);

    const createNewChat = () => {
        if (loading) return;
        setError("");
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuid());
        setPrevChats([]);
    };

    const changeThread = async (id) => {
        if (loading) return;
        setLoading(true);
        setError("");
        try {
            setPrevChats(await loadThread(id));
            setCurrThreadId(id);
            setPrompt("");
            setNewChat(false);
            setReply(null);
        } catch {
            setError("Could not load this chat.");
        } finally {
            setLoading(false);
        }
    };

    const deleteThread = async (id) => {
        if (loading) return;
        setLoading(true);
        try {
            await removeThread(id);
            setAllThreads(prev => prev.filter(thread => thread.threadId !== id));
            if (id === currThreadId) createNewChat();
        } catch {
            setError("Could not delete this chat.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="sidebar">
            <button aria-label="New chat" onClick={createNewChat}>
                <img src={logo} alt="gpt logo" className="logo"></img>
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>


            <ul className="history">
                {
                    allThreads?.map((thread, idx) => (
                        <li key={idx} 
                            onClick={() => changeThread(thread.threadId)}
                            className={thread.threadId === currThreadId ? "highlighted": " "}
                        >
                            {thread.title}
                            <i className="fa-solid fa-trash"
                                onClick={(e) => {
                                    e.stopPropagation(); //stop event bubbling
                                    deleteThread(thread.threadId);
                                }}
                            ></i>
                        </li>
                    ))
                }
            </ul>
 
            <div className="sign">
                <p>By ApnaCollege &hearts;</p>
            </div>
        </section>
    )
}

export default Sidebar;
