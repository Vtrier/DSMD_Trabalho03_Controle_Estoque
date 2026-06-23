import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Modal, ActivityIndicator, ScrollView, Platform,
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { produtosAPI } from '../services/api';

export default function ModalProduto({ produto, onFechar, onSalvo }) {
  const editando = produto !== null;

  const [codigo, setCodigo]       = useState(produto?.codigo     ?? '');
  const [nome, setNome]           = useState(produto?.nome       ?? '');
  const [quantidade, setQtd]      = useState(produto?.quantidade?.toString() ?? '0');
  const [preco, setPreco]         = useState(produto?.preco?.toFixed(2)      ?? '');
  const [erro, setErro]           = useState('');

  const mutation = useMutation({
    mutationFn: (dados) =>
      editando
        ? produtosAPI.atualizar(produto.id, dados)
        : produtosAPI.criar(dados),
    onSuccess: onSalvo,
    onError: (e) => setErro(e.message),
  });

  function handleSalvar() {
    setErro('');
    if (!codigo.trim() || !nome.trim() || !preco) {
      setErro('Código, nome e preço são obrigatórios.');
      return;
    }
    const qtdInt = parseInt(quantidade, 10);
    const precoFloat = parseFloat(preco.replace(',', '.'));
    if (isNaN(qtdInt) || qtdInt < 0) {
      setErro('Quantidade inválida.');
      return;
    }
    if (isNaN(precoFloat) || precoFloat < 0) {
      setErro('Preço inválido.');
      return;
    }
    mutation.mutate({ codigo: codigo.trim(), nome: nome.trim(), quantidade: qtdInt, preco: precoFloat });
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={onFechar}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.titulo}>{editando ? 'Editar Produto' : '➕ Novo Produto'}</Text>

          {erro ? <Text style={styles.erroText}>{erro}</Text> : null}

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Código *</Text>
            <TextInput
              style={styles.input}
              value={codigo}
              onChangeText={setCodigo}
              placeholder="Ex: PRD-001"
              placeholderTextColor="#64748b"
              autoCapitalize="characters"
            />

            <Text style={styles.label}>Nome *</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Nome do produto"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Quantidade</Text>
            <TextInput
              style={styles.input}
              value={quantidade}
              onChangeText={setQtd}
              placeholder="0"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />

            <Text style={styles.label}>Preço (R$) *</Text>
            <TextInput
              style={styles.input}
              value={preco}
              onChangeText={setPreco}
              placeholder="0,00"
              placeholderTextColor="#64748b"
              keyboardType="decimal-pad"
            />
          </ScrollView>

          <View style={styles.botoes}>
            <TouchableOpacity style={styles.btnCancelar} onPress={onFechar}>
              <Text style={styles.btnCancelarText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnSalvar, mutation.isPending && styles.btnDesabilitado]}
              onPress={handleSalvar}
              disabled={mutation.isPending}
            >
              {mutation.isPending
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.btnSalvarText}>{editando ? 'Salvar' : 'Criar'}</Text>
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
    padding: 24, width: '100%', maxWidth: 440,
    borderWidth: 1, borderColor: '#334155',
    maxHeight: '85%',
  },
  titulo: { color: '#f1f5f9', fontSize: 18, fontWeight: '700', marginBottom: 16 },
  erroText: {
    backgroundColor: '#450a0a', color: '#fca5a5',
    padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13,
  },
  label: { color: '#94a3b8', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155',
    borderRadius: 10, padding: 13, color: '#f1f5f9', fontSize: 15, marginBottom: 16,
  },
  botoes: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btnCancelar: {
    flex: 1, backgroundColor: '#334155', borderRadius: 10,
    padding: 14, alignItems: 'center',
  },
  btnCancelarText: { color: '#94a3b8', fontWeight: '600' },
  btnSalvar: {
    flex: 1, backgroundColor: '#3b82f6', borderRadius: 10,
    padding: 14, alignItems: 'center',
  },
  btnDesabilitado: { opacity: 0.6 },
  btnSalvarText: { color: '#fff', fontWeight: '700' },
});
