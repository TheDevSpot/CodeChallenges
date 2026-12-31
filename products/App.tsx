import Feather from '@expo/vector-icons/Feather';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { addProduct, changeVisibility, getCatalog } from './src/api';
import { type Catalog, type Product, matchingSuggestions, nameLimit } from './src/catalog';
import { ProductRow } from './src/ProductRow';

export default function App() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState<string | null>(null);
  const [selected, setSelected] = useState<number>();
  const [menu, setMenu] = useState<Product>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const list = useRef<FlatList<Product>>(null);

  function load() {
    getCatalog().then(setCatalog).catch(() => setError('Could not load products.'));
  }

  useEffect(load, []);

  async function save(change: string | Product) {
    if (!catalog || busy.current) return;
    const adding = typeof change === 'string';
    if (adding && !change.trim()) return;
    busy.current = true;
    setPending(true);
    setError('');
    setMenu(undefined);
    try {
      const updated = adding ? await addProduct(change.trim()) : await changeVisibility(change);
      const products = adding
        ? [updated, ...catalog.products]
        : catalog.products.map(product => product.id === updated.id ? updated : product);
      setCatalog({ ...catalog, products });
      if (adding) {
        setDraft('');
        setSearch(null);
        setSelected(updated.id);
        list.current?.scrollToOffset({ offset: 0, animated: false });
      }
    } catch {
      setError('Could not save. Check the connection and try again.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  const suggestions = catalog ? matchingSuggestions(catalog, draft) : [];
  const query = search?.trim().toLowerCase();
  const products = catalog?.products.filter(product => !query || product.name.toLowerCase().includes(query));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.header}>
            {search === null ? <Text style={styles.title}>Products</Text> : (
              <TextInput autoFocus style={styles.field} placeholder="Search products"
                accessibilityLabel="Search products" value={search} onChangeText={setSearch} />
            )}
            <Pressable style={styles.icon} accessibilityRole="button"
              accessibilityLabel={search === null ? 'Search' : 'Close search'}
              onPress={() => setSearch(search === null ? '' : null)}>
              <Feather name={search === null ? 'search' : 'x'} size={24} color="#304964" />
            </Pressable>
          </View>
          <View accessibilityRole="tablist" style={styles.tabs}>
            {['Public', 'Saved', 'Categories'].map((name, index) => (
              <Text key={name} accessibilityRole="tab" aria-selected={index === 0} aria-disabled={index !== 0}
                style={[styles.tab, index === 0 && styles.active]}>{name}</Text>
            ))}
          </View>

          {catalog ? (
            <FlatList ref={list} data={products} keyExtractor={item => String(item.id)}
              style={styles.list} keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.empty}>No matching products</Text>}
              renderItem={({ item }) => (
                <ProductRow product={item} selected={selected === item.id} disabled={pending}
                  onSelect={() => setSelected(item.id)} onMenu={() => setMenu(item)}
                  onToggle={() => save(item)} />
              )} />
          ) : !error && <ActivityIndicator style={styles.empty} color="#008765" />}

          {!!error && (
            <View style={styles.notice}>
              <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
              {!catalog && <Pressable onPress={() => { setError(''); load(); }} accessibilityRole="button">
                <Text style={styles.action}>Retry</Text>
              </Pressable>}
            </View>
          )}
          {catalog && <View style={styles.composer}>
            {!!suggestions.length && <>
              <Text style={styles.muted}>Suggested items</Text>
              <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}>
                {suggestions.map(name => (
                  <Pressable key={name} accessibilityRole="button" accessibilityLabel={'Add ' + name}
                    style={styles.chip} disabled={pending} onPress={() => save(name)}>
                    <Feather name="plus-circle" size={16} color="#008765" />
                    <Text style={styles.action}>{name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>}
            <View style={styles.entry}>
              <Feather name="shopping-bag" size={20} color="#657b88" />
              <TextInput value={draft} onChangeText={setDraft} maxLength={nameLimit} style={styles.field}
                placeholder="Add a product" accessibilityLabel="New product name" editable={!pending}
                returnKeyType="done" onSubmitEditing={() => save(draft)} />
              <Pressable accessibilityRole="button" accessibilityLabel="Add product"
                disabled={pending || !draft.trim()} onPress={() => save(draft)} style={styles.icon}>
                <Feather name="arrow-up-circle" size={28} color={draft.trim() ? '#008765' : '#aab8c1'} />
              </Pressable>
            </View>
          </View>}

          <Modal visible={!!menu} transparent animationType="fade" onRequestClose={() => setMenu(undefined)}>
            <Pressable style={styles.backdrop} onPress={() => setMenu(undefined)}>
              {menu && <View style={styles.menu} accessibilityViewIsModal>
                <Text style={styles.menuTitle}>{menu.name}</Text>
                <Pressable accessibilityRole="button" disabled={pending} onPress={() => save(menu)}>
                  <Text style={styles.choice}>{menu.isPublic ? 'Make private' : 'Make public'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setMenu(undefined)}>
                  <Text style={styles.choice}>Cancel</Text>
                </Pressable>
              </View>}
            </Pressable>
          </Modal>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f5f6' },
  page: { flex: 1, backgroundColor: 'white', maxWidth: 560, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e6ebee' },
  title: { flex: 1, fontWeight: '600', fontSize: 24, color: '#304964' },
  icon: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', paddingHorizontal: 20, gap: 24 },
  tab: { paddingVertical: 12, fontSize: 15, fontWeight: '500', color: '#657b88' },
  active: { color: '#008765', borderBottomWidth: 3, borderColor: '#13bb92' },
  list: { flex: 1, paddingHorizontal: 20 },
  empty: { textAlign: 'center', marginTop: 50, color: '#657b88' },
  notice: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 },
  error: { flex: 1, color: '#a23434' },
  composer: { padding: 16, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#e6ebee' },
  muted: { fontSize: 13, color: '#657b88' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 8, paddingHorizontal: 12,
    paddingVertical: 9, borderRadius: 20, backgroundColor: '#edfaf6' },
  action: { color: '#007455', fontWeight: '500' },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 3,
    borderRadius: 28, borderWidth: 1, borderColor: '#73869b', minHeight: 50 },
  field: { flex: 1, fontSize: 17, paddingVertical: 10, color: '#1b2938' },
  backdrop: { flex: 1, backgroundColor: '#0b243855', justifyContent: 'center', padding: 24 },
  menu: { alignSelf: 'center', width: '100%', maxWidth: 360, borderRadius: 16,
    backgroundColor: 'white', padding: 20 },
  menuTitle: { fontSize: 17, fontWeight: '600', color: '#1b2938', paddingBottom: 10 },
  choice: { fontSize: 16, color: '#007455', paddingVertical: 14 },
});
