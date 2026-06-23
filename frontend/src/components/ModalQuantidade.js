import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Modal, ActivityIndicator,
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { produtosAPI } from '../services/api';

export default function ModalQuantidade({ produto, onFechar, onSalvo }) {
  const [operacao, setOperacao] = useState('incrementar');
  const [valor, setValor]       = useState('1');
  const [erro, setErro]         = useState('');

  const mutation = useMutation({
    mutationFn: () => produtosAPI.alterarQuantidade(produto.id, operacao, parseInt(valor, 10)),
    onSuccess: onSalvo,
    onError: (e) => setErro(e.message),
  });

  function handleConfirmar() {
    setErro('');
    const v = parseInt(valor, 10);
    if (isNaN(v) || v <= 0) {
      setErro('Informe um valor inteiro maior que zero.');
      return;
    }
    mutation.mutate();
  }

  const novaQtd = operacao === 'incrementar'
    ? produto.quantidade + (parseInt(valor, 10) || 0)
    : produto.quantidade - (parseInt(valor, 10) || 0);

  return (
    <Modal transparent animationType="fade" onRequestClose={onFechar}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.titulo}>Ajustar Estoque</Text>
          <Text style={styles.nomeProduto}>{produto.nome}</Text>
          <Text style={styles.estoqueAtual}>
            Estoque atual: <Text style={styles.qtdDestaque}>{produto.quantidade} un.</Text>
          </Text>

          {erro ? <Text style={styles.erroText}>{erro}</Text> : null}

          {/* Seletor de operação */}
          <View style={styles.seletor}>
            <TouchableOpacity
              style={[styles.opcao, operacao === 'incrementar' && styles.opcaoAtiva]}
              onPress={() => setOperacao('incrementar')}
            >
              <Text style={[styles.opcaoText, operacao === 'incrementar' && styles.opcaoAtivaText]}>
                ➕ Entrada
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.opcao, operacao === 'decrementar' && styles.opcaoAtivaDec]}
              onPress={() => setOperacao('decrementar')}
            >
              <Text style={[styles.opcaoText, operacao === 'decrementar' && styles.opcaoAtivaText]}>
                ➖ Saída
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Quantidade</Text>
          <TextInput
            style={styles.input}
            value={valor}
            onChangeText={setValor}
            keyboardType="numeric"
            placeholder="1"
            placeholderTextColor="#64748b"
          />

          {/* Preview do resultado */}
          <View style={styles.previewBox}>
            <Text style={styles.previewLabel}>Resultado:</Text>
            <Text style={[styles.previewQtd, novaQtd < 0 && { color: '#ef4444' }]}>
              {novaQtd < 0 ? 'Estoque insuficiente' : `${novaQtd} un.`}
            </Text>
          </View>

          <View style={styles.botoes}>
            <TouchableOpacity style={styles.btnCancelar} onPress={onFechar}>
              <Text style={styles.btnCancelarText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.btnConfirmar,
                operacao === 'decrementar' && styles.btnConfirmarDec,
                (mutation.isPending || novaQtd < 0) && styles.btnDesabilitado,
              ]}
              onPress={handleConfirmar}
              disabled={mutation.isPending || novaQtd < 0}
            >
              {mutation.isPending
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.btnConfirmarText}>Confirmar</Text>
              }
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  modal: {
    backgroundColor: '#1e293b', borderRadius: 16,
    padding: 24, width: '100%', maxWidth: 400,
    borderWidth: 1, borderColor: '#334155',
  },
  titulo: { color: '#f1f5f9', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  nomeProduto: { color: '#60a5fa', fontSize: 15, fontWeight: '600', marginBottom: 4 },
  estoqueAtual: { color: '#94a3b8', fontSize: 13, marginBottom: 16 },
  qtdDestaque: { color: '#f1f5f9', fontWeight: '700' },
  erroText: {
    backgroundColor: '#450a0a', color: '#fca5a5',
    padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13,
  },
  seletor: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  opcao: {
    flex: 1, padding: 12, borderRadius: 10, alignItems: 'center',
    backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155',
  },
  opcaoAtiva:    { backgroundColor: '#1d4ed822', borderColor: '#3b82f6' },
  opcaoAtivaDec: { backgroundColor: '#7f1d1d22', borderColor: '#ef4444' },
  opcaoText:     { color: '#64748b', fontWeight: '600', fontSize: 14 },
  opcaoAtivaText: { color: '#f1f5f9' },

  label: { color: '#94a3b8', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  input: {
    backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155',
    borderRadius: 10, padding: 13, color: '#f1f5f9', fontSize: 18,
    fontWeight: '700', textAlign: 'center', marginBottom: 16,
  },
  previewBox: {
    backgroundColor: '#0f172a', borderRadius: 10, padding: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 20, borderWidth: 1, borderColor: '#334155',
  },
  previewLabel: { color: '#64748b', fontSize: 13 },
  previewQtd:   { color: '#22c55e', fontSize: 18, fontWeight: '700' },

  botoes: { flexDirection: 'row', gap: 12 },
  btnCancelar: {
    flex: 1, backgroundColor: '#334155', borderRadius: 10,
    padding: 14, alignItems: 'center',
  },
  btnCancelarText: { color: '#94a3b8', fontWeight: '600' },
  btnConfirmar:    { flex: 1, backgroundColor: '#3b82f6', borderRadius: 10, padding: 14, alignItems: 'center' },
  btnConfirmarDec: { backgroundColor: '#dc2626' },
  btnDesabilitado: { opacity: 0.4 },
  btnConfirmarText: { color: '#fff', fontWeight: '700' },
});
