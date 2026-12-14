import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import {ScaleLoader} from "react-spinners";

import {sendMessage, listThreads, serviceStatus} from "./api";

function ChatWindow() {
    const {prompt, setPrompt, setReply, currThreadId, prevChats, setPrevChats, setNewChat,
        loading, setLoading, error, setError, setAllThreads} = useContext(MyContext);
    const [isOpen, setIsOpen] = useState(false);
    const [offline, setOffline] = useState(false);
    useEffect(() => {
        serviceStatus().then(status => setOffline(status.chatEnabled === false))
            .catch(() => setError("Could not reach the server. Please reload."));
    }, [setError]);

    const getReply = async () => {
        if (offline || loading || !prompt.trim()) return;
        setLoading(true);
        setError("");
        try {
            const {messages, reply} = await sendMessage(currThreadId, prompt.trim(), prevChats);
            setPrevChats(messages);
            setReply(reply);
            setNewChat(false);
            setPrompt("");
            setAllThreads(await listThreads());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    }

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>SigmaGPT <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                </div>
            </div>
            {
                isOpen && 
                <div className="dropDown">
                    <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem" onClick={() => { window.location.href = "/"; }}><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</div>
                </div>
            }
            <Chat></Chat>

            <ScaleLoader color="#fff" loading={loading}>
            </ScaleLoader>
            
            <div className="chatInput">
                {error && <p role="alert">{error}</p>}
                {offline ? <p role="status">Chat is temporarily unavailable. Please reload later.</p> :
                <div className="inputBox">
                    <input disabled={loading} maxLength={3000} placeholder="Ask anything"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
                    >
                           
                    </input>
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>}
                <p className="info">
                    SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    )
}

export default ChatWindow;
