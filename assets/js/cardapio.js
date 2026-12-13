    // Função para transformar o nome da categoria em um ID válido para os links (slug)
    function gerarIdLink(texto) {
        return texto.toString().toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "") 
            .replace(/[^\w\s-]/g, "") 
            .trim()
            .replace(/\s+/g, "-"); 
    }

    function escaparHTML(texto) {
        return String(texto).replace(/[&<>"']/g, caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caractere]);
    }

    // Função para renderizar o cardápio
    function carregarCardapio() {
        fetch('../assets/json/cardapio.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Falha ao carregar o cardápio.');
                }
                return response.json();
            })
            .then(dados => {
                const container = document.getElementById('cardapio');
                let html = '';
                const pratos = [];

                // Percorre cada categoria (Entradas, Carnes, etc.)
                for (const [categoria, itens] of Object.entries(dados)) {
                    
                    const idSecao = gerarIdLink(categoria);
                    const categoriaHTML = escaparHTML(categoria);

                    // Adiciona a section, o H2 e o link "Voltar ao topo" usando flexbox para alinhamento
                    html += `
                    <section id="${idSecao}">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 15px;">
                            <h2 style="margin-bottom: 0;">${categoriaHTML}</h2>
                            <a href="#" class="voltar-topo">
                                <i class="fa-solid fa-chevron-up"></i><span class="desktop"> Voltar ao topo</span>
                            </a>
                        </div>\n`;

                    // Percorre os pratos dentro da categoria
                    itens.forEach(prato => {
                        const indicePrato = pratos.push({ ...prato, categoria }) - 1;
                        const usarFallback = !prato.imagem || prato.imagem === "" || prato.imagem.includes('logo.png');
                        const imgSrc = escaparHTML(usarFallback ? "../assets/images/logo.png" : prato.imagem);
                        const imgAlt = escaparHTML(usarFallback ? "Imagem não disponível" : (prato.alt || prato.item));
                        const classeImg = usarFallback ? "item-img center" : "item-img";
                        
                        let precoFormatado = prato.preco.toFixed(2).replace('.', ',');
                        if (precoFormatado.endsWith(',00')) {
                            precoFormatado = precoFormatado.replace(',00', ',');
                        }

                        const descHTML = prato.descricao && prato.descricao.trim() !== "" 
                            ? `<p class="item-desc gitan-medium">${escaparHTML(prato.descricao)}</p>`
                            : "";

                        html += `
                        <div class="menu-item" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Ver detalhes de ${escaparHTML(prato.item)}" data-prato-index="${indicePrato}">
                            <div class="${classeImg}">
                                <img src="${imgSrc}" alt="${imgAlt}">
                            </div>
                            <div class="item-header">
                                <p class="item-name ganache">${escaparHTML(prato.item)}</p>
                                ${descHTML}
                            </div>
                            <div class="item-price ganache">${escaparHTML(precoFormatado)}</div>
                        </div>\n`;
                    });

                    html += `</section>\n`;
                }

                container.innerHTML = html;
                configurarModal(pratos);
            })
            .catch(erro => {
                console.error('Erro:', erro);
                document.getElementById('cardapio-dinamico').innerHTML = '<p style="text-align: center;">Erro ao carregar o cardápio. Tente novamente mais tarde.</p>';
            });
    }

    function configurarModal(pratos) {
        const modal = document.getElementById('prato-lightbox');
        const imagem = document.getElementById('prato-modal-imagem');
        const categoria = document.getElementById('prato-modal-categoria');
        const titulo = document.getElementById('prato-modal-titulo');
        const descricao = document.getElementById('prato-modal-descricao');
        const preco = document.getElementById('prato-modal-preco');
        const botaoFechar = document.getElementById('fechar-prato');
        let elementoAnterior = null;

        function fecharModal() {
            modal.classList.remove('ativa');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-aberto');
            if (elementoAnterior) elementoAnterior.focus();
        }

        function abrirModal(elemento) {
            const prato = pratos[Number(elemento.dataset.pratoIndex)];
            const usarFallback = !prato.imagem || prato.imagem === "" || prato.imagem.includes('logo.png');

            elementoAnterior = elemento;
            imagem.src = usarFallback ? "../assets/images/logo.png" : prato.imagem;
            imagem.alt = usarFallback ? "Imagem não disponível" : (prato.alt || prato.item);
            categoria.textContent = prato.categoria;
            titulo.textContent = prato.item;
            descricao.textContent = prato.descricao || "Consulte nossa equipe para mais detalhes sobre este item.";
            preco.textContent = `${prato.preco.toFixed(0).replace('.', ',')},`;
            modal.classList.add('ativa');
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-aberto');
            botaoFechar.focus();
        }

        document.getElementById('cardapio').addEventListener('click', evento => {
            const item = evento.target.closest('.menu-item[data-prato-index]');
            if (item) abrirModal(item);
        });

        document.getElementById('cardapio').addEventListener('keydown', evento => {
            const item = evento.target.closest('.menu-item[data-prato-index]');
            if (!item) return;

            if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault();
                abrirModal(item);
            }
        });

        botaoFechar.addEventListener('click', fecharModal);
        modal.addEventListener('click', evento => {
            if (evento.target === modal) fecharModal();
        });
        modal.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                fecharModal();
                return;
            }

            if (evento.key === 'Tab') {
                evento.preventDefault();
                botaoFechar.focus();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', carregarCardapio);