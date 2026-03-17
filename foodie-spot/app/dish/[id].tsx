import { useEffect, useState } from "react";

import { restaurantAPI } from "@/services/api";
import { Dish } from "@/types";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { useCart } from "@/contexts/cart-context";

export default function DishScreen() {
    const { id, restaurantId } = useLocalSearchParams<{ id: string; restaurantId: string }>();
    const [dish, setDish] = useState<Dish | null>(null);
    const [quantity, setQuantity] = useState<number>(1);
    const { addItem } = useCart();

    useEffect(() => {
        loadDish();
    }, [id]);

    const loadDish = async () => {
        const dishes = await restaurantAPI.getMenu(restaurantId);
        const foundDish = dishes.find((d) => d.id === id) || null;
        setDish(foundDish);
    };

    const handleAddToCart = () => {
        if (!dish) return;
        const restId = dish.restaurantId || restaurantId;
        addItem(dish, quantity, restId);
        Alert.alert('Ajouté', `${quantity}x ${dish.name} ajouté au panier`, [
            { text: 'Continuer', style: 'cancel' },
            { text: 'Voir le panier', onPress: () => router.push('/cart') },
        ]);
    };

    if (!dish) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]} edges={['top']}>
                <ActivityIndicator size="large" color="#2563EB" />
            </SafeAreaView>
        );
    }
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.imageWrapper}>
                    <Image source={{ uri: dish.image }} style={styles.image} />
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <ArrowLeft size={24} color="rgba(0,0,0)" />
                    </TouchableOpacity>
                </View>



                <View style={styles.content}>
                    <Text style={styles.name}>{dish.name}</Text>
                    <Text style={styles.description}>{dish.description}</Text>

                    <View style={styles.quantity}>
                        <Text style={styles.price}>{dish.price} €</Text>
                        <View style={styles.qtyControls}>
                            <TouchableOpacity
                                style={[styles.qtyButton, quantity === 1 && styles.qtyButtonDisabled]}
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                disabled={quantity === 1}>
                                <Minus size={18} color={quantity === 1 ? '#000' : '#fff'} />
                            </ TouchableOpacity>
                            <Text style={styles.qtyValue}>{quantity}</Text>
                            <TouchableOpacity style={styles.qtyButton} onPress={() => setQuantity(quantity + 1)}>
                                <Plus size={18} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
                        <Text style={styles.addButtonText}>Ajouter au panier — {dish.price * quantity} €</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageWrapper: {
        position: 'relative',
    },
    image: {
        width: '100%',
        height: 280,
    },
    backButton: {
        position: 'absolute',
        top: 16,
        left: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255)',
        padding: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: 16,
        gap: 12
    },
    name: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    description: {
        color: '#666',
        lineHeight: 20,
    },
    price: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2563EB',
    },
    quantity: {
        flexDirection: 'row',
        alignItems: 'center',
        // gap: 12,
        justifyContent: 'space-between',
    },
    qtyControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    qtyButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563EB',
    },
    qtyButtonDisabled: {
        borderColor: '#f0f0f0',
        backgroundColor: '#ccc',
    },
    qtyValue: {
        fontSize: 16,
        fontWeight: '700',
    },
    addButton: {
        backgroundColor: '#2563EB',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    }
});