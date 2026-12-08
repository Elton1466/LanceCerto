/**
 * Formata o ano do veículo/FIPE.
 * Na Tabela FIPE (Brasil API / Parallelum), o código "32000" representa veículos "Zero KM".
 *
 * @param {string|number|null|undefined} year - Ano retornado pela FIPE ou leiloeiro
 * @returns {string} - String formatada ("Zero KM" ou o ano original)
 */
export const formatFipeYear = (year) => {
  if (!year && year !== 0) return '';
  const yearStr = String(year).trim();
  return yearStr === '32000' ? 'Zero KM' : yearStr;
};

/**
 * Formata um valor numérico para moeda brasileira (BRL).
 *
 * @param {number|null|undefined} value
 * @returns {string}
 */
export const formatBRL = (value) => {
  return (Number(value) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};
