// Ranking semanal (RF-06). As telas pedem o ranking a uma "fonte"; hoje a fonte é simulada, com amigos
// fictícios, e no futuro pode ser trocada por um servidor (ex.: Supabase) sem mudar as telas.
// Só o apelido e os pontos do desafio aparecem: nenhum dado de saúde sai do perfil (RNF-03).
import { AvaliacaoDesafio } from '../data/repository';
import { Usuario } from '../models/types';
import { diasEntre, hojeISO } from '../utils/datas';
import { BONUS_CONCLUSAO, PONTOS_POR_DIA } from '../data/catalogoDesafios';

export interface ParticipanteRanking {
  posicao: number; // empates dividem a posição (1, 2, 2, 4...)
  nickname: string;
  pontuacao: number;
  ehVoce: boolean;
}

// O que uma fonte de ranking precisa oferecer. Assíncrono porque uma fonte real busca na rede.
export interface FonteRanking {
  rankingDaSemana(usuario: Usuario, avaliacao: AvaliacaoDesafio): Promise<ParticipanteRanking[]>;
}

// ---- Fonte simulada ----

// Amigos fictícios. `constancia` = quão dedicado o amigo costuma ser (de 0 a 1): os mais dedicados
// tendem a ficar em cima, mas a ordem muda de semana para semana.
const AMIGOS: { nickname: string; constancia: number }[] = [
  { nickname: 'ana.verde', constancia: 0.9 },
  { nickname: 'lucas_run', constancia: 0.75 },
  { nickname: 'bia.eco', constancia: 0.6 },
  { nickname: 'joao.h2o', constancia: 0.5 },
  { nickname: 'mari_zen', constancia: 0.4 },
  { nickname: 'theo.bike', constancia: 0.3 },
];

// Número entre 0 e 1 sempre igual para o mesmo texto: mantém o ranking estável ao reabrir a tela,
// mas diferente a cada semana e para cada amigo.
function sorteioFixo(texto: string): number {
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  // Embaralha os bits no fim (finalizador do MurmurHash3): sem isso, textos que só mudam no último
  // caractere ("...|0", "...|1") dariam números parecidos e os dias de um amigo sairiam todos iguais.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

// Ritmo de cada amigo na semana: a chance de cumprir o desafio em cada dia.
// A cada semana os amigos são reordenados (misturando sorte e constância) e recebem ritmos bem
// espaçados entre si, de 85% a 15%: assim os placares ficam variados e quem lidera muda.
function ritmosDaSemana(idDesafio: string, amigos: typeof AMIGOS): Map<string, number> {
  const peso = (a: (typeof AMIGOS)[number]) => 0.6 * sorteioFixo(`${a.nickname}|${idDesafio}|ordem`) + 0.4 * a.constancia;
  const ordem = [...amigos].sort((a, b) => peso(b) - peso(a));
  const passo = ordem.length > 1 ? 0.7 / (ordem.length - 1) : 0;
  return new Map(ordem.map((a, i) => [a.nickname, 0.85 - i * passo]));
}

// Mesma regra do desafio real: 10 pontos por dia cumprido e bônus ao concluir.
// Cada dia já passado é sorteado uma vez (e sempre dá o mesmo resultado), então os pontos só sobem.
function pontosSimulados(nickname: string, ritmo: number, avaliacao: AvaliacaoDesafio): number {
  const { desafio } = avaliacao;
  const diasPassados = Math.min(Math.max(diasEntre(desafio.dataInicio, hojeISO()) + 1, 0), 7);
  let dias = 0;
  for (let d = 0; d < diasPassados; d++) {
    if (sorteioFixo(`${nickname}|${desafio.idDesafio}|${d}`) < ritmo) dias++;
  }
  return dias * PONTOS_POR_DIA + (dias >= desafio.alvo ? BONUS_CONCLUSAO : 0);
}

function ordenar(lista: Omit<ParticipanteRanking, 'posicao'>[]): ParticipanteRanking[] {
  const ordenada = [...lista].sort(
    (a, b) => b.pontuacao - a.pontuacao || Number(b.ehVoce) - Number(a.ehVoce) || a.nickname.localeCompare(b.nickname),
  );
  let posicao = 0;
  return ordenada.map((p, i) => {
    // Mesma pontuação do anterior = mesma posição.
    if (i === 0 || p.pontuacao !== ordenada[i - 1].pontuacao) posicao = i + 1;
    return { ...p, posicao };
  });
}

export const fonteSimulada: FonteRanking = {
  async rankingDaSemana(usuario, avaliacao) {
    const participantes = AMIGOS.filter((a) => a.nickname.toLowerCase() !== usuario.nickname.toLowerCase());
    const ritmos = ritmosDaSemana(avaliacao.desafio.idDesafio, participantes);
    const amigos = participantes.map((a) => ({
      nickname: a.nickname,
      pontuacao: pontosSimulados(a.nickname, ritmos.get(a.nickname)!, avaliacao),
      ehVoce: false,
    }));
    return ordenar([...amigos, { nickname: usuario.nickname, pontuacao: avaliacao.pontuacao, ehVoce: true }]);
  },
};

// Fonte usada pelo app. Para ligar um servidor, basta criar outra FonteRanking e trocar aqui.
export const fonteRanking: FonteRanking = fonteSimulada;
