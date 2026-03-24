const descricaoEl = document.getElementById('descricao');
const valorEl = document.getElementById('valor');
const tipoEl = document.getElementById('tipo');
const adicionarBtn = document.getElementById('adicionar');
const limparBtn = document.getElementById('limparTudo');
const movimentacoesEl = document.getElementById('movimentacoes');
const saldoEl = document.getElementById('saldo');
const receitaTotalEl = document.getElementById('receitaTotal');
const despesaTotalEl = document.getElementById('despesaTotal');
const mensagemEl = document.getElementById('mensagem');

let movimentacoes = [];
const STORAGE_KEY = 'calculadora_movimentacoes';

function salvarDados() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movimentacoes));
  mensagemEl.textContent = 'Dados salvos no navegador!';
  setTimeout(() => (mensagemEl.textContent = ''), 2200);
}

function carregarDados() {
  const dados = localStorage.getItem(STORAGE_KEY);
  if (!dados) return;
  try {
    movimentacoes = JSON.parse(dados);
  } catch (erro) {
    movimentacoes = [];
  }
}

function calcularSaldo() {
  const receitaTotal = movimentacoes
    .filter(m => m.tipo === 'receita')
    .reduce((acc, m) => acc + m.valor, 0);
  const despesaTotal = movimentacoes
    .filter(m => m.tipo === 'despesa')
    .reduce((acc, m) => acc + m.valor, 0);
  const saldo = receitaTotal - despesaTotal;

  saldoEl.textContent = saldo.toFixed(2);
  receitaTotalEl.textContent = receitaTotal.toFixed(2);
  despesaTotalEl.textContent = despesaTotal.toFixed(2);
}

function renderizarMovimentacoes() {
  movimentacoesEl.innerHTML = '';
  if (movimentacoes.length === 0) {
    movimentacoesEl.innerHTML = '<li>Nenhuma movimentação registrada.</li>';
    return;
  }

  movimentacoes.forEach(item => {
    const li = document.createElement('li');
    li.className = `item ${item.tipo}`;

    const texto = document.createElement('span');
    texto.textContent = `${item.descricao} - R$ ${item.valor.toFixed(2)} (${item.tipo})`;

    const botoes = document.createElement('div');
    botoes.className = 'botoes';

    const editarBtn = document.createElement('button');
    editarBtn.className = 'editar';
    editarBtn.textContent = 'Editar';
    editarBtn.onclick = () => {
      const novaDescricao = prompt('Nova descrição:', item.descricao);
      if (novaDescricao === null) return;
      const novoValor = parseFloat(prompt('Novo valor:', item.valor.toFixed(2)));
      if (Number.isNaN(novoValor) || novoValor <= 0) {
        alert('Valor inválido.');
        return;
      }
      const novoTipo = prompt('Tipo (receita/despesa):', item.tipo);
      if (novoTipo !== 'receita' && novoTipo !== 'despesa') {
        alert('Tipo inválido.');
        return;
      }
      item.descricao = novaDescricao.trim() || item.descricao;
      item.valor = novoValor;
      item.tipo = novoTipo;
      renderizarMovimentacoes();
      calcularSaldo();
      salvarDados();
      mensagemEl.textContent = 'Movimentação editada com sucesso.';
      setTimeout(() => (mensagemEl.textContent = ''), 2200);
    };

    const excluirBtn = document.createElement('button');
    excluirBtn.className = 'excluir';
    excluirBtn.textContent = 'Excluir';
    excluirBtn.onclick = () => {
      movimentacoes = movimentacoes.filter(m => m.id !== item.id);
      renderizarMovimentacoes();
      calcularSaldo();
      salvarDados();
    };

    botoes.appendChild(editarBtn);
    botoes.appendChild(excluirBtn);
    li.appendChild(texto);
    li.appendChild(botoes);

    movimentacoesEl.appendChild(li);
  });
}

function adicionarMovimentacao() {
  const descricao = descricaoEl.value.trim();
  const valor = parseFloat(valorEl.value);
  const tipo = tipoEl.value;

  if (!descricao || Number.isNaN(valor) || valor <= 0) {
    mensagemEl.textContent = 'Preencha descrição e valor válido (> 0).';
    setTimeout(() => (mensagemEl.textContent = ''), 2000);
    return;
  }

  const nova = {
    id: Date.now(),
    descricao,
    valor,
    tipo,
  };

  movimentacoes.unshift(nova);
  descricaoEl.value = '';
  valorEl.value = '';
  tipoEl.value = 'receita';

  renderizarMovimentacoes();
  calcularSaldo();
  salvarDados();
}

adicionarBtn.addEventListener('click', adicionarMovimentacao);
const salvarBtn = document.getElementById('salvar');
const verDadosBtn = document.getElementById('verDados');

salvarBtn.addEventListener('click', () => {
  salvarDados();
  mensagemEl.textContent = 'Salvar manual concluído!';
  setTimeout(() => (mensagemEl.textContent = ''), 2200);
});

verDadosBtn.addEventListener('click', () => {
  window.location.href = 'dados.html';
});

limparBtn.addEventListener('click', () => {
  if (!movimentacoes.length) return;
  const confirmado = confirm('Limpar todas as movimentações?');
  if (confirmado) {
    movimentacoes = [];
    localStorage.removeItem(STORAGE_KEY);
    renderizarMovimentacoes();
    calcularSaldo();
    mensagemEl.textContent = 'Todos os dados foram removidos.';
    setTimeout(() => (mensagemEl.textContent = ''), 2200);
  }
});

window.addEventListener('load', () => {
  carregarDados();
  renderizarMovimentacoes();
  calcularSaldo();
});