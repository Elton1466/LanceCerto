// Base URL dinâmica: se em dev usa localhost:8000/api, se em prod no Vercel usa caminho relativo /api
const API_BASE_URL = import.meta.env.VITE_API_URL 
  || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api');

/**
 * Analisa a URL de um lote do Freitas Leiloeiro.
 * Retorna dados do veículo + FIPE selecionada + sugestões FIPE.
 */
export async function analyzeLotUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) {
    throw new Error('Por favor, informe a URL do lote do Freitas Leiloeiro.');
  }

  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url: trimmed }),
  });

  if (!response.ok) {
    let errorDetail = 'Erro ao processar lote no leiloeiro.';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errorDetail;
    } catch {
      // ignore
    }
    throw new Error(errorDetail);
  }

  return await response.json();
}

/**
 * Realiza verificação de status com o backend.
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Busca modelos e avaliações manuais na FIPE.
 */
export async function searchFipeManual(marca, modelo, ano) {
  const params = new URLSearchParams({ marca, modelo });
  if (ano) params.append('ano', ano);

  const res = await fetch(`${API_BASE_URL}/fipe/search?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Falha ao buscar modelos na FIPE');
  }
  return await res.json();
}
