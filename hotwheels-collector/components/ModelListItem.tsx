import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';

export type ModelListItemProps = {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  rightContent?: React.ReactNode;
  onPress?: () => void;
};

export default function ModelListItem({ title, subtitle, imageUrl, rightContent, onPress }: ModelListItemProps) {
  return (
    <Pressable onPress={onPress} style={styles.container} android_ripple={{ color: '#e5e7eb' }}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text> : null}
      </View>
      {rightContent ? <View style={styles.right}>{rightContent}</View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  image: {
    width: 64,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  placeholder: {
    backgroundColor: '#f3f4f6',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    marginTop: 2,
    color: '#6b7280',
  },
  right: {
    marginLeft: 8,
  },
});