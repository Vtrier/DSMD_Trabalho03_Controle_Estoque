const BASE_URL = 'http://localhost:3001';

let _token = null;

export const tokenStorage = {
  set: (t) => { _token = t; },
  get: () => _token,
  clear: () => { _token = null; },
};

async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (_token) headers['Authorization'] = `Bearer ${_token}`;

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const response = await fetch(`${BASE_URL}${path}`, config);

  if (response.status === 204) return null; // DELETE sem conteúdo

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.erro || 'Erro desconhecido na requisição.');
  }

  return data;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authAPI = {
  login: (email, senha) => request('POST', '/auth/login', { email, senha }),
};

// ─── Produtos ────────────────────────────────────────────────────────────────

export const produtosAPI = {
  listar:           ()               => request('GET',    '/produtos'),
  buscarPorId:      (id)             => request('GET',    `/produtos/${id}`),
  criar:            (dados)          => request('POST',   '/produtos', dados),
  atualizar:        (id, dados)      => request('PUT',    `/produtos/${id}`, dados),
  alterarQuantidade:(id, op, valor)  => request('PATCH',  `/produtos/${id}/quantidade`, { operacao: op, valor }),
  deletar:          (id)             => request('DELETE', `/produtos/${id}`),
};
