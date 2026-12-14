import {v4 as uuid} from "uuid";

const token = localStorage.getItem("sigma-session") || uuid();
localStorage.setItem("sigma-session", token);

async function request(path, options = {}) {
    const response = await fetch("/api/" + path, {
        ...options,
        headers: {"X-Session": token, "Content-Type": "application/json"},
        cache: "no-store"
    });
    if (response.status === 204) return;
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) throw new Error(data?.error || "Service unavailable. Please retry.");
    return data;
}

let status;
export function serviceStatus() {
    status ??= request("health").catch(error => {
        status = undefined;
        throw error;
    });
    return status;
}

async function browserHistory() {
    return (await serviceStatus()).history === "browser";
}

const read = () => JSON.parse(sessionStorage.getItem("sigma-chats") || "[]");
const save = chats => sessionStorage.setItem("sigma-chats", JSON.stringify(chats.slice(0, 50)));

export async function listThreads() {
    return await browserHistory() ? read() : request("thread");
}

export async function loadThread(id) {
    if (await browserHistory()) return read().find(t => t.threadId === id)?.messages || [];
    return request("thread/" + id);
}

export async function removeThread(id) {
    if (await browserHistory()) return save(read().filter(t => t.threadId !== id));
    return request("thread/" + id, {method: "DELETE"});
}

export async function sendMessage(threadId, message, previous) {
    const local = await browserHistory();
    const {reply} = await request("chat", {method: "POST", body: JSON.stringify({threadId, message})});
    const messages = [...previous, {role: "user", content: message}, {role: "assistant", content: reply}];
    if (local) {
        const title = messages[0].content.slice(0, 80);
        save([{threadId, title, messages}, ...read().filter(t => t.threadId !== threadId)]);
    }
    return {reply, messages};
}
