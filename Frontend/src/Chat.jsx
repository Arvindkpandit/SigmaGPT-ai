import "./Chat.css";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { Check, Copy, LoaderCircle } from "lucide-react";

function Reply({content}) {
    const [status, setStatus] = useState("");
    useEffect(() => {
        if (!status) return;
        const timer = setTimeout(() => setStatus(""), 2000);
        return () => clearTimeout(timer);
    }, [status]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(content);
            setStatus("Copied");
        } catch {
            setStatus("Could not copy");
        }
    }

    return <article>
        <strong><img src="/plane.svg" alt="" />SigmaGPT</strong>
        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{content}</ReactMarkdown>
        <button className="icon copy" onClick={copy} aria-label="Copy reply" title="Copy reply">
            {status === "Copied" ? <Check size={16}/> : <Copy size={16}/>}
            <span aria-live="polite">{status}</span>
        </button>
    </article>;
}

export default function Chat({messages, pending}) {
    const latest = useRef(null);
    useEffect(() => {
        latest.current?.scrollIntoView({block: "start"});
    }, [messages, pending]);

    return <div className="chats">
        <div className="messages">
            {messages.map(({role, content}, i) => role === "user"
                ? <div key={i} ref={!pending && i === messages.length - 2 ? latest : null} className="question">{content}</div>
                : <Reply key={i} content={content} />)}
            {pending && <>
                <div className="question" ref={latest}>{pending}</div>
                <p role="status"><LoaderCircle size={17} /> Thinking...</p>
            </>}
        </div>
    </div>;
}
