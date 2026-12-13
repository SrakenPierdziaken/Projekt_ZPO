import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {loadAllTracks} from '@/scripts/MemoryManager';
import { Tor,Punkt } from '@/scripts/Classes';


export default function Galeria() {
  const [tory, setTory] = useState<Tor[]>([]);

  // Odświeża listę plików przy każdym wejściu na ekran
  useFocusEffect(
    useCallback(() => {
      let aktywny = true;

      loadAllTracks().then((wczytane) => {
        if (aktywny) setTory(wczytane);
      });

      return () => {
        aktywny = false;
      };
    }, [])
  );

  // Formatowanie domyślnego MAX_SAFE_INTEGER na czytelny tekst
  const formatujCzas = (ms: number): string => {
    if (ms >= Number.MAX_SAFE_INTEGER) return '--:--';
    return `${(ms / 1000).toFixed(2)} s`;
  };

  // Pojedynczy wiersz tabeli
  const renderWiersz = ({ item, index }: { item: Tor; index: number }) => (
    <View style={[styles.wiersz, index % 2 === 1 && styles.wierszParzysty]}>
      <Text style={[styles.komorka, styles.colNazwa]} numberOfLines={1}>
        {item.getNazwa()}
      </Text>
      <Text style={[styles.komorka, styles.colSektory]}>
        {item.getIloscSektorow()}
      </Text>
      <Text style={[styles.komorka, styles.colCzas]}>
        {formatujCzas(item.getBestTime())}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Nagłówek tabeli */}
      <View style={styles.naglowek}>
        <Text style={[styles.naglowekTekst, styles.colNazwa]}>Nazwa toru</Text>
        <Text style={[styles.naglowekTekst, styles.colSektory]}>Sektory</Text>
        <Text style={[styles.naglowekTekst, styles.colCzas]}>Rekord</Text>
      </View>

      {/* Wiersze skalujące się do X plików */}
      <FlatList
        data={tory}
        keyExtractor={(item, index) => `${item.getNazwa()}_${index}`}
        renderItem={renderWiersz}
        ListEmptyComponent={
          <Text style={styles.pustyTekst}>Brak zapisanych torów</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 70,
    flex: 1,
    backgroundColor: '#25292e',
    padding: 16,
  },
  naglowek: {
    flexDirection: 'row',
    backgroundColor: '#1a1d21',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  naglowekTekst: {
    color: '#aaa',
    fontWeight: '700',
    fontSize: 14,
  },
  wiersz: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333840',
    alignItems: 'center',
  },
  wierszParzysty: {
    backgroundColor: '#2c3137',
  },
  komorka: {
    color: '#ffffff',
    fontSize: 15,
  },
  // Wspólne proporcje kolumn dla nagłówka i wierszy:
  colNazwa: {
    flex: 2.2,
    paddingRight: 8,
  },
  colSektory: {
    flex: 1,
    textAlign: 'center',
  },
  colCzas: {
    flex: 1.3,
    textAlign: 'right',
  },
  pustyTekst: {
    color: '#888',
    textAlign: 'center',
    marginTop: 24,
    fontSize: 16,
  },
});