import React, { useEffect, useState } from 'react';
import { View, TextInput, FlatList, Text, Pressable } from 'react-native';
import ModelListItem from '@/components/ModelListItem';
import { ensureSeedData, listModels, searchModels, incrementCollection } from '@/lib/modelRepository';

export default function DiscoverScreen() {
  const [query, setQuery] = useState('');
  const [models, setModels] = useState<any[]>([]);

  async function load() {
    await ensureSeedData();
    const data = query.trim() ? await searchModels(query.trim()) : await listModels(100);
    setModels(data);
  }

  useEffect(() => {
    load();
  }, [query]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12 }}>
        <TextInput
          placeholder="Search models, series, casting id..."
          value={query}
          onChangeText={setQuery}
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12 }}
        />
      </View>
      <FlatList
        data={models}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ModelListItem
            title={item.name}
            subtitle={`${item.series ?? 'Series'} • ${item.year ?? ''}`}
            imageUrl={item.imageUrl}
            rightContent={
              <Pressable onPress={async () => { await incrementCollection(item.id, 1); }} style={{ backgroundColor: '#111827', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 }}>
                <Text style={{ color: 'white' }}>Add</Text>
              </Pressable>
            }
            onPress={() => {
              const { router } = require('expo-router');
              router.push({ pathname: '/model/[id]', params: { id: String(item.id) } });
            }}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#eee', marginLeft: 92 }} />}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    </View>
  );
}