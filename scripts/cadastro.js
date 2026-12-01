//CADASTRO
const cadMensagem = document.getElementById('cadMensagem');

document.getElementById('cad').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const cadNome = document.getElementById('cadNome').value;
    const cadEmail = document.getElementById('cadEmail').value;

    //Verificação de espaços em branco
    if (cadNome === '' || cadEmail === '') {
        cadMensagem.innerHTML = 'Preencha todos os campos.';
        return;
    }

    //Verificação de cadNome
    for (let i = 0; i < cadNome.length; i++) {
        if (!isNaN(cadNome[i]) && cadNome[i].trim() !== '') {
            cadMensagem.innerHTML = 'Nome deve conter apenas caracteres válidos.';
            return;
        }
    }

    //Verficação de cadEmail
    for (let i = 0; i < cadEmail.length; i++) {
        if (cadEmail[i] === ' ') {
            cadEmail.innerHTML = 'E-mail inválido.';
            return;
        }
    }

    window.location.href = 'usuario.html'; //Alterar para página CUD
});