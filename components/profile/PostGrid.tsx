import React from 'react';
import { StyleSheet, View, Image, TouchableOpacity, Dimensions } from 'react-native';
import { Link } from 'expo-router';

import { Post } from '@/types/Post';

interface PostGridProps {
  posts: Post[];
}

export default function PostGrid({ posts }: PostGridProps) {
  const numColumns = 3;
  const screenWidth = Dimensions.get('window').width;
  const itemWidth = (screenWidth - 32 - (numColumns - 1) * 2) / numColumns;

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {posts.map((post, index) => (
          <Link href={`/post/${post.id}`} key={post.id} asChild>
            <TouchableOpacity style={[styles.item, { width: itemWidth, height: itemWidth }]}>
              <Image 
                source={{ uri: post.image }} 
                style={styles.itemImage}
              />
            </TouchableOpacity>
          </Link>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  item: {
    margin: 1,
    overflow: 'hidden',
    borderRadius: 8,
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
});