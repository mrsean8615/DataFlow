import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Package,
  AlertTriangle,
  CircleAlert,
  Boxes,
  Truck,
  Clock,
  PackageCheck,
  ClipboardList,
  ArrowDownToLine,
} from "lucide-react-native";

import type { LucideIcon } from "lucide-react-native";

import { useTheme } from "@/context/ThemeContext";
import { COLORS, FONT_SIZES, SPACING } from "@/constants/theme";

import { GetInventory } from "@/services/inventoryService";
import { GetShipments } from "@/services/shipmentService";

import type { InventoryItem } from "@/types/inventoryType";
import type { Shipment } from "@/types/ShipmentTypes";

type StatCardProps = {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  backgroundColor: string;
};

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  backgroundColor,
}: StatCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor,
          borderColor: colors.backgroundSelected,
        },
      ]}
    >
      <View style={styles.statCardHeader}>
        <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
          <Icon size={20} color={color} />
        </View>
      </View>

      <Text style={[styles.statValue, { color: colors.text }]}>
        {value.toLocaleString()}
      </Text>

      <Text style={[styles.statTitle, { color: colors.textSecondary }]}>
        {title}
      </Text>
    </View>
  );
}

export default function HomePage() {
  const { colors } = useTheme();

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);

  const [loading, setLoading] = useState(true);
  const [shipmentLoading, setShipmentLoading] = useState(true);

  const [error, setError] = useState(false);
  const [shipmentError, setShipmentError] = useState(false);

  // Load inventory whenever Home receives focus
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      setLoading(true);
      setError(false);

      GetInventory()
        .then((data: InventoryItem[]) => {
          if (isActive) {
            setInventory(data ?? []);
          }
        })
        .catch((error) => {
          console.error("Inventory API error:", error);

          if (isActive) {
            setError(true);
          }
        })
        .finally(() => {
          if (isActive) {
            setLoading(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, []),
  );

  // Load shipments whenever Home receives focus
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      setShipmentLoading(true);
      setShipmentError(false);

      GetShipments()
        .then((data: Shipment[]) => {
          if (isActive) {
            setShipments(data ?? []);
          }
        })
        .catch((error) => {
          console.error("Shipment API error:", error);

          if (isActive) {
            setShipmentError(true);
          }
        })
        .finally(() => {
          if (isActive) {
            setShipmentLoading(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, []),
  );

  // Inventory calculations
  const activeInventory = inventory.filter((item) => item.isActive !== false);

  const totalProducts = activeInventory.length;

  const lowStock = activeInventory.filter(
    (item) => item.quantity > 0 && item.quantity <= item.reorderLevel,
  ).length;

  const outOfStock = activeInventory.filter(
    (item) => item.quantity <= 0,
  ).length;

  const totalUnits = activeInventory.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // Shipment calculations
  const totalShipments = shipments.length;

  const pendingShipments = shipments.filter(
    (shipment) => shipment.status === "Pending",
  ).length;

  const inProgressShipments = shipments.filter(
    (shipment) => shipment.status === "In Progress",
  ).length;

  const receivedShipments = shipments.filter(
    (shipment) => shipment.status === "Received",
  ).length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Dashboard Header */}
      <View style={styles.pageHeader}>
        <View>
          <Text style={[styles.pageTitle, { color: colors.text }]}>
            Dashboard
          </Text>

          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            Warehouse overview and activity
          </Text>
        </View>

        <View
          style={[
            styles.headerIcon,
            { backgroundColor: colors.backgroundElement },
          ]}
        >
          <Boxes size={24} color={COLORS.buttons.primary} />
        </View>
      </View>

      {/* Inventory Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Inventory
            </Text>

            <Text
              style={[styles.sectionSubtitle, { color: colors.textSecondary }]}
            >
              Current stock levels
            </Text>
          </View>

          <View
            style={[
              styles.sectionIcon,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <Package size={19} color={COLORS.buttons.primary} />
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.buttons.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading inventory...
            </Text>
          </View>
        ) : error ? (
          <View
            style={[
              styles.errorCard,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <CircleAlert size={22} color="#DC2626" />
            <Text style={[styles.errorText, { color: colors.text }]}>
              Unable to load inventory summary.
            </Text>
          </View>
        ) : (
          <>
            {/* Main Inventory Summary */}
            <View
              style={[
                styles.inventoryHero,
                { backgroundColor: colors.backgroundElement },
              ]}
            >
              <View style={styles.heroTop}>
                <View>
                  <Text
                    style={[styles.heroLabel, { color: colors.textSecondary }]}
                  >
                    Total Products
                  </Text>

                  <Text style={[styles.heroValue, { color: colors.text }]}>
                    {totalProducts.toLocaleString()}
                  </Text>
                </View>

                <View
                  style={[
                    styles.heroIcon,
                    { backgroundColor: `${COLORS.buttons.primary}20` },
                  ]}
                >
                  <Package size={28} color={COLORS.buttons.primary} />
                </View>
              </View>

              <View
                style={[
                  styles.heroDivider,
                  { backgroundColor: colors.backgroundSelected },
                ]}
              />

              <View style={styles.heroBottom}>
                <View style={styles.heroUnits}>
                  <View style={styles.unitsIcon}>
                    <Boxes size={17} color={COLORS.buttons.primary} />
                  </View>

                  <Text
                    style={[
                      styles.heroUnitsLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Total Units
                  </Text>
                </View>

                <Text style={[styles.heroUnitsValue, { color: colors.text }]}>
                  {totalUnits.toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Inventory Alerts */}
            <View style={styles.statGrid}>
              <StatCard
                title="Low Stock"
                value={lowStock}
                icon={AlertTriangle}
                color="#D97706"
                backgroundColor={colors.backgroundElement}
              />

              <StatCard
                title="Out of Stock"
                value={outOfStock}
                icon={CircleAlert}
                color="#DC2626"
                backgroundColor={colors.backgroundElement}
              />
            </View>
          </>
        )}
      </View>

      {/* Shipment Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Shipments
            </Text>

            <Text
              style={[styles.sectionSubtitle, { color: colors.textSecondary }]}
            >
              Incoming shipment activity
            </Text>
          </View>

          <View
            style={[
              styles.sectionIcon,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <Truck size={19} color={COLORS.buttons.primary} />
          </View>
        </View>

        {shipmentLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.buttons.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading shipments...
            </Text>
          </View>
        ) : shipmentError ? (
          <View
            style={[
              styles.errorCard,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <CircleAlert size={22} color="#DC2626" />
            <Text style={[styles.errorText, { color: colors.text }]}>
              Unable to load shipment summary.
            </Text>
          </View>
        ) : (
          <>
            {/* Total Shipments */}
            <View
              style={[
                styles.shipmentHero,
                { backgroundColor: colors.backgroundElement },
              ]}
            >
              <View style={styles.shipmentHeroLeft}>
                <View
                  style={[
                    styles.shipmentHeroIcon,
                    { backgroundColor: `${COLORS.buttons.primary}20` },
                  ]}
                >
                  <ClipboardList size={25} color={COLORS.buttons.primary} />
                </View>

                <View>
                  <Text
                    style={[styles.heroLabel, { color: colors.textSecondary }]}
                  >
                    Total Shipments
                  </Text>

                  <Text style={[styles.shipmentTotal, { color: colors.text }]}>
                    {totalShipments.toLocaleString()}
                  </Text>
                </View>
              </View>

              <ArrowDownToLine size={23} color={colors.textSecondary} />
            </View>

            {/* Shipment Status Cards */}
            <View style={styles.statGrid}>
              <StatCard
                title="Pending"
                value={pendingShipments}
                icon={Clock}
                color="#D97706"
                backgroundColor={colors.backgroundElement}
              />

              <StatCard
                title="In Progress"
                value={inProgressShipments}
                icon={Truck}
                color="#2563EB"
                backgroundColor={colors.backgroundElement}
              />

              <StatCard
                title="Received"
                value={receivedShipments}
                icon={PackageCheck}
                color="#16A34A"
                backgroundColor={colors.backgroundElement}
              />
            </View>
          </>
        )}
      </View>

      <Text style={[styles.footerText, { color: colors.textSecondary }]}>
        DataFlow Warehouse Management
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: SPACING.lg,
    paddingBottom: SPACING.lg * 2,
  },

  // Page Header
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.lg,
    marginTop: SPACING.sm,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
  },
  pageSubtitle: {
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.xs,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  // Sections
  section: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: "800",
  },
  sectionSubtitle: {
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.xs,
  },
  sectionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  // Inventory Hero
  inventoryHero: {
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroLabel: {
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
  },
  heroValue: {
    fontSize: 36,
    fontWeight: "800",
    marginTop: SPACING.xs,
  },
  heroIcon: {
    width: 54,
    height: 54,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  heroDivider: {
    height: 1,
    marginVertical: SPACING.md,
  },
  heroBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroUnits: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  unitsIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  heroUnitsLabel: {
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
  },
  heroUnitsValue: {
    fontSize: 20,
    fontWeight: "700",
  },

  // Shipment Hero
  shipmentHero: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.md,
  },
  shipmentHeroLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  shipmentHeroIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  shipmentTotal: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: SPACING.xs,
  },

  // Stat Cards
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.md,
  },
  statCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 125,
    borderRadius: 14,
    borderWidth: 1,
    padding: SPACING.md,
    justifyContent: "space-between",
  },
  statCardHeader: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 26,
    fontWeight: "800",
    marginTop: SPACING.sm,
  },
  statTitle: {
    fontSize: FONT_SIZES.small,
    fontWeight: "500",
  },

  // Loading / Error
  loadingContainer: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: FONT_SIZES.small,
  },
  errorCard: {
    minHeight: 90,
    borderRadius: 14,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  errorText: {
    flex: 1,
    fontSize: FONT_SIZES.small,
  },

  // Footer
  footerText: {
    textAlign: "center",
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.sm,
  },
});
