import "./ChatWindow.css";
import { lazy, Suspense, useContext, useEffect, useRef, useState } from "react";
import { MyContext } from "./MyContext";
import { ArrowUp, Moon, Sun, PanelLeft, SquarePen, CodeXml, Lightbulb, PenLine, GraduationCap, Menu } from "lucide-react";
import { sendMessage, listThreads, serviceStatus } from "./api";

const Chat = lazy(() => import("./Chat"));
const suggestions = [
    [<PenLine key="write" size={17} />, "Write", "Draft a professional email about "],
    [<CodeXml key="code" size={17} />, "Code", "Write a JavaScript function that "],
    [<Lightbulb key="ideas" size={17} />, "Brainstorm", "Suggest five creative ideas for "],
    [<GraduationCap key="learn" size={17} />, "Learn", "Explain in simple terms how "]
];

export default function ChatWindow({dark, toggleTheme}) {
    const {prompt, setPrompt, currThreadId, prevChats, setPrevChats, loading, setLoading,
        error, setError, setAllThreads, mobile, open, setOpen, newChat} = useContext(MyContext);
    const [offline, setOffline] = useState(false);
    const [pending, setPending] = useState("");
    const input = useRef(null);
    const intro = !prevChats.length && !pending;
    const themeLabel = dark ? "Light mode" : "Dark mode";

    useEffect(() => {
        serviceStatus().then(status => setOffline(status.chatEnabled === false))
            .catch(() => setError("Could not reach the server. Please reload."));
    }, [setError]);

    useEffect(() => {
        if (!input.current) return;
        input.current.style.height = "auto";
        input.current.style.height = input.current.scrollHeight + "px";
    }, [prompt, currThreadId]);

    async function getReply() {
        const message = prompt.trim();
        if (offline || loading || !message) return;
        setPending(message);
        setPrompt("");
        setLoading(true);
        setError("");
        try {
            const {messages} = await sendMessage(currThreadId, message, prevChats);
            setPrevChats(messages);
            await listThreads().then(setAllThreads).catch(() => setError("Could not refresh chat history."));
        } catch (err) {
            setError(err.message);
            setPrompt(message);
        } finally {
            setPending("");
            setLoading(false);
        }
    }

    return <main inert={mobile && open}>
        <header>
            <button className="icon" title="Toggle sidebar" aria-label="Toggle sidebar" aria-expanded={open}
                onClick={() => setOpen(!open)}>{mobile ? <Menu /> : <PanelLeft />}</button>
            <strong>{!open && "SigmaGPT"}</strong>
            <button className="icon" title={themeLabel} aria-label={themeLabel} onClick={toggleTheme}>
                {dark ? <Sun /> : <Moon />}
            </button>
            {(!open || mobile) && <button className="icon" title="New chat" aria-label="New chat" onClick={newChat} disabled={loading}><SquarePen /></button>}
        </header>
        <div className={intro ? "workspace welcome" : "workspace"}>
            {intro ? <div className="greeting">
                <div className="flight">
                    <svg viewBox="0 0 180 80" aria-hidden="true">
                        <path d="M4 58 C36 25 68 39 57 55 C42 77 24 37 86 33" />
                    </svg>
                    <img src="/plane.svg" alt="" />
                </div>
                <h1>How can I help you today?</h1>
            </div> : <Suspense fallback={<div className="chats" role="status">Loading chat...</div>}>
                <Chat messages={prevChats} pending={pending} />
            </Suspense>}
            <div className="compose">
                {error && <p role="alert">{error}</p>}
                {offline ? <p role="status">Chat is temporarily unavailable. Please reload later.</p> :
                <form onSubmit={e => {e.preventDefault(); getReply();}}>
                    <textarea ref={input} rows={1} readOnly={loading} maxLength={3000} placeholder="Ask anything"
                        aria-label="Ask anything" value={prompt} onChange={e => setPrompt(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && !mobile) {
                                e.preventDefault();
                                getReply();
                            }
                        }} />
                    <div className="tools">
                        <span><i /> Groq</span>
                        <button title="Send message" aria-label="Send message" disabled={loading || !prompt.trim()}><ArrowUp size={22} /></button>
                    </div>
                </form>}
                {intro && !offline && <div className="suggestions" style={{visibility: prompt ? "hidden" : "visible"}}>
                    {suggestions.map(([icon, label, start]) =>
                        <button key={label} disabled={loading} onClick={() => {
                            setPrompt(start);
                            input.current.focus();
                        }}>{icon}{label}</button>
                    )}
                </div>}
            </div>
        </div>
        <small>SigmaGPT can make mistakes. Check important info.</small>
    </main>;
}
