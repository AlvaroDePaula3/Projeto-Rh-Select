
// API - URL CORRETA (USANDO HTTP)
const API_BASE = 'http://localhost:5000/api/curriculos';

// TEMA ESCURO/CLARO
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const icon = themeToggle.querySelector('i');
    icon.classList.toggle('fa-sun');
    icon.classList.toggle('fa-moon');
});

// UPLOAD DE ARQUIVOS
const fileInput = document.getElementById('fileInput');
const fileItems = document.getElementById('fileItems');
const uploadArea = document.getElementById('uploadArea');
const btnLimpar = document.getElementById('btnLimparArquivos');
let arquivos = [];
let arquivosEnviados = [];

function atualizarLista() {
    fileItems.innerHTML = '';
    if (arquivos.length === 0) {
        fileItems.innerHTML = '<li class="text-muted">Nenhum arquivo enviado ainda.</li>';
        return;
    }
    arquivos.forEach((arquivo) => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-file"></i> ${arquivo.name} (${(arquivo.size/1024).toFixed(1)} KB)`;
        fileItems.appendChild(li);
    });
}

fileInput.addEventListener('change', (e) => {
    arquivos.push(...Array.from(e.target.files));
    atualizarLista();
    fileInput.value = '';
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#2E6F40';
    uploadArea.style.background = 'rgba(128,0,0,0.05)';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#e0e0e0';
    uploadArea.style.background = 'transparent';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#e0e0e0';
    uploadArea.style.background = 'transparent';
    arquivos.push(...Array.from(e.dataTransfer.files));
    atualizarLista();
});

// FUNÇÕES DA API
async function enviarCurriculos() {
    if (arquivos.length === 0) {
        alert('Selecione ao menos um currículo.');
        return null;
    }

    // Filtrar apenas arquivos que ainda não foram enviados
    const arquivosNaoEnviados = arquivos.filter(
        filtroArquivos => !arquivosEnviados.includes(filtroArquivos.name)
    );

    if (arquivosNaoEnviados.length === 0) {
        console.log("✅ Todos os arquivos já foram enviados anteriormente.");
        return { sucesso: true, mensagem: "Nenhum arquivo novo para enviar." };
    }

    console.log(`📤 Enviando ${arquivosNaoEnviados.length} novo(s) arquivo(s)...`);

    const form = new FormData();
    arquivosNaoEnviados.forEach(a => form.append('arquivos', a));

    try {
        const respostasAPIenviar = await fetch(`${API_BASE}/enviar`, {
            method: 'POST',
            body: form
        });
        if (!respostasAPIenviar.ok) {
            console.error('Erro HTTP:', respostasAPIenviar.status);
            return null;
        }
        const resultadoAPI = await respostasAPIenviar.json();

        // Registrar os nomes enviados
        arquivosNaoEnviados.forEach(a => arquivosEnviados.push(a.name));
        console.log(`✅ ${arquivosNaoEnviados.length} arquivo(s) enviado(s) com sucesso.`);

        return resultadoAPI;
    } catch (erro) {
        console.error('Erro na requisição:', erro);
        return null;
    }
}

async function buscarPalavras(palavras) {
    try {
        const respostaAPIpalavras = await fetch(`${API_BASE}/buscar?palavras=${encodeURIComponent(palavras)}`);
        if (!respostaAPIpalavras.ok) {
            console.error('Erro HTTP:', respostaAPIpalavras.status);
            return null;
        }
        return await respostaAPIpalavras.json();
    } catch (erro) {
        console.error('Erro na requisição:', erro);
        return null;
    }
}

// LIMPAR O BANCO DE DADOS (VIA API)
async function limparBanco() {
    try {
        const resposta = await fetch(`${API_BASE}/limpar`, {
            method: 'DELETE'
        });
        
        if (resposta.ok) {
            console.log('✅ Banco limpo com sucesso!');
            return true;
        } else {
            console.error('❌ Erro ao limpar banco:', resposta.status);
            return false;
        }
    } catch (erro) {
        console.error('❌ Erro na requisição:', erro);
        return false;
    }
}

// BOTÃO LIMPAR ARQUIVOS (limpa lista visual E banco de dados)
btnLimpar.addEventListener('click', async () => {
    if (!confirm('⚠️ Isso vai apagar TODOS os currículos do banco e da lista. Continuar?')) {
        return;
    }
    
    // Limpar lista visual
    arquivos = [];
    arquivosEnviados = [];
    atualizarLista();
    
    // Limpar banco de dados
    await limparBanco();
    
    // Atualizar mensagem
    document.getElementById('resultadosContainer').innerHTML = `
        <div class="alert alert-info">
            <i class="fas fa-info-circle"></i> 
            Currículos removidos do banco e da lista. Envie novos arquivos.
        </div>
    `;
});

// EXIBIR RESULTADOS
function exibirResultados(dados) {
    const container = document.getElementById('resultadosContainer');
    
    if (!dados || dados.totalCurriculos === 0) {
        container.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle"></i> 
                Nenhum currículo enviado ainda. Envie alguns arquivos primeiro!
            </div>
        `;
        return;
    }

    if (dados.totalEncontrados === 0) {
        container.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-search"></i> 
                Nenhum currículo encontrou as palavras-chave.
                <br><small>Palavras buscadas: ${dados.palavrasChave.join(', ')}</small>
            </div>
        `;
        return;
    }

    const curriculos = dados.curriculosEncontrados;
    const totalPalavras = dados.palavrasChave.length;
    const palavras = dados.palavrasChave.join(', ');

    const aprovados = [];
    const parciais = [];
    const reprovados = [];

    curriculos.forEach(curriculo => {
        // LIMITAR PONTUAÇÃO AO TOTAL DE PALAVRAS (evita 110%)
        const pontuacaoMaxima = totalPalavras;
        const pontuacao = Math.min(curriculo.pontuacao, pontuacaoMaxima);
        const pct = (pontuacao / totalPalavras) * 100;
        
        const item = {
            id: curriculo.id,
            nome: curriculo.nomeArquivo,
            palavras: curriculo.palavrasEncontradas.join(', ') || 'Nenhuma',
            pontuacao: pontuacao,
            percentual: pct
        };
        if (pct >= 80) aprovados.push(item);
        else if (pct >= 50) parciais.push(item);
        else reprovados.push(item);
    });

    let html = `
        <div class="alert alert-success">
            <i class="fas fa-check-circle"></i> 
            <strong>${dados.totalEncontrados}</strong> currículo(s) encontrado(s) 
            de <strong>${dados.totalCurriculos}</strong> enviados.
            <br><small>Palavras buscadas: ${palavras}</small>
        </div>
        <div style="max-height: 500px; overflow-y: auto;">
    `;

    // ===== APROVADOS =====
    html += `
        <div style="background-color: #d4edda; border-left: 4px solid #28a745; padding: 12px; margin-bottom: 10px; border-radius: 8px;">
            <h5 style="color: #155724; margin: 0;">
                <i class="fas fa-check-circle"></i> Atende (${aprovados.length})
            </h5>
        </div>
    `;
    if (aprovados.length === 0) {
        html += `<p style="color: #999; padding-left: 16px;">Nenhum currículo atende completamente.</p>`;
    } else {
        html += `<ul style="list-style: none; padding-left: 16px;">`;
        aprovados.forEach(item => {
            html += `
                <li style="background: #f8f9fa; padding: 8px 12px; margin-bottom: 4px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                    <span><i class="fas fa-file-pdf" style="color: #28a745;"></i> <strong>${item.nome}</strong></span>
                    <div style="display: flex; gap: 8px; align-items: center;">
                        <span style="background: #28a745; color: white; padding: 2px 10px; border-radius: 12px; font-size: 0.8rem;">
                            ${item.percentual.toFixed(0)}%
                        </span>
                        <button class="btn-salvar-talento" 
                                data-id="${item.id}" 
                                data-pontuacao="${item.pontuacao}"
                                style="background: #28a745; color: white; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">
                            💾 Salvar
                        </button>
                    </div>
                </li>
            `;
        });
        html += `</ul>`;
    }

    // ===== PARCIAIS =====
    html += `
        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin-bottom: 10px; border-radius: 8px;">
            <h5 style="color: #856404; margin: 0;">
                <i class="fas fa-clock"></i> Parcial (${parciais.length})
            </h5>
        </div>
    `;
    if (parciais.length === 0) {
        html += `<p style="color: #999; padding-left: 16px;">Nenhum currículo atende parcialmente.</p>`;
    } else {
        html += `<ul style="list-style: none; padding-left: 16px;">`;
        parciais.forEach(item => {
            html += `
                <li style="background: #f8f9fa; padding: 8px 12px; margin-bottom: 4px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                    <span><i class="fas fa-file-pdf" style="color: #ffc107;"></i> <strong>${item.nome}</strong></span>
                    <div style="display: flex; gap: 8px; align-items: center;">
                        <span style="background: #ffc107; color: #333; padding: 2px 10px; border-radius: 12px; font-size: 0.8rem;">
                            ${item.percentual.toFixed(0)}%
                        </span>
                        <button class="btn-salvar-talento" 
                                data-id="${item.id}" 
                                data-pontuacao="${item.pontuacao}"
                                style="background: #ffc107; color: #333; border: none; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-size: 0.8rem;">
                            💾 Salvar
                        </button>
                    </div>
                </li>
            `;
        });
        html += `</ul>`;
    }

    // ===== NÃO ATENDE =====
    html += `
        <div style="background-color: #f8d7da; border-left: 4px solid #dc3545; padding: 12px; margin-bottom: 10px; border-radius: 8px;">
            <h5 style="color: #721c24; margin: 0;">
                <i class="fas fa-times-circle"></i> Não Atende (${reprovados.length})
            </h5>
        </div>
    `;
    if (reprovados.length === 0) {
        html += `<p style="color: #999; padding-left: 16px;">Nenhum currículo está completamente fora.</p>`;
    } else {
        html += `<ul style="list-style: none; padding-left: 16px;">`;
        reprovados.forEach(item => {
            html += `
                <li style="background: #f8f9fa; padding: 8px 12px; margin-bottom: 4px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                    <span><i class="fas fa-file-pdf" style="color: #dc3545;"></i> <strong>${item.nome}</strong></span>
                    <span style="background: #dc3545; color: white; padding: 2px 10px; border-radius: 12px; font-size: 0.8rem;">
                        ${item.percentual.toFixed(0)}%
                    </span>
                </li>
            `;
        });
        html += `</ul>`;
    }

    html += `</div>`;

    // ===== RESUMO RÁPIDO =====
    html += `
        <div style="margin-top: 16px; background: #f1f3f5; padding: 12px; border-radius: 8px;">
            <h6 style="margin: 0 0 8px 0;"><i class="fas fa-chart-bar"></i> Resumo rápido</h6>
            <div style="display: flex; gap: 16px; flex-wrap: wrap;">
                <div style="background: #d4edda; padding: 4px 12px; border-radius: 16px; color: #155724;">
                    ✅ Atende: ${aprovados.length}
                </div>
                <div style="background: #fff3cd; padding: 4px 12px; border-radius: 16px; color: #856404;">
                    🟡 Parcial: ${parciais.length}
                </div>
                <div style="background: #f8d7da; padding: 4px 12px; border-radius: 16px; color: #721c24;">
                    ❌ Não Atende: ${reprovados.length}
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Adicionar evento de clique nos botões "Salvar"
    document.querySelectorAll('.btn-salvar-talento').forEach(botao => {
        botao.addEventListener('click', async () => {
            const id = parseInt(botao.getAttribute('data-id'));
            const pontuacao = parseInt(botao.getAttribute('data-pontuacao'));

            // Desabilitar o botão para evitar cliques duplos
            botao.disabled = true;
            botao.textContent = '⏳ Salvando...';

            const sucesso = await salvarNoBancoDeTalentos(id, pontuacao);

            if (sucesso) {
                botao.textContent = '✅ Salvo';
                botao.style.background = '#155724';
            } else {
                botao.textContent = '💾 Salvar';
                botao.disabled = false;
            }
        });
    });
}

// BOTÃO BUSCAR
document.getElementById('btnBuscar').addEventListener('click', async () => {
    const container = document.getElementById('resultadosContainer');
    const palavras = document.getElementById('palavrasChave').value.trim();
    
    if (!palavras) {
        container.innerHTML = `<div class="alert alert-warning">Digite pelo menos uma palavra-chave.</div>`;
        return;
    }

    container.innerHTML = `<div class="alert alert-info"><i class="fas fa-spinner fa-spin"></i> Enviando e analisando...</div>`;

    // 1. Enviar currículos (apenas os novos)
    const upload = await enviarCurriculos();
    if (!upload) {
        container.innerHTML = `<div class="alert alert-danger">Erro ao enviar currículos. Verifique a API.</div>`;
        return;
    }

    // 2. Buscar palavras
    const resultado = await buscarPalavras(palavras);
    if (!resultado) {
        container.innerHTML = `<div class="alert alert-danger">Erro na busca. Verifique se a API está rodando.</div>`;
        return;
    }

    // 3. Exibir resultados
    exibirResultados(resultado);
});

// MENSAGEM INICIAL
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('resultadosContainer').innerHTML = `
        <div class="alert alert-info">
            <i class="fas fa-info-circle"></i> Envie currículos, digite palavras-chave e clique em "Buscar".
        </div>
    `;
});

// SALVAR NO BANCO DE TALENTOS
async function salvarNoBancoDeTalentos(curriculoId, pontuacao){
    try{
        const resposta = await fetch(`${API_BASE}/talentos/salvar`, {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                curriculoId: curriculoId,
                pontuacao: pontuacao
            })
        });
        if(!resposta.ok){
            const erro = await resposta.text();
            console.error('Erro ao salvar no banco de talentos:', erro);
            alert('Não foi possível salvar no banco de talentos, por favor, tente novamente.');
            return false;
        }

        const dados = await resposta.json();
        alert(`${dados.mensagem}`);
        return true;
    } catch(erro) {
        console.error('Erro na requisição:', erro);
        alert("Ocorreu um erro para conectar na API.");
        return false;
    }
}