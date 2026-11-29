import { useEffect, useState } from 'react';
import { AvaliacaoDesafio } from '../data/repository';
import { Usuario } from '../models/types';
import { fonteRanking, ParticipanteRanking } from '../services/ranking';

// Busca o ranking da semana e refaz a busca quando a pontuação ou o apelido mudam.
// null = ainda carregando.
export function useRanking(usuario: Usuario, avaliacao: AvaliacaoDesafio): ParticipanteRanking[] | null {
  const [ranking, setRanking] = useState<ParticipanteRanking[] | null>(null);
  const { idDesafio } = avaliacao.desafio;
  const { pontuacao } = avaliacao;

  useEffect(() => {
    let ativo = true;
    fonteRanking
      .rankingDaSemana(usuario, avaliacao)
      .then((lista) => {
        if (ativo) setRanking(lista);
      })
      .catch(() => {
        if (ativo) setRanking([]);
      });
    return () => {
      ativo = false;
    };
    // A avaliação é recriada a cada render; o que importa é a semana e a pontuação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario.nickname, idDesafio, pontuacao]);

  return ranking;
}
