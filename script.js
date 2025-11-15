// Script simplificado: consome API Rick and Morty com fallback local

// Elementos DOM
const cardsContainer = document.getElementById('cardsContainer');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const resetBtn = document.getElementById('resetBtn');
const loading = document.getElementById('loading');
const noResults = document.getElementById('noResults');

let personagens = [];

// Fallback local (pequena amostra)
const fallback = [
  { nome: 'Rick Sanchez', imagem: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg', descricao: 'Gênio cientista', tipo: 'aliado', poder: 99 },
  { nome: 'Morty Smith', imagem: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg', descricao: 'Acompanhante de Rick', tipo: 'aliado', poder: 60 },
  { nome: 'Birdperson', imagem: 'https://rickandmortyapi.com/api/character/avatar/47.jpeg', descricao: 'Aliado antigo', tipo: 'aliado', poder: 85 },
  { nome: 'Mr. Meeseeks', imagem: 'https://rickandmortyapi.com/api/character/avatar/210.jpeg', descricao: 'Criatura sum', tipo: 'neutro', poder: 50 }
];

// Carregar personagens da API Rick and Morty
function carregarPersonagens() {
  loading.style.display = 'block';
  noResults.classList.remove('show');

  fetch('https://rickandmortyapi.com/api/character')
    .then(res => {
      if (!res.ok) throw new Error('Status ' + res.status);
      return res.json();
    })
    .then(data => {
      // A API retorna { info, results }
      const lista = Array.isArray(data.results) ? data.results : [];
      if (lista.length === 0) throw new Error('Resposta vazia');

      personagens = lista.map(ch => ({
        id: ch.id,
        nome: ch.name,
        imagem: ch.image || 'https://via.placeholder.com/280x350?text=Sem+Imagem',
        descricao: `${ch.species} • ${ch.status}`,
        tipo: ch.status === 'Alive' ? 'aliado' : ch.status === 'Dead' ? 'vilao' : 'neutro',
        poder: (ch.episode && ch.episode.length) ? ch.episode.length : Math.floor(Math.random() * 40) + 40
      }));

      loading.style.display = 'none';
      exibirCards(personagens);
    })
    .catch(err => {
      console.warn('Erro ao buscar Rick & Morty API:', err);
      // usar fallback
      setTimeout(() => {
        personagens = fallback.map((p, i) => ({ id: i + 1, ...p }));
        loading.style.display = 'none';
        exibirCards(personagens);
      }, 300);
    });
}

// Exibir cards
function exibirCards(lista) {
  cardsContainer.innerHTML = '';
  if (!lista || lista.length === 0) {
    noResults.classList.add('show');
    return;
  }
  noResults.classList.remove('show');

  lista.forEach((char, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = (i * 0.04) + 's';

    card.innerHTML = `
      <div class="card-image">
        <img class="card-image-img" src="${char.imagem}" alt="${char.nome}" onerror="this.src='https://via.placeholder.com/280x350?text=Sem+Imagem'">
      </div>
      <div class="card-content">
        <h2 class="card-name">${char.nome}</h2>
        <p class="card-description">${char.descricao}</p>
        <div class="card-stats">
          <div class="stat">
            <div class="stat-label">Poder</div>
            <div class="stat-value">${char.poder}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Tipo</div>
            <div class="stat-value">${char.tipo.substring(0,3).toUpperCase()}</div>
          </div>
        </div>
        <div class="card-footer">
          <span class="card-type type-${char.tipo}">${char.tipo.toUpperCase()}</span>
          <span class="card-year">#${char.id}</span>
        </div>
      </div>
    `;

    cardsContainer.appendChild(card);
  });
}

// Filtrar e pesquisar
function filtrar() {
  const termo = searchInput.value.trim().toLowerCase();
  const tipo = filterSelect.value;

  const resultado = personagens.filter(p => {
    const nomeMatch = p.nome.toLowerCase().includes(termo);
    const tipoMatch = tipo === '' || p.tipo === tipo;
    return nomeMatch && tipoMatch;
  });

  exibirCards(resultado);
}

// Event listeners
searchInput.addEventListener('input', filtrar);
filterSelect.addEventListener('change', filtrar);
resetBtn.addEventListener('click', () => { searchInput.value = ''; filterSelect.value = ''; exibirCards(personagens); });

// Iniciar
document.addEventListener('DOMContentLoaded', carregarPersonagens);
