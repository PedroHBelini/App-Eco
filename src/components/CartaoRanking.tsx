import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { ParticipanteRanking } from '../services/ranking';
import { Cores } from '../theme/cores';
import { useEstilos, useTema } from '../theme/TemaContext';
import { useModuloStyles } from './ModuloLayout';

// Lista do ranking da semana: posição, apelido e pontos. A linha do usuário fica destacada.
export default function CartaoRanking({ ranking }: { ranking: ParticipanteRanking[] | null }) {
  const moduloStyles = useModuloStyles();
  const estilos = useEstilos(criarEstilos);
  const { cores } = useTema();
  // Cores do pódio: ouro, prata e bronze.
  const corDoPodio = [cores.ouro, cores.prata, cores.bronze];

  return (
    <View>
      <View style={estilos.cabecalho}>
        <Text style={[moduloStyles.secaoTitulo, estilos.semMargem]}>Ranking da semana</Text>
        <Ionicons name="podium-outline" size={18} color={cores.primaria} />
      </View>
      {ranking === null ? (
        <ActivityIndicator color={cores.primaria} style={estilos.carregando} />
      ) : ranking.length === 0 ? (
        <Text style={moduloStyles.texto}>Não foi possível carregar o ranking agora.</Text>
      ) : (
        ranking.map((p) => {
          const podio = p.posicao <= 3;
          return (
            <View
              key={p.nickname}
              style={[estilos.linha, p.ehVoce && estilos.linhaVoce]}
              accessible
              accessibilityLabel={`${p.posicao}º lugar: ${p.ehVoce ? 'você' : p.nickname}, ${p.pontuacao} pontos.`}
            >
              <View style={[estilos.posicao, podio && { backgroundColor: corDoPodio[p.posicao - 1] }]}>
                <Text style={[estilos.posicaoTexto, podio && estilos.posicaoPodio]}>{p.posicao}</Text>
              </View>
              <View style={estilos.avatar}>
                <Text style={estilos.avatarTexto}>{p.nickname.charAt(0).toUpperCase()}</Text>
              </View>
              <Text style={[estilos.nome, p.ehVoce && estilos.nomeVoce]} numberOfLines={1}>
                @{p.nickname}
                {p.ehVoce ? <Text style={moduloStyles.estado}>  você</Text> : null}
              </Text>
              <Text style={estilos.pontos}>{p.pontuacao} pts</Text>
            </View>
          );
        })
      )}
    </View>
  );
}

function criarEstilos(c: Cores) {
  return StyleSheet.create({
    cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    semMargem: { marginBottom: 0 },
    carregando: { paddingVertical: 16 },
    linha: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 8, borderRadius: 10 },
    linhaVoce: { backgroundColor: c.primariaSuave },
    posicao: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    posicaoTexto: { color: c.textoSecundario, fontSize: 13, fontWeight: '700' },
    posicaoPodio: { color: c.ouroTexto },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: c.superficieSuave,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarTexto: { color: c.texto, fontSize: 14, fontWeight: '700' },
    nome: { flex: 1, color: c.texto, fontSize: 15, fontWeight: '500' },
    nomeVoce: { fontWeight: '700' },
    pontos: { color: c.texto, fontSize: 15, fontWeight: '700' },
  });
}
