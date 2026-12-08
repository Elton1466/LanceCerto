export const AUCTIONEER_COMMISSION_PERC = 5;

export const DEFAULT_TACTICAL_PARAMS = {
  vendaProjetadaPerc: 85,
  taxaAdministrativa: 1800,
  guincho: 500,
  mecanica: 3000,
  documentacao: 1200,
  lucroTipo: 'absoluto', // 'absoluto' (R$ Fixo) ou 'percentual' (% FIPE)
  lucroDesejado: 8000,
  lucroPercFipe: 10,
};

/**
 * Calcula o Lance Máximo (teto seguro), custos totais, comissão fixa de 5% e retorno esperado.
 *
 * @param {number} fipeValue - Valor 100% da Tabela FIPE
 * @param {typeof DEFAULT_TACTICAL_PARAMS} tacticalParams - Premissas operacionais e de margem
 */
export function calculateTacticalMetrics(fipeValue, tacticalParams = DEFAULT_TACTICAL_PARAMS) {
  const safeFipe = Number(fipeValue) || 0;
  const {
    vendaProjetadaPerc = 85,
    taxaAdministrativa = 0,
    guincho = 0,
    mecanica = 0,
    documentacao = 0,
    lucroTipo = 'absoluto',
    lucroDesejado = 0,
    lucroPercFipe = 0,
  } = tacticalParams;

  const precoVendaEsperado = safeFipe * ((Number(vendaProjetadaPerc) || 0) / 100);

  const custosFixosTotais =
    (Number(taxaAdministrativa) || 0) +
    (Number(guincho) || 0) +
    (Number(mecanica) || 0) +
    (Number(documentacao) || 0);

  const lucroAbsoluto =
    lucroTipo === 'percentual'
      ? safeFipe * ((Number(lucroPercFipe) || 0) / 100)
      : Number(lucroDesejado) || 0;

  const commissionFactor = 1 + AUCTIONEER_COMMISSION_PERC / 100;
  const lanceMaximoCalc = (precoVendaEsperado - custosFixosTotais - lucroAbsoluto) / commissionFactor;
  const lanceMaximo = lanceMaximoCalc > 0 ? lanceMaximoCalc : 0;

  const comissaoLeiloeiro = lanceMaximo * (AUCTIONEER_COMMISSION_PERC / 100);
  const custoTotalAquisicao = lanceMaximo + comissaoLeiloeiro + custosFixosTotais;
  const lucroReal = precoVendaEsperado - custoTotalAquisicao;
  const retornoPercentual = custoTotalAquisicao > 0 ? (lucroReal / custoTotalAquisicao) * 100 : 0;
  const isViable = lanceMaximoCalc > 0;

  return {
    fipeValue: safeFipe,
    vendaProjetadaPerc,
    taxaLeiloeiroPerc: AUCTIONEER_COMMISSION_PERC,
    precoVendaEsperado,
    custosFixosTotais,
    lanceMaximo,
    comissaoLeiloeiro,
    custoTotalAquisicao,
    lucroAbsoluto,
    lucroReal,
    retornoPercentual,
    isViable,
  };
}

/**
 * Avalia o termômetro de viabilidade comparando o lance atual no leiloeiro com o teto tático.
 *
 * @param {number|string|null|undefined} lanceAtual
 * @param {number|string|null|undefined} lanceMaximo
 */
export function evaluateBidViability(lanceAtual, lanceMaximo) {
  const parseNum = (raw) =>
    typeof raw === 'number'
      ? raw
      : parseFloat(String(raw || '').replace(/\./g, '').replace(',', '.'));

  const parsedAtual = parseNum(lanceAtual);
  const parsedMaximo = parseNum(lanceMaximo);

  const validLanceAtual = !isNaN(parsedAtual) && isFinite(parsedAtual) && parsedAtual > 0 ? parsedAtual : 0;
  const validLanceMaximo = !isNaN(parsedMaximo) && isFinite(parsedMaximo) && parsedMaximo > 0 ? parsedMaximo : 0;

  const isDefinido = validLanceAtual > 0 && validLanceMaximo > 0;
  const riskPercentage = isDefinido ? Math.min((validLanceAtual / validLanceMaximo) * 100, 100) : 0;

  let status = 'safe';
  let statusText = 'MARGEM SEGURA';
  if (riskPercentage >= 100) {
    status = 'danger';
    statusText = 'INVIÁVEL (TETO ATINGIDO)';
  } else if (riskPercentage >= 85) {
    status = 'warning';
    statusText = 'ATENÇÃO (MARGEM CURTA)';
  }

  return {
    validLanceAtual,
    validLanceMaximo,
    isDefinido,
    riskPercentage,
    status,
    statusText,
  };
}
