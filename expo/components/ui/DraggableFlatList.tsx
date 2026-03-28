import React, { useState } from 'react';
import { 
  View, 
  FlatList, 
  StyleSheet, 
  PanResponder, 
  Animated, 
  ViewStyle, 
  StyleProp,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface DraggableFlatListProps<T> {
  data: T[];
  renderItem: ({ item, drag, isActive }: { 
    item: T; 
    drag: () => void; 
    isActive: boolean;
  }) => React.ReactNode;
  keyExtractor: (item: T) => string;
  onDragEnd: ({ data }: { data: T[] }) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

export function DraggableFlatList<T>({ 
  data, 
  renderItem, 
  keyExtractor, 
  onDragEnd,
  containerStyle,
}: DraggableFlatListProps<T>) {
  // On web, we'll use a regular FlatList without drag functionality
  if (Platform.OS === 'web') {
    return (
      <FlatList
        data={data}
        renderItem={({ item }) => renderItem({ item, drag: () => {}, isActive: false })}
        keyExtractor={keyExtractor}
        style={containerStyle}
      />
    );
  }
  
  const [dragging, setDragging] = useState(false);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dataState, setDataState] = useState(data);
  
  // Update data when props change
  React.useEffect(() => {
    if (!dragging) {
      setDataState(data);
    }
  }, [data, dragging]);
  
  const pointY = React.useRef(new Animated.Value(0)).current;
  const currentY = React.useRef(0);
  
  pointY.addListener(({ value }) => {
    currentY.current = value;
  });
  
  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pointY.setOffset(currentY.current);
        pointY.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        pointY.setValue(gestureState.dy);
        
        // Find the item being hovered over
        if (draggingIdx !== null) {
          const currentPosition = currentY.current + gestureState.dy;
          const itemHeight = 60; // Approximate height of each item
          const newIdx = Math.floor(currentPosition / itemHeight);
          
          if (newIdx >= 0 && newIdx < dataState.length && newIdx !== draggingIdx) {
            // Reorder the data
            const newData = [...dataState];
            const item = newData.splice(draggingIdx, 1)[0];
            newData.splice(newIdx, 0, item);
            
            setDataState(newData);
            setDraggingIdx(newIdx);
            
            // Provide haptic feedback
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        }
      },
      onPanResponderRelease: () => {
        pointY.flattenOffset();
        setDragging(false);
        setDraggingIdx(null);
        
        // Notify parent of the new order
        onDragEnd({ data: dataState });
      },
    })
  ).current;
  
  const renderDraggableItem = ({ item, index }: { item: T; index: number }) => {
    const isActive = draggingIdx === index;
    
    const startDrag = () => {
      setDragging(true);
      setDraggingIdx(index);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };
    
    return (
      <View {...(isActive ? panResponder.panHandlers : {})}>
        {renderItem({ item, drag: startDrag, isActive })}
      </View>
    );
  };
  
  return (
    <FlatList
      data={dataState}
      renderItem={renderDraggableItem}
      keyExtractor={keyExtractor}
      scrollEnabled={!dragging}
      style={containerStyle}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});