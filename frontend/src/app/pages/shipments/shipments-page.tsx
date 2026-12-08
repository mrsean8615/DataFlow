import { useMemo, useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet } from "react-native";

import { useTheme } from "@/context/ThemeContext";

type ShipmentStatus = "Pending" | "In Progress" | "Received" | "Cancelled";

type Shipment = {
  shipmentID: number;
  shipmentNumber: string;
  supplier: string;
  trackingNumber: string;
  expectedDelivery: string;
  itemCount: number;
  status: ShipmentStatus;
};

const MOCK_SHIPMENTS: Shipment[] = [
  {
    shipmentID: 1,
    shipmentNumber: "SHP-1001",
    supplier: "Acme Supplies",
    trackingNumber: "TRK-938472",
    expectedDelivery: "Dec 10, 2026",
    itemCount: 12,
    status: "In Progress",
  },
  {
    shipmentID: 2,
    shipmentNumber: "SHP-1002",
    supplier: "Global Distribution",
    trackingNumber: "TRK-827361",
    expectedDelivery: "Dec 09, 2026",
    itemCount: 8,
    status: "Pending",
  },
  {
    shipmentID: 3,
    shipmentNumber: "SHP-1003",
    supplier: "Warehouse Direct",
    trackingNumber: "TRK-726193",
    expectedDelivery: "Dec 08, 2026",
    itemCount: 5,
    status: "Received",
  },
  {
    shipmentID: 4,
    shipmentNumber: "SHP-1004",
    supplier: "Acme Supplies",
    trackingNumber: "TRK-625184",
    expectedDelivery: "Dec 07, 2026",
    itemCount: 15,
    status: "Received",
  },
  {
    shipmentID: 5,
    shipmentNumber: "SHP-1005",
    supplier: "Global Distribution",
    trackingNumber: "TRK-514273",
    expectedDelivery: "Dec 12, 2026",
    itemCount: 4,
    status: "Cancelled",
  },
];

const FILTERS = [
  "All",
  "Pending",
  "In Progress",
  "Received",
  "Cancelled",
] as const;

const STATUS_COLORS: Record<
  ShipmentStatus,
  { background: string; text: string }
> = {
  Pending: {
    background: "#E5E7EB",
    text: "#374151",
  },
  "In Progress": {
    background: "#DBEAFE",
    text: "#1D4ED8",
  },
  Received: {
    background: "#DCFCE7",
    text: "#15803D",
  },
  Cancelled: {
    background: "#FEE2E2",
    text: "#B91C1C",
  },
};

export default function ShipmentPage() {
  const { colors } = useTheme();

  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");

  const styles = createStyles(colors);

  const filteredShipments = useMemo(() => {
    return MOCK_SHIPMENTS.filter((shipment) => {
      const matchesSearch = [
        shipment.shipmentNumber,
        shipment.supplier,
        shipment.trackingNumber,
      ].some((value) => value.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        selectedFilter === "All" || shipment.status === selectedFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, selectedFilter]);

  const renderStatus = (status: ShipmentStatus) => {
    const statusColor = STATUS_COLORS[status];

    return (
      <View
        style={[
          styles.statusBadge,
          { backgroundColor: statusColor.background },
        ]}
      >
        <Text style={[styles.statusText, { color: statusColor.text }]}>
          {status}
        </Text>
      </View>
    );
  };

  const renderShipment = (shipment: Shipment) => (
    <View key={shipment.shipmentID} style={styles.shipmentCard}>
      <View style={styles.cardHeader}>
        <View style={styles.shipmentInfo}>
          <Text style={styles.shipmentNumber}>{shipment.shipmentNumber}</Text>
          <Text style={styles.supplier}>{shipment.supplier}</Text>
        </View>

        {renderStatus(shipment.status)}
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Tracking Number</Text>
        <Text style={styles.detailValue}>{shipment.trackingNumber}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Expected Delivery</Text>
        <Text style={styles.detailValue}>{shipment.expectedDelivery}</Text>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.itemCount}>
          {shipment.itemCount} {shipment.itemCount === 1 ? "Item" : "Items"}
        </Text>
        <Text style={styles.viewDetails}>Shipment #{shipment.shipmentID}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Shipments</Text>
        <Text style={styles.subtitle}>Track and manage incoming shipments</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search shipments..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
      </View>

      {/* Status Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContainer}
      >
        {FILTERS.map((filter) => {
          const selected = selectedFilter === filter;

          return (
            <Text
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[
                styles.filterButton,
                selected && styles.selectedFilter,
                selected && styles.selectedFilterText,
              ]}
            >
              {filter}
            </Text>
          );
        })}
      </ScrollView>

      {/* Shipment List */}
      <ScrollView
        style={styles.shipmentList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>All Shipments</Text>
          <Text style={styles.resultsCount}>
            {filteredShipments.length} results
          </Text>
        </View>

        {filteredShipments.length > 0 ? (
          filteredShipments.map(renderShipment)
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No shipments found</Text>
            <Text style={styles.emptyMessage}>
              Try adjusting your search or status filter.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function createStyles(colors: {
  text: string;
  background: string;
  backgroundElement: string;
  backgroundSelected: string;
  textSecondary: string;
}) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 16,
      paddingTop: 16,
    },
    header: {
      marginBottom: 18,
    },
    title: {
      fontSize: 26,
      fontWeight: "700",
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 4,
    },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.backgroundElement,
      borderRadius: 12,
      paddingHorizontal: 14,
      height: 48,
      marginBottom: 16,
    },
    searchIcon: {
      fontSize: 23,
      color: colors.textSecondary,
      marginRight: 10,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
    },
    filterScroll: {
      flexGrow: 0,
      marginBottom: 18,
    },
    filterContainer: {
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 15,
      paddingVertical: 9,
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: colors.backgroundElement,
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    selectedFilter: {
      backgroundColor: colors.backgroundElement,
    },
    selectedFilterText: {
      color: "#FFFFFF",
    },
    shipmentList: {
      flex: 1,
    },
    listContent: {
      paddingBottom: 24,
    },
    resultsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    resultsTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
    },
    resultsCount: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    shipmentCard: {
      backgroundColor: colors.backgroundElement,
      borderRadius: 14,
      padding: 16,
      marginBottom: 12,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 8,
    },
    shipmentInfo: {
      flex: 1,
    },
    shipmentNumber: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    supplier: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
    },
    statusText: {
      fontSize: 11,
      fontWeight: "700",
    },
    cardDivider: {
      height: 1,
      backgroundColor: colors.backgroundSelected,
      marginVertical: 14,
    },
    detailRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
      gap: 8,
    },
    detailLabel: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    detailValue: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.text,
      textAlign: "right",
      flexShrink: 1,
    },
    cardFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 4,
    },
    itemCount: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    viewDetails: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 45,
    },
    emptyTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
    },
    emptyMessage: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 8,
      textAlign: "center",
    },
  });
}
