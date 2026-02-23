import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  ScrollView,
  ScrollViewProps,
} from 'react-native';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  scrollable?: boolean;
  scrollProps?: ScrollViewProps;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 16,
  scrollable = false,
  scrollProps,
}) => {
  const cardStyle: ViewStyle = {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginVertical: 8,
  };

  const content = <View style={[cardStyle, style]}>{children}</View>;

  if (scrollable) {
    return (
      <ScrollView
        nestedScrollEnabled
        showsVerticalScrollIndicator={true}
        {...scrollProps}
      >
        {content}
      </ScrollView>
    );
  }

  return content;
};

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  color?: string;
  icon?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  color = '#10b981',
  icon,
}) => {
  return (
    <Card style={styles.statCard} padding={20}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </Card>
  );
};

interface InfoCardProps {
  title: string;
  items: { label: string; value: string }[];
  style?: ViewStyle;
}

export const InfoCard: React.FC<InfoCardProps> = ({ title, items, style }) => {
  return (
    <Card style={style}>
      <Text style={styles.infoCardTitle}>{title}</Text>
      <View style={styles.infoItems}>
        {items.map((item, index) => (
          <View key={index} style={styles.infoItem}>
            <Text style={styles.infoLabel}>{item.label}</Text>
            <Text style={styles.infoValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statTitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
  },
  infoCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1f2937',
  },
  infoItems: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    flex: 2,
    textAlign: 'right',
  },
});
