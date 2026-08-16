const chatContainer = document.getElementById("chatContainer");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");

function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function formatMarkdown(text) {
    let html = escapeHtml(text);

    // Code inline
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

    // Horizontal rule
    html = html.replace(/^---$/gm, "<hr>"); 

    // Heading
    html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");

    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

    // Italic
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    // Bullet list
    html = html.replace(/^- (.+)$/gm, "<li>$1</li>");

    // Gabungkan list yang berurutan
    html = html.replace(
        /(<li>.*<\/li>)(\s*<li>.*<\/li>)*/g,
        "<ul>$&</ul>"
    );

    // Baris baru
    html = html.replace(/\n/g, "<br>");

    return html;
}

function addMessage(message, type) {
    const messageElement = document.createElement("div");
    messageElement.className = `message ${type}-message`;

    const avatar = type === "ai" ? "S" : "K";
    const sender = type === "ai" ? "StudyMate AI" : "Kamu";

    messageElement.innerHTML = `
        <div class="avatar">${avatar}</div>
        <div class="bubble">
            <div class="sender">${sender}</div>
            <div class="message-content">
                ${type === "ai" ? formatMarkdown(message) : escapeHtml(message)}
            </div>
        </div>
    `;

    chatContainer.appendChild(messageElement);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTypingIndicator() {
    const typingElement = document.createElement("div");

    typingElement.className = "message ai-message";
    typingElement.id = "typingIndicator";

    typingElement.innerHTML = `
        <div class="avatar">S</div>
        <div class="bubble typing-bubble">
            <div class="sender">StudyMate AI</div>
            <div class="typing">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;

    chatContainer.appendChild(typingElement);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById("typingIndicator");

    if (typingIndicator) {
        typingIndicator.remove();
    }
}

async function sendMessage() {
    const message = messageInput.value.trim();

    if (!message || sendButton.disabled) {
        return;
    }

    addMessage(message, "user");

    messageInput.value = "";
    messageInput.style.height = "auto";

    sendButton.disabled = true;
    sendButton.textContent = "Mengirim...";

    showTypingIndicator();

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        removeTypingIndicator();

        if (!response.ok) {
            throw new Error(data.error || "Terjadi kesalahan.");
        }

        addMessage(data.reply, "ai");

    } catch (error) {
        removeTypingIndicator();

        addMessage(
            "Maaf, terjadi kesalahan saat menghubungi StudyMate AI. Silakan coba lagi.",
            "ai"
        );

        console.error("Chat Error:", error);

    } finally {
        sendButton.disabled = false;
        sendButton.textContent = "Kirim";
        messageInput.focus();
    }
}

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";
    messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
});