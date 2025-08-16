import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getModelById, getCollectionEntry, incrementCollection } from '@/lib/modelRepository';

export default function ModelDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [model, setModel] = useState<any>(null);
  const [entry, setEntry] = useState<any>(null);

  async function load() {
    const modelId = Number(id);
    const m = await getModelById(modelId);
    const e = await getCollectionEntry(modelId);
    setModel(m);
    setEntry(e);
  }

  useEffect(() => {
    load();
  }, [id]);

  if (!model) return null;

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {model.imageUrl ? (
        <Image source={{ uri: model.imageUrl }} style={{ width: '100%', height: 220, borderRadius: 12, backgroundColor: '#e5e7eb' }} contentFit="cover" />
      ) : null}
      <Text style={{ fontSize: 22, fontWeight: '700', marginTop: 12 }}>{model.name}</Text>
      <Text style={{ color: '#6b7280', marginTop: 4 }}>{[model.series, model.year].filter(Boolean).join(' • ')}</Text>
      <View style={{ height: 12 }} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pressable onPress={async () => { await incrementCollection(model.id, 1); await load(); }} style={{ backgroundColor: '#111827', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}>
          <Text style={{ color: 'white', fontWeight: '600' }}>Add to Collection</Text>
        </Pressable>
        <Pressable onPress={async () => { await incrementCollection(model.id, -1); await load(); }} style={{ backgroundColor: '#e5e7eb', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}>
          <Text style={{ color: '#111827', fontWeight: '600' }}>Remove</Text>
        </Pressable>
      </View>
      <View style={{ height: 16 }} />
      <Text>In your collection: {entry?.quantity ?? 0}</Text>
    </ScrollView>
  );
}