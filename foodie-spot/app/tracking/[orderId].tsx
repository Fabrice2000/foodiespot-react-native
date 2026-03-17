import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ArrowLeft, CheckCircle, Clock, MapPin, Star, Truck } from "lucide-react-native";
import { Order } from "@/types";
import { orderAPI } from "@/services/api";

// etapes de la commande, dans l'ordre
const STEPS = [
    { key: 'pending', label: 'Commande reçue', icon: Clock },
    { key: 'confirmed', label: 'Confirmée par le resto', icon: CheckCircle },
    { key: 'preparing', label: 'En préparation', icon: Clock },
    { key: 'on-the-way', label: 'En livraison', icon: Truck },
    { key: 'delivered', label: 'Livrée', icon: MapPin },
];

function getStepIndex(status: string): number {
    const idx = STEPS.findIndex((s) => s.key === status);
    return idx >= 0 ? idx : 0;
}

export default function TrackingScreen() {
    const { orderId } = useLocalSearchParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrder();
    }, [orderId]);

    const loadOrder = async () => {
        try {
            const orderData = await orderAPI.getOrderById(orderId);
            setOrder(orderData);
        } catch (err) {
            console.log('Erreur chargement commande:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]} edges={['top']}>
                <ActivityIndicator size="large" color="#2563EB" />
            </SafeAreaView>
        );
    }

    if (!order) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <ArrowLeft size={24} color="#1F2937" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Suivi commande</Text>
                    <View style={{ width: 24 }} />
                </View>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: '#999' }}>Commande introuvable</Text>
                </View>
            </SafeAreaView>
        );
    }

    const currentStep = getStepIndex(order.status);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft size={24} color="#1F2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Suivi commande</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* infos commande */}
                <View style={styles.card}>
                    <Text style={styles.orderNumber}>Commande #{order.id.slice(-6)}</Text>
                    <Text style={styles.restaurantName}>{order.restaurantName}</Text>
                </View>

                {/* timeline */}
                <View style={styles.timelineCard}>
                    {STEPS.map((step, index) => {
                        const StepIcon = step.icon;
                        const isDone = index <= currentStep;
                        const isActive = index === currentStep;

                        return (
                            <View key={step.key} style={styles.timelineRow}>
                                <View style={styles.timelineLeft}>
                                    <View style={[
                                        styles.dot,
                                        isDone && styles.dotDone,
                                        isActive && styles.dotActive,
                                    ]}>
                                        <StepIcon size={14} color={isDone ? '#fff' : '#ccc'} />
                                    </View>
                                    {index < STEPS.length - 1 && (
                                        <View style={[styles.line, isDone && styles.lineDone]} />
                                    )}
                                </View>
                                <View style={styles.timelineRight}>
                                    <Text style={[
                                        styles.stepLabel,
                                        isDone && styles.stepLabelDone,
                                        isActive && styles.stepLabelActive,
                                    ]}>
                                        {step.label}
                                    </Text>
                                </View>
                            </View>
                        );
                    })}
                </View>

                {/* adresse */}
                <View style={styles.card}>
                    <Text style={styles.cardLabel}>Adresse de livraison</Text>
                    <Text style={styles.cardValue}>{order.deliveryAddress || 'Non renseignée'}</Text>
                </View>

                {/* bouton avis si livré */}
                {order.status === 'delivered' && (
                    <TouchableOpacity
                        style={styles.reviewButton}
                        onPress={() => router.push(`/review/${order.id}`)}
                    >
                        <Star size={18} color="#fff" />
                        <Text style={styles.reviewText}>Donner un avis</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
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
    headerTitle: { fontSize: 18, fontWeight: '700' },
    content: { padding: 16, gap: 12 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    orderNumber: { fontSize: 14, color: '#666' },
    restaurantName: { fontSize: 18, fontWeight: '700', marginTop: 4 },
    cardLabel: { fontSize: 12, color: '#999', marginBottom: 4 },
    cardValue: { fontSize: 15, fontWeight: '500' },
    // timeline
    timelineCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    timelineRow: { flexDirection: 'row', minHeight: 48 },
    timelineLeft: { width: 32, alignItems: 'center' },
    dot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotDone: { backgroundColor: '#16A34A' },
    dotActive: { backgroundColor: '#2563EB' },
    line: { width: 2, flex: 1, backgroundColor: '#E5E7EB', marginVertical: 2 },
    lineDone: { backgroundColor: '#16A34A' },
    timelineRight: { flex: 1, paddingLeft: 12, justifyContent: 'center' },
    stepLabel: { fontSize: 14, color: '#999' },
    stepLabelDone: { color: '#333' },
    stepLabelActive: { fontWeight: '700', color: '#2563EB' },
    // review
    reviewButton: {
        backgroundColor: '#2563EB',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    reviewText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});