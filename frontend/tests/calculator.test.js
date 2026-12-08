import test from 'node:test';
import assert from 'node:assert/strict';

import { formatBRL, formatFipeYear } from '../src/utils/formatters.js';
import {
  DEFAULT_TACTICAL_PARAMS,
  calculateTacticalMetrics,
  evaluateBidViability,
} from '../src/utils/calculator.js';

test('formatFipeYear converts 32000 to Zero KM and keeps standard years', () => {
  assert.equal(formatFipeYear(32000), 'Zero KM');
  assert.equal(formatFipeYear('32000'), 'Zero KM');
  assert.equal(formatFipeYear(2025), '2025');
  assert.equal(formatFipeYear(null), '');
  assert.equal(formatFipeYear(undefined), '');
});

test('formatBRL formats numeric values in Brazilian currency', () => {
  const formatted = formatBRL(51000);
  assert.match(formatted, /R\$\s*51\.000,00/);
  assert.match(formatBRL(0), /R\$\s*0,00/);
});

test('calculateTacticalMetrics computes exact max bid with 5% commission and fixed profit', () => {
  const result = calculateTacticalMetrics(100000, {
    ...DEFAULT_TACTICAL_PARAMS,
    vendaProjetadaPerc: 85,
    taxaAdministrativa: 1800,
    guincho: 500,
    mecanica: 3000,
    documentacao: 1200,
    lucroTipo: 'absoluto',
    lucroDesejado: 8000,
  });

  // Expected sale: 85,000 | Fixed costs: 6,500 | Desired profit: 8,000
  // Max bid = (85000 - 6500 - 8000) / 1.05 = 70500 / 1.05 = 67142.85714285714
  assert.equal(result.precoVendaEsperado, 85000);
  assert.equal(result.custosFixosTotais, 6500);
  assert.equal(result.lucroAbsoluto, 8000);
  assert.equal(result.isViable, true);
  assert.ok(Math.abs(result.lanceMaximo - 70500 / 1.05) < 1e-6);
  assert.ok(Math.abs(result.comissaoLeiloeiro - result.lanceMaximo * 0.05) < 1e-6);
  assert.ok(Math.abs(result.lucroReal - 8000) < 1e-6);
});

test('calculateTacticalMetrics supports percentage of FIPE profit mode', () => {
  const result = calculateTacticalMetrics(100000, {
    ...DEFAULT_TACTICAL_PARAMS,
    vendaProjetadaPerc: 90,
    taxaAdministrativa: 1000,
    guincho: 0,
    mecanica: 2000,
    documentacao: 1000,
    lucroTipo: 'percentual',
    lucroPercFipe: 15,
  });

  assert.equal(result.lucroAbsoluto, 15000);
  assert.equal(result.custosFixosTotais, 4000);
  assert.ok(Math.abs(result.lanceMaximo - (90000 - 4000 - 15000) / 1.05) < 1e-6);
});

test('calculateTacticalMetrics marks non-viable scenarios when costs exceed expected sale', () => {
  const result = calculateTacticalMetrics(10000, {
    ...DEFAULT_TACTICAL_PARAMS,
    vendaProjetadaPerc: 80,
    taxaAdministrativa: 5000,
    mecanica: 5000,
    lucroDesejado: 3000,
  });

  assert.equal(result.isViable, false);
  assert.equal(result.lanceMaximo, 0);
});

test('evaluateBidViability classifies safe, warning, and danger thresholds accurately', () => {
  const safe = evaluateBidViability(40000, 60000);
  assert.equal(safe.isDefinido, true);
  assert.equal(safe.status, 'safe');
  assert.equal(safe.statusText, 'MARGEM SEGURA');

  const warning = evaluateBidViability(54000, 60000);
  assert.equal(warning.status, 'warning');
  assert.equal(warning.statusText, 'ATENÇÃO (MARGEM CURTA)');

  const danger = evaluateBidViability(65000, 60000);
  assert.equal(danger.status, 'danger');
  assert.equal(danger.riskPercentage, 100);
  assert.equal(danger.statusText, 'INVIÁVEL (TETO ATINGIDO)');

  const undefinedBid = evaluateBidViability(null, 60000);
  assert.equal(undefinedBid.isDefinido, false);
});
