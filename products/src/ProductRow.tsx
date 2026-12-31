import Feather from '@expo/vector-icons/Feather';
import { Image, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import type { Product } from './catalog';

const photos = {
  wheat: require('../assets/wheat.jpg'),
  brown: require('../assets/brown.jpg'),
  atta: require('../assets/atta.jpg'),
};

type Props = {
  product: Product;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
  onMenu: () => void;
  onToggle: () => void;
};

export function ProductRow({ product, selected, disabled, onSelect, onMenu, onToggle }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={product.name}
        aria-checked={selected}
        onPress={onSelect}
        style={styles.details}
      >
        <View>
          {product.photo ? (
            <Image style={styles.photo} source={photos[product.photo]} />
          ) : (
            <View style={styles.photo}><Feather name="image" color="#8595a0" size={24} /></View>
          )}
          <View style={[styles.radio, selected && styles.checked]}>
            {selected && <Feather name="check" size={13} color="white" />}
          </View>
        </View>
        <View style={styles.copy}>
          <Text style={styles.name}>{product.name}</Text>
          {!!product.description && <Text style={styles.description}>{product.description}</Text>}
          {product.price !== null && <Text style={styles.price}>₹{product.price.toFixed(2)}</Text>}
        </View>
      </Pressable>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Options for ' + product.name}
          style={styles.options} onPress={onMenu}>
          <Feather name="more-vertical" size={20} color="#627885" />
        </Pressable>
        <View style={styles.visibility}>
          <Text style={product.isPublic ? styles.public : styles.description}>
            {product.isPublic ? 'Public' : 'Private'}
          </Text>
          <Switch value={product.isPublic} accessibilityLabel={'Public visibility for ' + product.name}
            disabled={disabled} onValueChange={onToggle}
            trackColor={{ false: '#cdd6db', true: '#13bb92' }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dce4e8', gap: 10 },
  details: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12, paddingVertical: 4 },
  photo: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#edf1f3',
    justifyContent: 'center', alignItems: 'center' },
  radio: { position: 'absolute', bottom: -2, right: -1, width: 19, height: 19,
    borderRadius: 10, borderWidth: 2, borderColor: '#c3d2d9', backgroundColor: 'white',
    alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: '#008765', borderColor: 'white' },
  copy: { flex: 1, gap: 4 },
  name: { fontSize: 16, lineHeight: 21, fontWeight: '500', color: '#1b2938' },
  description: { color: '#627885', fontSize: 13, lineHeight: 18 },
  price: { fontSize: 16, fontWeight: '500', color: '#304964' },
  actions: { alignItems: 'flex-end', gap: 4 },
  options: { height: 40, width: 42, alignItems: 'flex-end', justifyContent: 'center' },
  visibility: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  public: { fontSize: 13, color: '#007d60' },
});
