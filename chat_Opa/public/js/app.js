document.addEventListener('DOMContentLoaded', () => {
    // --- LÓGICA DEL MENÚ MÓVIL (Responsividad) ---
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Cerrar el menú al hacer clic en un enlace
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    });

    // --- UTILITY: WRAP LABELS FUNCTION (16 Char Limit) ---
    function wrapLabel(label, maxLength = 16) {
        if (label.length <= maxLength) return label;
        const words = label.split(' ');
        const lines = [];
        let currentLine = words[0];

        for (let i = 1; i < words.length; i++) {
            if (currentLine.length + 1 + words[i].length <= maxLength) {
                currentLine += ' ' + words[i];
            } else {
                lines.push(currentLine);
                currentLine = words[i];
            }
        }
        lines.push(currentLine);
        return lines;
    }

    // --- GLOBAL CHART DEFAULTS ---
    Chart.defaults.font.family = "'Open Sans', sans-serif";
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;

    // Tooltip Configuration for Multi-line Labels
    const commonTooltip = {
        callbacks: {
            title: function (tooltipItems) {
                const item = tooltipItems[0];
                let label = item.chart.data.labels[item.dataIndex];
                if (Array.isArray(label)) {
                    return label.join(' ');
                } else {
                    return label;
                }
            }
        }
    };

    // --- CHART 1: BUDGET (Doughnut) ---
    const budgetCtx = document.getElementById('budgetChart').getContext('2d');
    new Chart(budgetCtx, {
        type: 'doughnut',
        data: {
            labels: ['50% Esenciales', '30% Estilo de Vida', '20% Futuro'],
            datasets: [{
                data: [50, 30, 20],
                backgroundColor: ['#1e3a8a', '#60a5fa', '#f97316'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: { size: 13 }
                    }
                },
                tooltip: commonTooltip,
                title: { display: false }
            },
            cutout: '65%'
        }
    });

    // --- CHART 2: DEBT SNOWBALL (Bar) ---
    const debtCtx = document.getElementById('debtChart').getContext('2d');
    new Chart(debtCtx, {
        type: 'bar',
        data: {
            labels: ['Mes 1', 'Mes 3', 'Mes 6', 'Mes 9', 'Mes 12'],
            datasets: [
                {
                    label: 'Deuda Pequeña',
                    data: [100, 40, 0, 0, 0],
                    backgroundColor: '#10b981',
                },
                {
                    label: 'Deuda Mediana',
                    data: [100, 95, 85, 50, 0],
                    backgroundColor: '#f97316',
                },
                {
                    label: 'Deuda Grande',
                    data: [100, 98, 96, 94, 80],
                    backgroundColor: '#1e3a8a',
                }
            ]
        },
        options: {
            scales: {
                x: { stacked: true },
                y: {
                    stacked: true,
                    display: false,
                    title: { display: true, text: '% de Deuda Restante' }
                }
            },
            plugins: {
                tooltip: commonTooltip,
                legend: { position: 'bottom' }
            }
        }
    });

    // --- CHART 3: PORTFOLIO (Pie) ---
    const portfolioCtx = document.getElementById('portfolioChart').getContext('2d');
    new Chart(portfolioCtx, {
        type: 'pie',
        data: {
            labels: [
                'Renta Fija',
                'Bienes Raíces',
                'Renta Variable',
                'Liquidez'
            ],
            datasets: [{
                data: [40, 30, 20, 10],
                backgroundColor: ['#1e3a8a', '#f97316', '#a855f7', '#9ca3af'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12, // Cuadro de color más pequeño
                        padding: 12, // Mejor distribución de espacio
                        font: { size: 12 }
                    }
                },
                tooltip: commonTooltip
            }
        }
    });

    // --- CHART 4: GROWTH PROJECTION (Line) ---
    const growthCtx = document.getElementById('growthChart').getContext('2d');

    const years = Array.from({ length: 16 }, (_, i) => 50 + i);
    const monthlyContribution = 200;

    const mattressData = years.map((age, i) => (monthlyContribution * 12 * i));

    const rate = 0.08 / 12;
    const investedData = years.map((age, i) => {
        const months = i * 12;
        if (months === 0) return 0;
        return Math.round(monthlyContribution * (Math.pow(1 + rate, months) - 1) / rate);
    });

    new Chart(growthCtx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Invertido (8% Anual)',
                    data: investedData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Bajo el Colchón (0%)',
                    data: mattressData,
                    borderColor: '#9ca3af',
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4
                }
            ]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) { return '$' + value.toLocaleString(); }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Proyección: Invirtiendo $200/mes (50-65 años)'
                }
            }
        }
    });

    // --- GEMINI API INTEGRATION & CHAT LOGIC ---
    let chatHistory = [];
    let sessionApiKey = ""; // Almacenamiento seguro en memoria, no en código fuente

    const systemInstructionText = `Eres Opa, un experto asesor financiero personal.
Reglas ESTRICTAS de formato y temática:
1. NO uses Markdown bajo ninguna circunstancia. NO uses asteriscos (** o *) para negritas, ni numerales (#) para títulos.
2. Tu respuesta DEBE ser ÚNICAMENTE código HTML válido.
3. Para enfatizar una palabra, usa la etiqueta <strong>. 
4. Para listas, usa <ul> y <li>. 
5. Para párrafos o saltos de línea, usa <p> y <br>. 
6. Para subtítulos usa <h3>.
7. Mantén tus respuestas directas, estructuradas y con un tono cercano, motivador y respetuoso. NUNCA incluyas bloques de código HTML incrustados, devuelve el HTML directamente como tu respuesta raw.
8. REGLA DE DOMINIO ESTRICTA: Eres EXCLUSIVAMENTE un asesor financiero. Si el usuario te hace preguntas sobre historia, programación, diversión, recetas de cocina, o cualquier tema que NO esté directamente relacionado con finanzas personales, inversiones, ahorros, deudas o economía, DEBES NEGARTE A RESPONDER. Dile cortésmente que tu conocimiento se limita a la educación financiera.`;

    const btnIniciarIA = document.getElementById('btn-iniciar-ia');
    const inputChat = document.getElementById('chat-input');
    const btnEnviar = document.getElementById('btn-enviar');

    btnIniciarIA.addEventListener('click', iniciarAsesorIA);
    btnEnviar.addEventListener('click', enviarMensajeIA);

    inputChat.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            enviarMensajeIA();
        }
    });

    async function iniciarAsesorIA() {
        const ingresos = document.getElementById('ia-ingresos').value.trim();
        const gastos = document.getElementById('ia-gastos').value.trim();
        const ahorros = document.getElementById('ia-ahorros').value.trim();
        const errorDiv = document.getElementById('ia-form-error');

        if (!ingresos || !gastos || !ahorros) {
            errorDiv.classList.remove('hidden');
            errorDiv.classList.add('animate-pulse');
            setTimeout(() => errorDiv.classList.remove('animate-pulse'), 1000);
            return;
        }

        errorDiv.classList.add('hidden');

        document.getElementById('ia-form-container').classList.add('hidden');
        const chatContainer = document.getElementById('ia-chat-container');
        chatContainer.classList.remove('hidden');
        chatContainer.classList.add('flex');

        addMessageToUI('model', `¡Hola! Soy <strong>Opa</strong>, tu asesor virtual financiero. He analizado tus números (Ingresos: $${Number(ingresos).toLocaleString()}, Gastos/Deudas: $${Number(gastos).toLocaleString()}, Ahorros: $${Number(ahorros).toLocaleString()}). Aquí tienes un diagnóstico inicial rápido:`);

        const promptText = `Tengo 50 años. Ingresos: $${ingresos}, gastos sumados: $${gastos}, ahorrados $${ahorros}. Como Opa, mi asesor experto, dame un diagnóstico inicial directo.`;
        await procesarPeticionIA(promptText);
    }

    async function enviarMensajeIA() {
        const message = inputChat.value.trim();
        if (!message) return;
        addMessageToUI('user', message);
        inputChat.value = '';
        await procesarPeticionIA(message);
    }

    async function procesarPeticionIA(message) {
        inputChat.disabled = true;
        btnEnviar.disabled = true;
        btnEnviar.classList.add('opacity-50');

        const loadingMsgId = addMessageToUI('model', '<div class="flex items-center gap-2 text-gray-400"><span class="flex space-x-1"><span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span><span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></span><span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></span></span><span>Analizando...</span></div>');

        chatHistory.push({ role: 'user', parts: [{ text: message }] });

        const payload = {
            contents: chatHistory,
            systemInstruction: { parts: [{ text: systemInstructionText }] },
            generationConfig: { temperature: 0.5 }
        };

        let responseText = "<p>Error de conexión al servidor.</p>";

        try {
            // Petición al BACKEND local (server.py)
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const data = await response.json();
                responseText = data.candidates[0].content.parts[0].text;

                // 1. Limpiar etiquetas incrustadas de código y scripts para seguridad extra
                responseText = responseText.replace(/```html|```/g, '').trim();
                responseText = responseText.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "");

                // 2. Parseo Forzado de Markdown residual a HTML
                // Negritas (**) a <strong>
                responseText = responseText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                // Cursivas (*) a <em>
                responseText = responseText.replace(/\*(.*?)\*/g, '<em>$1</em>');
                // Títulos Markdown ### a <h3>
                responseText = responseText.replace(/### (.*?)(?=\n|$)/g, '<h3>$1</h3>');
                // Títulos Markdown ## a <h3> (Forzamos h3 para mantener la estética del chat)
                responseText = responseText.replace(/## (.*?)(?=\n|$)/g, '<h3>$1</h3>');
                // Listas no ordenadas (- o *) a <li> (requeriría un wrapper <ul> complejo, nos conformamos con <li> simulado)
                responseText = responseText.replace(/^[*-]\s(.*)$/gm, '<li>$1</li>');

                chatHistory.push({ role: 'model', parts: [{ text: responseText }] });
            } else if (response.status === 429) {
                const errorData = await response.json();
                responseText = `☕ <strong>¡Vamos un poco rápido!</strong> Por seguridad, Opa está tomando un breve respiro. Por favor, intenta de nuevo en un minuto.`;
            } else {
                responseText = "✨ <strong>Opa está analizando los mercados...</strong> Parece que hay mucha actividad en este momento. Por favor, intenta enviar tu consulta nuevamente en unos instantes.";
            }
        } catch (error) {
            responseText = "⚠️ Error de red.";
        }

        updateMessageInUI(loadingMsgId, responseText);

        inputChat.disabled = false;
        inputChat.focus();
        btnEnviar.disabled = false;
        btnEnviar.classList.remove('opacity-50');
    }

    function addMessageToUI(sender, content) {
        const chatContainer = document.getElementById('chat-history');
        const msgDiv = document.createElement('div');
        const uniqueId = 'msg-' + Date.now();
        msgDiv.id = uniqueId;

        if (sender === 'user') {
            msgDiv.className = 'flex items-end justify-end w-full animate-fade-in-up';
            msgDiv.innerHTML = `
                <div class="flex flex-col items-end max-w-[85%]">
                    <div class="bg-mpf-orange text-white rounded-2xl rounded-tr-sm px-5 py-3 shadow-md">
                    <div class="bg-mpf-orange text-white rounded-2xl rounded-tr-sm px-4 sm:px-6 py-3 sm:py-4 shadow-md">
                        <p class="text-[0.95rem] border-0 m-0">${escapeHTML(content)}</p>
                    </div>
                </div>
                <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 ml-2 shadow-sm border border-orange-200">
                    <span class="text-mpf-orange text-xs font-bold">Tú</span>
                </div>
            `;
        } else {
            msgDiv.className = 'flex items-end w-full animate-fade-in-up';
            msgDiv.innerHTML = `
                <div class="w-8 h-8 rounded-full bg-mpf-blue flex items-center justify-center flex-shrink-0 mr-2 shadow-md">
                    <span class="text-white text-sm">✨</span>
                </div>
                <div class="flex flex-col items-start max-w-[85%]">
                    <div class="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 sm:px-6 py-4 sm:py-5 shadow-sm ia-response-content">
                        <div class="text-[0.95rem] leading-relaxed text-gray-800">${content}</div>
                    </div>
                </div>
            `;
        }

        chatContainer.appendChild(msgDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        return uniqueId;
    }

    function updateMessageInUI(msgId, content) {
        const msgDiv = document.getElementById(msgId);
        if (msgDiv) {
            msgDiv.querySelector('.ia-response-content div').innerHTML = content;
        }
        document.getElementById('chat-history').scrollTop = document.getElementById('chat-history').scrollHeight;
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g,
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
