import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Pressable,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import { useState, useEffect } from "react";
import {
  Package,
  MapPin,
  Barcode,
  AlertTriangle,
  Pencil,
  Save,
  X,
} from "lucide-react-native";

import type { RootStackParamList } from "@/types/navigationTypes";
import type { InventoryItem } from "@/types/inventoryType";

import { useTheme } from "@/context/ThemeContext";
import { SPACING, FONT_SIZES } from "@/constants/theme";

import {
  GetInventoryDetails,
  UpdateInventoryItem,
} from "@/services/inventoryService";

export default function InventoryDetailsPage() {
  const { colors } = useTheme();

  const route = useRoute<RouteProp<RootStackParamList, "InventoryDetails">>();
  const { inventoryID } = route.params;

  const [item, setItem] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);

  // Editable field values
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reorderLevel, setReorderLevel] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  // Load inventory details
  const loadInventoryDetails = async () => {
    try {
      setLoading(true);
      setError(false);

      const result = await GetInventoryDetails(inventoryID);

      if (result.returnCode !== 0 || !result.data) {
        setError(true);
        return;
      }

      const data: InventoryItem = result.data;

      setItem(data);
      setName(data.name);
      setQuantity(String(data.quantity));
      setReorderLevel(String(data.reorderLevel));
      setDescription(data.description ?? "");
      setLocation(data.location ?? "");
    } catch (err) {
      console.error("Inventory details API error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventoryDetails();
  }, [inventoryID]);

  // Cancel editing
  const handleCancel = () => {
    if (!item) return;

    setName(item.name);
    setQuantity(String(item.quantity));
    setReorderLevel(String(item.reorderLevel));
    setDescription(item.description ?? "");
    setLocation(item.location ?? "");

    setErrorMessage("");
    setIsEditing(false);
  };

  // Save inventory changes
  const handleSave = async () => {
    if (!item) return;

    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage("Product name is required.");
      return;
    }

    if (
      quantity.trim() === "" ||
      reorderLevel.trim() === "" ||
      !Number.isInteger(Number(quantity)) ||
      !Number.isInteger(Number(reorderLevel)) ||
      Number(quantity) < 0 ||
      Number(reorderLevel) < 0
    ) {
      setErrorMessage(
        "Quantity and reorder level must be valid nonnegative whole numbers.",
      );
      return;
    }

    try {
      setSaving(true);

      const result = await UpdateInventoryItem({
        inventoryID,
        name: name.trim(),
        quantity: Number(quantity),
        reorderLevel: Number(reorderLevel),
        description: description.trim() || null,
        location: location.trim() || null,
      });

      if (result.returnCode !== 0) {
        setErrorMessage(result.returnMessage || "Unable to update inventory.");
        return;
      }

      setIsEditing(false);
      await loadInventoryDetails();
    } catch (err) {
      console.error("Update inventory error:", err);
      setErrorMessage("An unexpected error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  const stockStatus = item
    ? item.quantity <= 0
      ? "Out of Stock"
      : item.quantity <= item.reorderLevel
        ? "Low Stock"
        : "In Stock"
    : "";

  const statusColor =
    stockStatus === "Out of Stock"
      ? "#DC2626"
      : stockStatus === "Low Stock"
        ? "#D97706"
        : "#16A34A";

  if (loading && !item) {
    return (
      <View
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.text} />
        <Text style={{ color: colors.textSecondary }}>
          Loading inventory details...
        </Text>
      </View>
    );
  }

  if (error || !item) {
    return (
      <View
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
      >
        <Package size={36} color={colors.textSecondary} />
        <Text style={[styles.errorText, { color: colors.text }]}>
          Unable to load inventory details.
        </Text>
        <Pressable
          style={[
            styles.actionButton,
            { backgroundColor: colors.headerFooterBackground },
          ]}
          onPress={loadInventoryDetails}
        >
          <Text style={styles.primaryButtonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Product Header */}
      <View
        style={[
          styles.productCard,
          { backgroundColor: colors.backgroundElement },
        ]}
      >
        <View style={styles.productHeader}>
          <View
            style={[
              styles.productIcon,
              { backgroundColor: colors.backgroundSelected },
            ]}
          >
            <Package size={28} color={colors.text} />
          </View>

          <View style={styles.productInfo}>
            <Text style={[styles.productName, { color: colors.text }]}>
              {item.name}
            </Text>
            <Text
              style={[styles.secondaryText, { color: colors.textSecondary }]}
            >
              SKU: {item.sku}
            </Text>
          </View>

          {!isEditing && (
            <Pressable
              style={[
                styles.editButton,
                { backgroundColor: colors.backgroundSelected },
              ]}
              onPress={() => setIsEditing(true)}
            >
              <Pencil size={16} color={colors.text} />
              <Text style={[styles.editButtonText, { color: colors.text }]}>
                Edit
              </Text>
            </Pressable>
          )}
        </View>

        <View
          style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}
        >
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {stockStatus}
          </Text>
        </View>
      </View>

      {/* Edit Form */}
      {isEditing && (
        <View
          style={[
            styles.editCard,
            { backgroundColor: colors.backgroundElement },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Edit Inventory
          </Text>

          <InputField
            label="Product Name"
            value={name}
            onChangeText={setName}
            colors={colors}
          />

          <View style={styles.editNumericContainer}>
            <InputField
              label="Quantity"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              colors={colors}
            />

            <InputField
              label="Reorder Level"
              value={reorderLevel}
              onChangeText={setReorderLevel}
              keyboardType="numeric"
              colors={colors}
            />
          </View>

          <InputField
            label="Description"
            value={description}
            onChangeText={setDescription}
            multiline
            colors={colors}
          />

          <InputField
            label="Storage Location"
            value={location}
            onChangeText={setLocation}
            colors={colors}
          />

          {errorMessage !== "" && (
            <Text style={styles.validationError}>{errorMessage}</Text>
          )}

          <View style={styles.actionRow}>
            <Pressable
              style={[
                styles.actionButton,
                { backgroundColor: colors.headerFooterBackground },
                saving && styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Save size={17} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Save Changes</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={[
                styles.cancelButton,
                { backgroundColor: colors.backgroundSelected },
              ]}
              onPress={handleCancel}
              disabled={saving}
            >
              <X size={17} color={colors.text} />
              <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Inventory Overview - Hidden while editing */}
      {!isEditing && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Inventory Overview
          </Text>

          <View style={styles.statsContainer}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.backgroundElement },
              ]}
            >
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Current Stock
              </Text>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {item.quantity}
              </Text>
              <Text
                style={[
                  styles.statDescription,
                  { color: colors.textSecondary },
                ]}
              >
                Units available
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.backgroundElement },
              ]}
            >
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Reorder Level
              </Text>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {item.reorderLevel}
              </Text>
              <Text
                style={[
                  styles.statDescription,
                  { color: colors.textSecondary },
                ]}
              >
                Minimum stock
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Product Information - Hidden while editing */}
      {!isEditing && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Product Information
          </Text>

          <View
            style={[
              styles.detailsCard,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <DetailRow
              icon={<Barcode size={18} color={colors.textSecondary} />}
              label="SKU"
              value={item.sku}
              colors={colors}
            />

            <View
              style={[
                styles.separator,
                { backgroundColor: colors.backgroundSelected },
              ]}
            />

            <DetailRow
              icon={<Package size={18} color={colors.textSecondary} />}
              label="Description"
              value={item.description || "No description provided"}
              colors={colors}
            />

            <View
              style={[
                styles.separator,
                { backgroundColor: colors.backgroundSelected },
              ]}
            />

            <DetailRow
              icon={<MapPin size={18} color={colors.textSecondary} />}
              label="Storage Location"
              value={item.location || "Not specified"}
              colors={colors}
            />
          </View>
        </View>
      )}

      {/* Stock Warning - Hidden while editing */}
      {!isEditing && stockStatus !== "In Stock" && (
        <View
          style={[
            styles.warningCard,
            { backgroundColor: colors.backgroundElement },
          ]}
        >
          <AlertTriangle size={20} color={statusColor} />

          <View style={styles.warningContent}>
            <Text style={[styles.warningTitle, { color: colors.text }]}>
              {stockStatus}
            </Text>
            <Text
              style={[styles.secondaryText, { color: colors.textSecondary }]}
            >
              {stockStatus === "Out of Stock"
                ? "This product needs to be restocked."
                : "Current quantity is at or below the reorder level."}
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

// Reusable editable input
function InputField({
  label,
  value,
  onChangeText,
  keyboardType = "default",
  multiline = false,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: "default" | "numeric";
  multiline?: boolean;
  colors: {
    text: string;
    textSecondary: string;
    background: string;
    backgroundSelected: string;
  };
}) {
  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.background,
            borderColor: colors.backgroundSelected,
          },
          multiline && styles.multilineInput,
        ]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        placeholder={`Enter ${label.toLowerCase()}`}
        placeholderTextColor={colors.textSecondary}
      />
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  colors: {
    text: string;
    textSecondary: string;
  };
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLabel}>
        {icon}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      </View>

      <Text style={[styles.detailValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.lg * 2,
    gap: SPACING.lg,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  errorText: {
    fontSize: FONT_SIZES.body,
    fontWeight: "600",
  },
  productCard: {
    padding: SPACING.md,
    borderRadius: 14,
    gap: SPACING.md,
  },
  productHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  productIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: {
    flex: 1,
    gap: 4,
  },
  productName: {
    fontSize: FONT_SIZES.title,
    fontWeight: "700",
  },
  secondaryText: {
    fontSize: FONT_SIZES.small,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  editButtonText: {
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  statusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  section: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.title,
    fontWeight: "700",
  },
  statsContainer: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    padding: SPACING.md,
    borderRadius: 12,
    gap: SPACING.sm,
  },
  statLabel: {
    fontSize: FONT_SIZES.small,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  statDescription: {
    fontSize: FONT_SIZES.small,
  },
  detailsCard: {
    padding: SPACING.md,
    borderRadius: 12,
    gap: SPACING.md,
  },
  detailRow: {
    gap: 8,
  },
  detailLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: FONT_SIZES.small,
  },
  detailValue: {
    fontSize: FONT_SIZES.body,
    fontWeight: "600",
    marginLeft: 26,
  },
  separator: {
    height: 1,
  },
  warningCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: 12,
  },
  warningContent: {
    flex: 1,
    gap: 4,
  },
  warningTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: "700",
  },
  editCard: {
    padding: SPACING.lg,
    borderRadius: 14,
    gap: SPACING.lg,
  },
  editNumericContainer: {
    gap: SPACING.md,
  },
  inputContainer: {
    width: "100%",
    gap: SPACING.sm,
  },
  inputLabel: {
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
    marginBottom: 2,
  },
  input: {
    width: "100%",
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZES.body,
  },
  multilineInput: {
    minHeight: 100,
    paddingTop: SPACING.md,
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  actionButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  cancelButtonText: {
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.6,
  },
  validationError: {
    color: "#DC2626",
    fontSize: FONT_SIZES.small,
    fontWeight: "600",
  },
});
