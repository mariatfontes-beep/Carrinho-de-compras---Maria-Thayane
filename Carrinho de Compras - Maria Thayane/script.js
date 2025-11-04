// script.js
const catalogo = document.getElementById('catalogo');
const carrinhoModal = document.getElementById('carrinhoModal');
const verCarrinho = document.getElementById('verCarrinho');
const fechar = document.getElementById('fechar');
const listaCarrinho = document.getElementById('listaCarrinho');
const contador = document.getElementById('contador');
const total = document.getElementById('total');
const cepInput = document.getElementById('cep');
const buscarCEP = document.getElementById('buscarCEP');
const endereco = document.getElementById('endereco');

let carrinho = [];

// 1. Buscar produtos da API
async function carregarProdutos() {
  const resposta = await fetch('https://fakestoreapi.com/products');
  const produtos = await resposta.json();

  produtos.forEach(produto => {
    const card = document.createElement('div');
    card.classList.add('produto');
    card.innerHTML = `
      <img src="${produto.image}" alt="${produto.title}">
      <h3>${produto.title}</h3>
      <p>${produto.description.substring(0, 80)}...</p>
      <strong>R$ ${produto.price.toFixed(2)}</strong><br>
      <button onclick="adicionarCarrinho(${produto.id}, '${produto.title}', ${produto.price})">Adicionar</button>
    `;
    catalogo.appendChild(card);
  });
}
carregarProdutos();

// 2. Adicionar produto ao carrinho
function adicionarCarrinho(id, nome, preco) {
  carrinho.push({ id, nome, preco });
  atualizarCarrinho();
}

// 3. Remover produto do carrinho
function removerCarrinho(index) {
  carrinho.splice(index, 1);
  atualizarCarrinho();
}

// 4. Atualizar interface do carrinho
function atualizarCarrinho() {
  listaCarrinho.innerHTML = '';
  let soma = 0;

  carrinho.forEach((item, i) => {
    soma += item.preco;

    const li = document.createElement('li');
    li.innerHTML = `
      ${item.nome} - R$${item.preco.toFixed(2)}
      <button onclick="removerCarrinho(${i})" style="
        background:#ff99cc;
        border:none;
        border-radius:10px;
        padding:3px 8px;
        margin-left:10px;
        color:white;
        cursor:pointer;
      ">✖</button>
    `;
    listaCarrinho.appendChild(li);
  });

  contador.textContent = carrinho.length;
  total.textContent = `Total: R$${soma.toFixed(2)}`;
}

// 5. Modal do carrinho
verCarrinho.onclick = () => carrinhoModal.style.display = 'block';
fechar.onclick = () => carrinhoModal.style.display = 'none';
window.onclick = e => { if (e.target == carrinhoModal) carrinhoModal.style.display = 'none'; };

// 6. Buscar CEP (API ViaCEP)
buscarCEP.onclick = async () => {
  const cep = cepInput.value.replace(/\D/g, '');
  if (!cep) return alert('Digite um CEP válido.');

  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  const data = await res.json();

  if (data.erro) {
    endereco.textContent = 'CEP não encontrado.';
    return;
  }

  endereco.textContent = `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;
  mostrarMapa(data);
};

// 7. Mostrar mapa (Leaflet)
function mostrarMapa(data) {
  const mapaDiv = document.getElementById('mapa');
  mapaDiv.innerHTML = '';

  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${data.logradouro},${data.localidade}`)
    .then(r => r.json())
    .then(loc => {
      if (loc.length > 0) {
        const lat = loc[0].lat, lon = loc[0].lon;
        const mapa = L.map('mapa').setView([lat, lon], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(mapa);
        L.marker([lat, lon]).addTo(mapa).bindPopup('Endereço de entrega').openPopup();
      } else {
        mapaDiv.textContent = 'Localização não encontrada.';
      }
    });
}
