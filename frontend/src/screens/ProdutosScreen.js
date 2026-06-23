import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Alert, Platform,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { produtosAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import ModalProduto from '../components/ModalProduto';
import ModalQuantidade from '../components/ModalQuantidade';

export default function ProdutosScreen() {
  const { usuario, isAdmin, logout } = useAuth();
  const queryClient = useQueryClient();
  const [modalProduto, setModalProduto] = useState(null);
  const [modalQtd, setModalQtd] = useState(null);

  const { data: produtos, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['produtos'],
    queryFn: produtosAPI.listar,
    staleTime: 30_000,
  });

  // ── Mutations ─────────────────────────────────────────────────────────────
  const deletarMutation = useMutation({
    mutationFn: produtosAPI.deletar,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['produtos'] }),
    onError: (e) => alertar('Erro ao deletar', e.message),
  });

  function alertar(titulo, msg) {
    if (Platform.OS === 'web') {
      alert(`${titulo}: ${msg}`);
    } else {
      Alert.alert(titulo, msg);
    }
  }

  function confirmarDelete(produto) {
    if (Platform.OS === 'web') {
      if (window.confirm(`Deletar "${produto.nome}"?`)) {
        deletarMutation.mutate(produto.id);
      }
    } else {
      Alert.alert(
        'Confirmar exclusão',
        `Deseja deletar "${produto.nome}"?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Deletar', style: 'destructive', onPress: () => deletarMutation.mutate(produto.id) },
        ]
      );
    }
  }

  function getEstoqueColor(qtd) {
    if (qtd === 0) return '#ef4444';
    if (qtd <= 10) return '#f59e0b';
    return '#22c55e';
  }

  function renderProduto({ item }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.codigo}>{item.codigo}</Text>
            <Text style={styles.nomeProduto}>{item.nome}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getEstoqueColor(item.quantidade) + '22' }]}>
            <Text style={[styles.badgeText, { color: getEstoqueColor(item.quantidade) }]}>
              {item.quantidade} un.
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.preco}>R$ {item.preco.toFixed(2).replace('.', ',')}</Text>

          <View style={styles.acoes}>
            {/* Alterar quantidade: ADMIN e FUNCIONARIO */}
            <TouchableOpacity
              style={[styles.btnAcao, styles.btnQtd]}
              onPress={() => setModalQtd(item)}
            >
              <Text style={styles.btnAcaoText}>±Qtd</Text>
            </TouchableOpacity>

            {/* Editar e Deletar: apenas ADMIN */}
            {isAdmin && (
              <>
                <TouchableOpacity
                  style={[styles.btnAcao, styles.btnEditar]}
                  onPress={() => setModalProduto(item)}
                >
                  <Text style={styles.btnAcaoText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnAcao, styles.btnDeletar]}
                  onPress={() => confirmarDelete(item)}
                >
                  <Text style={styles.btnAcaoText}>Excluir</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitulo}>Estoque SENAI</Text>
          <View style={styles.perfilBadge}>
            <Text style={styles.perfilText}>
              {isAdmin ? 'ADMIN' : 'FUNCIONÁRIO'} · {usuario?.nome}
            </Text>
          </View>
        </View>
        <View style={styles.headerAcoes}>
          {isAdmin && (
            <TouchableOpacity
              style={styles.btnNovo}
              onPress={() => setModalProduto('novo')}
            >
              <Text style={styles.btnNovoText}>+ Novo</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.btnLogout} onPress={logout}>
            <Text style={styles.btnLogoutText}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Estatísticas rápidas */}
      {produtos && (
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{produtos.length}</Text>
            <Text style={styles.statLabel}>Produtos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{produtos.reduce((a, p) => a + p.quantidade, 0)}</Text>
            <Text style={styles.statLabel}>Total Itens</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#ef4444' }]}>
              {produtos.filter(p => p.quantidade === 0).length}
            </Text>
            <Text style={styles.statLabel}>Sem Estoque</Text>
          </View>
        </View>
      )}

      {/* Lista */}
      {isLoading ? (
        <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} />
      ) : isError ? (
        <View style={styles.erroContainer}>
          <Text style={styles.erroText}>❌ Erro ao carregar produtos.</Text>
          <Text style={styles.erroSub}>Verifique se o servidor está rodando na porta 3001.</Text>
          <TouchableOpacity style={styles.btnRetry} onPress={refetch}>
            <Text style={styles.btnRetryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={produtos}
          keyExtractor={(item) => item.id}
          renderItem={renderProduto}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor="#3b82f6"
            />
          }
          ListEmptyComponent={
            <Text style={styles.vazio}>Nenhum produto cadastrado.</Text>
          }
        />
      )}

      {/* Modais */}
      {modalProduto !== null && (
        <ModalProduto
          produto={modalProduto === 'novo' ? null : modalProduto}
          onFechar={() => setModalProduto(null)}
          onSalvo={() => {
            setModalProduto(null);
            queryClient.invalidateQueries({ queryKey: ['produtos'] });
          }}
        />
      )}

      {modalQtd !== null && (
        <ModalQuantidade
          produto={modalQtd}
          onFechar={() => setModalQtd(null)}
          onSalvo={() => {
            setModalQtd(null);
            queryClient.invalidateQueries({ queryKey: ['produtos'] });
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#1e293b', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: '#334155',
  },
  headerTitulo: { color: '#f1f5f9', fontSize: 20, fontWeight: '700' },
  perfilBadge: {
    backgroundColor: '#1d4ed8', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, marginTop: 4,
    alignSelf: 'flex-start',
  },
  perfilText: { color: '#bfdbfe', fontSize: 12, fontWeight: '600' },
  headerAcoes: { flexDirection: 'row', gap: 8 },
  btnNovo: {
    backgroundColor: '#3b82f6', borderRadius: 8,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  btnNovoText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  btnLogout: {
    backgroundColor: '#334155', borderRadius: 8,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  btnLogoutText: { color: '#94a3b8', fontSize: 14 },

  statsRow: {
    flexDirection: 'row', gap: 12, padding: 16,
  },
  statCard: {
    flex: 1, backgroundColor: '#1e293b', borderRadius: 12,
    padding: 14, alignItems: 'center',
    borderWidth: 1, borderColor: '#334155',
  },
  statNum: { color: '#f1f5f9', fontSize: 22, fontWeight: '700' },
  statLabel: { color: '#64748b', fontSize: 11, marginTop: 2 },

  lista: { padding: 16, paddingTop: 4, gap: 12 },

  card: {
    backgroundColor: '#1e293b', borderRadius: 14,
    padding: 16, borderWidth: 1, borderColor: '#334155',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  codigo: { color: '#64748b', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  nomeProduto: { color: '#f1f5f9', fontSize: 16, fontWeight: '600', marginTop: 2 },
  badge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  badgeText: { fontSize: 13, fontWeight: '700' },

  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preco: { color: '#22c55e', fontSize: 16, fontWeight: '700' },

  acoes: { flexDirection: 'row', gap: 8 },
  btnAcao: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 },
  btnAcaoText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  btnQtd:    { backgroundColor: '#1d4ed8' },
  btnEditar: { backgroundColor: '#d97706' },
  btnDeletar: { backgroundColor: '#dc2626' },

  erroContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  erroText: { color: '#ef4444', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  erroSub: { color: '#64748b', fontSize: 13, textAlign: 'center', marginBottom: 20 },
  btnRetry: { backgroundColor: '#3b82f6', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  btnRetryText: { color: '#fff', fontWeight: '600' },

  vazio: { color: '#64748b', textAlign: 'center', marginTop: 40, fontSize: 15 },
});
