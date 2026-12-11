const API_BASE = 'http://localhost:5000/api/curriculos';

// Carregar talentos ao abrir a página
document.addEventListener('DOMContentLoaded', carregarTalentos);

async function carregarTalentos() {
    const container = document.getElementById('talentosContainer');
    container.innerHTML = `<div class="alert alert-info"><i class="fas fa-spinner fa-spin"></i> Carregando...</div>`;

    try {
        const resposta = await fetch(`${API_BASE}/talentos/listar`);

        if (!resposta.ok) {
            container.innerHTML = `<div class="alert alert-danger">Erro ao carregar o Banco de Talentos.</div>`;
            return;
        }

        const talentos = await resposta.json();

        if (talentos.length === 0) {
            container.innerHTML = `<div class="alert alert-warning">Nenhum currículo salvo no Banco de Talentos ainda.</div>`;
            return;
        }

        let html = `<div class="table-responsive"><table class="table table-hover">
            <thead><tr>
                <th>#</th>
                <th>Arquivo</th>
                <th>Pontuação</th>
                <th>Data</th>
                <th>Ações</th>
            </tr></thead><tbody>`;

        talentos.forEach((talento, index) => {
            html += `
                <tr>
                    <td>${index + 1}</td>
                    <td><i class="fas fa-file-pdf"></i> ${talento.nomeArquivo}</td>
                    <td><span class="badge bg-success">${talento.pontuacao}</span></td>
                    <td>${new Date(talento.dataSalvamento).toLocaleDateString('pt-BR')}</td>
                    <td>
                        <a href="${API_BASE}/talentos/baixar/${talento.id}" class="btn btn-sm btn-primary" download>
                            <i class="fas fa-download"></i> Baixar
                        </a>
                        <button class="btn btn-sm btn-danger" onclick="removerTalento(${talento.id})">
                            <i class="fas fa-trash"></i> Remover
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table></div>`;
        container.innerHTML = html;

    } catch (erro) {
        console.error('Erro:', erro);
        container.innerHTML = `<div class="alert alert-danger">Erro ao conectar com a API.</div>`;
    }
}

async function removerTalento(id) {
    if (!confirm('Tem certeza que deseja remover este currículo do Banco de Talentos?')) return;

    try {
        const resposta = await fetch(`${API_BASE}/talentos/remover/${id}`, {
            method: 'DELETE'
        });

        if (resposta.ok) {
            carregarTalentos(); // Recarregar a lista
        } else {
            alert('Erro ao remover.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Erro ao conectar com a API.');
    }
}

// Tema escuro
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const icon = themeToggle.querySelector('i');
    icon.classList.toggle('fa-sun');
    icon.classList.toggle('fa-moon');
});