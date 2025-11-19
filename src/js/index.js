// chave para indentificar os dados salvos pela nossa aplicação no navegador
const STORAGE_KEY = "promts_storage";

// estado carregar os prompts salvos e exibir
const state = {
  prompts: [],
  selectedId: null,
};

// Seletores dos elementos html por id
const elements = {
  promptTitle: document.getElementById("prompt-title"),
  promptContent: document.getElementById("prompt-content"),
  titleWrapper: document.getElementById("title-wrapper"),
  contentWrapper: document.getElementById("contet-wrapper"),
  btnOpen: document.getElementById("btn-open"),
  btnCollapse: document.getElementById("btn-collapse"),
  sidebar: document.querySelector(".sidebar"),
  btnSave: document.getElementById("btn-save"),
  list: document.getElementById("prompt-list"),
  search: document.getElementById("search-input"),
  btnNew: document.getElementById("btn-new"),
  btnCopy: document.getElementById("btn-copy"),
};

function updateEditableWrapperState(element, wrapper) {
  if (!element || !wrapper) return;

  // Normaliza o conteúdo removendo espaços em branco e quebras
  const text = element.textContent.trim();

  if (text === "") {
    wrapper.classList.add("is-empty");
  } else {
    wrapper.classList.remove("is-empty");
  }
}
// Funções para abrir e fechar a sidebar
function openSidebar() {
  elements.sidebar.style.display = "flex";
  elements.btnOpen.style.display = "none";
}

function closeSidebar() {
  elements.sidebar.style.display = "none";
  elements.btnOpen.style.display = "block";
}

/** Atualiza o estado de todos os wrappers editáveis. */
function updateAllEditableStates() {
  updateEditableWrapperState(elements.promptTitle, elements.titleWrapper);
  updateEditableWrapperState(elements.promptContent, elements.contentWrapper);
}


 // Anexa ouvintes de evento input para atualizar os wrappers em tempo real.
 
function attachAllEditableHandlers() {
  if (elements.promptTitle) {
    elements.promptTitle.addEventListener("input", () =>
      updateEditableWrapperState(elements.promptTitle, elements.titleWrapper)
    );
    // também atualiza no blur para garantir estado correto
    elements.promptTitle.addEventListener("blur", () =>
      updateEditableWrapperState(elements.promptTitle, elements.titleWrapper)
    );
  }

  if (elements.promptContent) {
    elements.promptContent.addEventListener("input", () =>
      updateEditableWrapperState(
        elements.promptContent,
        elements.contentWrapper
      )
    );
    elements.promptContent.addEventListener("blur", () =>
      updateEditableWrapperState(
        elements.promptContent,
        elements.contentWrapper
      )
    );
  }
}

function save() {
  const title = elements.promptTitle.textContent.trim();
  const content = elements.promptContent.innerHTML.trim();
  const hasContent = elements.promptContent.textContent.trim();
  console.log(hasContent);

  if (!title || !hasContent) {
    alert("Título e conteudo não podem estar vazio.");
    return;
  }

  if (state.selectedId) {
    // Editar prompt existente
    const existingPrompt = state.prompts.find((p) => p.id === state.selectedId);

    if (existingPrompt) {
      existingPrompt.title = title || "Sem título";
      existingPrompt.content = content || "Sem conteúdo";
      console.log(existingPrompt);
    }
  } else {
    const newPrompt = {
      id: Date.now().toString(),
      title,
      content,
    };
    state.prompts.unshift(newPrompt);
    state.selectedId = newPrompt.id;
    console.log(newPrompt);
  }
  renderList(elements.search.value);
  persist();
    alert("Prompt salvo com sucesso!");
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prompts));
  } catch (error) {
    console.log("Erro ao salvar no localStorage.:", error);
  }
}

function load() {
  try {
    const storage = localStorage.getItem(STORAGE_KEY);
    state.prompts = storage ? JSON.parse(storage) : [];
    state.selectedId = null;
  } catch (error) {
    console.log("Erro ao carregar do localStorage.:", error);
  }
}

function createPromptItem(prompt) {
  const tmp = document.createElement("div");
  tmp.innerHTML = prompt.content;
  return `
    <li class="prompt-item" data-id="${prompt.id}" data-action="select">
        <div class="prompt-item-body">
          <div class="prompt-item-title">${prompt.title}</div>
          <div class="prompt-item-description">${tmp.textContent}.</div>
        </div>
        <button class="btn-icon icon-button" data-action="remove">
          <img src="src/assets/remove.svg" alt="remover" class="icon icon-trash" />
        </button>
      </li>
    `;
}

function renderList(filter = "") {
  const filteredPrompts = state.prompts
    .filter((prompt) =>
      prompt.title.toLowerCase().includes(filter.toLowerCase().trim())
    )
    .map((p) => createPromptItem(p))
    .join("");

  elements.list.innerHTML = filteredPrompts;
}

function newPrompt() {
  state.selectedId = null;
  elements.promptTitle.textContent = "";
  elements.promptContent.textContent = "";
  updateAllEditableStates();
  elements.promptTitle.focus();
}

function copyToSelected() {
  try {
    const content = elements.promptContent
     navigator.clipboard.writeText(content.innerText);
    alert("Conteúdo copiado para a área de transferência!");
  } catch (error) {
    console.log("Erro ao copiar para área de transferência:", error);
    
  }
}

// Evento
elements.btnSave.addEventListener("click", save);
elements.btnNew.addEventListener("click", newPrompt);
elements.btnCopy.addEventListener("click", copyToSelected);
elements.search.addEventListener("input", function (event) {
  renderList(event.target.value);
});

elements.list.addEventListener("click", function (event) {
  const removeBtn = event.target.closest('[data-action="remove"]');
  const item = event.target.closest("[data-id]");

  if (!item) return;

  const id = item.getAttribute("data-id");
  //state.selectedId = id;
  console.log(id);

  if (removeBtn) {
    // Remover prompt
    state.prompts = state.prompts.filter((p) => p.id !== id);
    renderList(elements.search.value);
    persist();
    return;
  }

  if (event.target.closest('[data-action="select"]')) {
    const prompt = state.prompts.find((p) => p.id === id);

    if (prompt) {
      elements.promptTitle.textContent = prompt.title;
      elements.promptContent.innerHTML = prompt.content;

      updateAllEditableStates();
    }
  }
});

/** Inicializa os handlers e aplica o estado inicial */
function init() {
  load();
  renderList("");
  attachAllEditableHandlers();
  updateAllEditableStates();

  // Estado inicial: sidebar aberta, botão de abrir oculto
  elements.sidebar.style.display = "flex";
  elements.btnOpen.style.display = "none";

  // Eventos para abrir/fechar sidebar
  elements.btnOpen.addEventListener("click", openSidebar);
  elements.btnCollapse.addEventListener("click", closeSidebar);
}

// Executa a inicialização quando o DOM estiver pronto
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
