//CATÁLOGO
const CHAVE_ACERVO = 'acervoFilmes';

function gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

document.getElementById('lista').addEventListener('submit', function(event) {
    event.preventDefault(); // Evita que a página recarregue antes de salvar

    const nome = document.getElementById('listaFilme').value.trim();
    const link = document.getElementById('listaLink').value.trim();
    const posterInput = document.getElementById('listaPoster');

    if (!nome || !link) {
        alert('Por favor, preencha o nome e o link do filme.');
        return;
    }

    //Função auxiliar para salvar no localStorage
    function salvarFilme(posterBase64) {
        //Pega a lista existente ou cria um array vazio
        const filmesSalvos = JSON.parse(localStorage.getItem('acervoFilmes')) || [];

        //Adiciona o novo filme
        filmesSalvos.push({
            id: gerarId(),
            nome: nome,
            link: link,
            poster: posterBase64 // Será null se nenhuma imagem foi enviada
        });

        //Salva de volta no localStorage
        try {
            localStorage.setItem('acervoFilmes', JSON.stringify(filmesSalvos));
            alert('Filme adicionado ao acervo com sucesso!');
            document.getElementById('lista').reset(); // Limpa o formulário
        } catch (e) {
            alert('Erro: A imagem do pôster é muito grande para o armazenamento local. Tente uma imagem menor.');
        }
    }

    //Verifica se o usuário selecionou uma imagem
    if (posterInput.files && posterInput.files[0]) {
        const reader = new FileReader();
        
        //Quando terminar de converter a imagem para texto (Base64), salva o filme
        reader.onload = function(e) {
            salvarFilme(e.target.result);
        };
        
        reader.readAsDataURL(posterInput.files[0]);
    } else {
        //Salva sem pôster caso não tenha sido enviado
        salvarFilme(null);
    }
});