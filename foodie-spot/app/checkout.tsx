import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, MapPin, CreditCard } from 'lucide-react-native';
import { useCart } from '@/contexts/cart-context';
import { orderAPI } from '@/services/api';

export default function CheckoutScreen() {
  const { items, total, clearCart, restaurantId } = useCart();
  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async () => {
    if (items.length === 0 || !restaurantId) return;

    setLoading(true);
    try {
      const orderItems = items.map(item => ({
        menuItemId: item.dish.id,
        quantity: item.quantity,
      }));

      const order = await orderAPI.createOrder(
        restaurantId,
        orderItems,
        'Adresse par défaut',
        'card'
      );

      clearCart();
      router.replace(`/tracking/${order.id}`);
    } catch (error: any) {
      if (error.message === 'OFFLINE') {
        Alert.alert(
          'Mode hors ligne',
          'Votre commande sera envoyée dès le retour de la connexion.',
          [{ text: 'OK', onPress: () => { clearCart(); router.replace('/(tabs)/orders'); } }]
        );
      } else {
        Alert.alert('Erreur', 'Impossible de passer la commande. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Confirmer la commande</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* adresse de livraison */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MapPin size={18} color="#2563EB" />
            <Text style={styles.sectionTitle}>Adresse de livraison</Text>
          </View>
          <TouchableOpacity style={styles.addressCard}>
            <Text style={styles.addressText}>Sélectionner une adresse</Text>
          </TouchableOpacity>
        </View>

        {/* récap commande */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Récapitulatif</Text>
          {items.map((item) => (
            <View key={item.dish.id} style={styles.summaryItem}>
              <Text style={styles.summaryName}>{item.quantity}x {item.dish.name}</Text>
              <Text style={styles.summaryPrice}>{(item.dish.price * item.quantity).toFixed(2)} €</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryName}>Frais de livraison</Text>
            <Text style={styles.summaryPrice}>2.99 €</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryName, { fontWeight: '700', fontSize: 16 }]}>Total</Text>
            <Text style={[styles.summaryPrice, { fontWeight: '700', fontSize: 16, color: '#2563EB' }]}>
              {(total + 2.99).toFixed(2)} €
            </Text>
          </View>
        </View>

        {/* moyen de paiement */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CreditCard size={18} color="#2563EB" />
            <Text style={styles.sectionTitle}>Paiement</Text>
          </View>
          <TouchableOpacity style={styles.addressCard}>
            <Text style={styles.addressText}>Carte bancaire •••• 4242</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.orderButton, loading && { opacity: 0.6 }]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.orderButtonText}>Passer la commande — {(total + 2.99).toFixed(2)} €</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: { fontSize: 18, fontWeight: '700' },
  content: { flex: 1, padding: 16 },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  addressCard: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  addressText: { fontSize: 14, color: '#666' },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryName: { fontSize: 14, color: '#333' },
  summaryPrice: { fontSize: 14, color: '#333' },
  divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 8 },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  orderButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  orderButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
