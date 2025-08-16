import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import ModelListItem from '@/components/ModelListItem';
import { ensureSeedData, getCollection } from '@/lib/modelRepository';

export default function CollectionScreen() {
  const [items, setItems] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    await ensureSeedData();
    const data = await getCollection();
    setItems(data);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ paddingVertical: 8 }}
      ListEmptyComponent={() => (
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 16 }}>
            Your collection is empty. Go to Discover to add models.
          </Text>
        </View>
      )}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      renderItem={({ item }) => (
        <ModelListItem
          title={item.name}
          subtitle={`${item.series ?? 'Series'} • ${item.year ?? ''}`}
          imageUrl={item.imageUrl}
          rightContent={<Text>x{item.quantity}</Text>}
          onPress={() => {
            const { router } = require('expo-router');
            router.push({ pathname: '/model/[id]', params: { id: String(item.id) } });
          }}
        />
      )}
      ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#eee', marginLeft: 92 }} />}
    />
  );
}