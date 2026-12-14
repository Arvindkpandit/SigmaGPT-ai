const key = process.env.GROQ_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
export const chatEnabled = Boolean(key?.startsWith("gsk_"));
if (!chatEnabled) console.warn("Chat disabled. Set GROQ_API_KEY in the service environment.");

export default async function getReply(message) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(25000),
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({
            model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
            messages: [{role: "user", content: message}],
            max_completion_tokens: 1024
        })
    });
    if (!response.ok) throw new Error(`Groq status ${response.status}`);
    const reply = (await response.json()).choices?.[0]?.message?.content;
    if (!reply?.trim()) throw new Error("Empty response");
    return reply;
}
