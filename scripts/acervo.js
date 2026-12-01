const CHAVE_ACERVO = 'acervoFilmes';
const containerFilmes = document.getElementById('filmes');

//#region ID
function gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
//#endregion

//#region Filmes
function carregarFilmes() {
    const raw = localStorage.getItem(CHAVE_ACERVO);
    let filmes = raw ? JSON.parse(raw) : []; //

    // Garante que filmes antigos sem id recebam um id e persistam
    let alterouId = false;
    filmes = filmes.map(filme => {
        if (!filme.id) {
            alterouId = true;
            return { ...filme, id: gerarId() };
        }
        return filme;
    });

    if (alterouId) {
        salvarFilmes(filmes);
    }

    return filmes;
}

function salvarFilmes(filmes) {
    localStorage.setItem(CHAVE_ACERVO, JSON.stringify(filmes));
}

function atualizarNomeFilme(id, novoNome) {
    const filmes = carregarFilmes();
    const idx = filmes.findIndex(f => f.id === id);
    if (idx === -1) return;

    filmes[idx].nome = novoNome;
    salvarFilmes(filmes);
    renderizarAcervo(id);
}

function excluirFilme(id) {
    const filmes = carregarFilmes().filter(f => f.id !== id);
    salvarFilmes(filmes);
    renderizarAcervo(null);
}
//#endregion

//#region region Proteção contra XSS
function escapeHtml(str) {
    if (!str && str !== 0) return '';
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function escapeAttr(str) {
    return escapeHtml(str);
}
//#endregion

function renderizarAcervo(idManterAberto = null) {
    containerFilmes.innerHTML = '';
    const filmes = carregarFilmes();

    //#region Renderizar filmes
    filmes.forEach(filme => {
        const itemDiv = document.createElement('div');
        itemDiv.classList.add('item');
        itemDiv.dataset.id = filme.id; //Coloca o ID do filme como um atributo data-id

        const nomeSeguro = escapeHtml(filme.nome || 'Sem título');
        const nomeAttr = escapeAttr(filme.nome || 'Filme');
        const linkSeguro = escapeAttr(filme.link || '#');

        const posterConteudo = filme.poster
            ? `<img src="${escapeAttr(filme.poster)}" alt="Pôster de ${nomeAttr}">`
            : `<div class="filme-poster-vazio">sem pôster</div>`;

        itemDiv.innerHTML = `
            <button class="filme-titulo" type="button" aria-expanded="false">
                <span class="seta">></span>
                <span class="nome-filme">${nomeSeguro}</span>
            </button>
            <div class="filme-detalhes">
                <div class="filme-conteudo">
                    <div class="filme-poster-box">
                        ${posterConteudo}
                    </div>
                    <div class="filme-info">
                        <div class="filme-info-topo">
                            <h3 class="filme-info-titulo">${nomeSeguro}</h3>
                            <div class="filme-acoes">
                                <button type="button" class="btn-acao-filme btn-editar-filme" title="Editar nome do filme" aria-label="Editar nome do filme">✏️</button>
                                <button type="button" class="btn-acao-filme btn-excluir-filme" title="Excluir filme" aria-label="Excluir filme">🗑️</button>
                            </div>
                        </div>
                        <div class="area-edicao-nome"></div>
                        <a class="filme-link-btn" href="${linkSeguro}" target="_blank" rel="noopener noreferrer">
                            assistir / acessar filme ↗
                        </a>
                    </div>
                </div>
            </div>
        `;

        containerFilmes.appendChild(itemDiv);
    });
    //#endregion

    // Configura acordeão + eventos de editar/excluir
    containerFilmes.querySelectorAll('.item').forEach(item => {
        const id = item.dataset.id;
        const botao = item.querySelector('.filme-titulo');
        const detalhes = item.querySelector('.filme-detalhes');
        const btnEditar = item.querySelector('.btn-editar-filme');
        const btnExcluir = item.querySelector('.btn-excluir-filme');
        const areaEdicao = item.querySelector('.area-edicao-nome');
        const tituloFicha = item.querySelector('.filme-info-titulo');

        function atualizarAlturaSeAberto() {
            if (item.classList.contains('ativo')) {
                detalhes.style.maxHeight = detalhes.scrollHeight + 'px';
            }
        }

        //Botão filme título
        botao.addEventListener('click', () => {
            if (item.classList.contains('ativo')) {
                item.classList.remove('ativo');
                botao.setAttribute('aria-expanded', 'false');
                detalhes.style.maxHeight = null;
            } else {
                item.classList.add('ativo');
                botao.setAttribute('aria-expanded', 'true');
                detalhes.style.maxHeight = detalhes.scrollHeight + 'px';
            }
        });

        //#region Editar
        btnEditar.addEventListener('click', (e) => {
            e.stopPropagation(); //Impede que este evento se propague na árvore DOM

            //Se já estiver aberto o input de edição, foca nele
            if (areaEdicao.querySelector('.edicao-nome-box')) {
                areaEdicao.querySelector('.edicao-nome-input').focus();
                return;
            }

            const filmesAtuais = carregarFilmes(); //Busca a lista mais recente de filmes salvos no localStorage
            const filmeAtual = filmesAtuais.find(f => f.id === id); //Percorre o array filmesAtuais procurando o primeiro item cujo id seja exatamente igual (===) ao id do card clicado
            const valorAtual = filmeAtual ? filmeAtual.nome : '';

            areaEdicao.innerHTML = `
                <div class="edicao-nome-box">
                    <input type="text" class="edicao-nome-input" value="${escapeAttr(valorAtual)}" placeholder="Novo nome do filme">
                    <button type="button" class="btn-salvar-edicao">Salvar</button>
                    <button type="button" class="btn-cancelar-edicao">Cancelar</button>
                </div>
            `;

            const inputEdicao = areaEdicao.querySelector('.edicao-nome-input');
            const btnSalvar = areaEdicao.querySelector('.btn-salvar-edicao');
            const btnCancelar = areaEdicao.querySelector('.btn-cancelar-edicao');

            atualizarAlturaSeAberto();
            inputEdicao.focus();
            inputEdicao.select();

            function confirmarEdicao() {
                const novoNome = inputEdicao.value.trim();
                if (!novoNome) {
                    alert('O nome do filme não pode ficar vazio.');
                    inputEdicao.focus();
                    return;
                }
                atualizarNomeFilme(id, novoNome);
            }

            btnSalvar.addEventListener('click', confirmarEdicao);

            inputEdicao.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter') {
                    ev.preventDefault();
                    confirmarEdicao();
                } else if (ev.key === 'Escape') {
                    areaEdicao.innerHTML = '';
                    atualizarAlturaSeAberto();
                }
            });

            btnCancelar.addEventListener('click', () => {
                areaEdicao.innerHTML = '';
                atualizarAlturaSeAberto();
            });
        });
        //#endregion

        //#region Excluir
        btnExcluir.addEventListener('click', (e) => {
            e.stopPropagation();
            const nomeExibido = tituloFicha.textContent;
            if (confirm(`Tem certeza que deseja excluir "${nomeExibido}" do acervo?`)) {
                excluirFilme(id);
            }
        });
        //#endregion

        //Mantém aberto o card do filme que foi editado
        if (idManterAberto && id === idManterAberto) {
            abrirItem();
        }
    });
}

renderizarAcervo();