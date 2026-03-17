import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Star } from 'lucide-react-native';
import { orderAPI, reviewAPI } from '@/services/api';

export default function ReviewScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    orderAPI.getOrderById(orderId).then(order => {
      if (order) setRestaurantId(order.restaurantId);
    });
  }, [orderId]);

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Note requise', 'Merci de donner une note avant de valider.');
      return;
    }
    if (!restaurantId) return;

    setLoading(true);
    try {
      await reviewAPI.createReview({ restaurantId, orderId, rating, comment });
      Alert.alert('Merci !', 'Votre avis a bien été enregistré.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Erreur', "Impossible d'envoyer l'avis");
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
        <Text style={styles.title}>Donner un avis</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.body}>
        <Text style={styles.label}>Comment s'est passée votre commande ?</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((i) => (
            <TouchableOpacity key={i} onPress={() => setRating(i)}>
              <Star
                size={36}
                color={i <= rating ? '#F59E0B' : '#D1D5DB'}
                fill={i <= rating ? '#F59E0B' : 'transparent'}
              />
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.ratingHint}>
          {rating === 0 && 'Appuyez sur une étoile'}
          {rating === 1 && 'Décevant'}
          {rating === 2 && 'Moyen'}
          {rating === 3 && 'Correct'}
          {rating === 4 && 'Bien'}
          {rating === 5 && 'Excellent !'}
        </Text>

        <Text style={styles.label}>Un commentaire ? (optionnel)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Dites-nous en plus..."
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={4}
          value={comment}
          onChangeText={setComment}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.submitButton, loading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Envoyer l'avis</Text>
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
  body: { flex: 1, padding: 20 },
  label: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 12 },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 8,
  },
  ratingHint: { textAlign: 'center', fontSize: 14, color: '#666', marginBottom: 24 },
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    color: '#333',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
