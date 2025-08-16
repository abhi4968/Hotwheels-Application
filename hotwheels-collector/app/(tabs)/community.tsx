import React from 'react';
import { View, Text } from 'react-native';

export default function CommunityScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 18, textAlign: 'center' }}>
        Community marketplace coming soon: share posts, sell or trade models.
      </Text>
    </View>
  );
}