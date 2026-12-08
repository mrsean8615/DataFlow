import {
  InventoryItemInput,
  UpdateInventoryInput,
} from "@/types/inventoryType";
import { getToken } from "@/services/tokenStorage";
import { useDemoData } from "@/app/utils/dataUtils";
import { demoInventory } from "@/data/demoInventory";
import { ServiceResponse } from "@/types/ServiceResponse";
import { InventoryItem } from "@/types/inventoryType";

const API_URL = process.env.EXPO_PUBLIC_LOCAL_API_URL;

export async function GetInventory() {
  const demoData = await useDemoData(demoInventory);
  if (demoData) {
    return demoData;
  }
  const token = await getToken();
  const response = await fetch(`${API_URL}/api/Inventory/GetInventory`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return await response.json();
}

export async function AddInventoryItem(item: InventoryItemInput) {
  const token = await getToken();
  const response = await fetch(`${API_URL}/api/Inventory/AddInventoryItem`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return await response.json();
}

export async function GetInventoryDetails(
  inventoryID: number,
): Promise<ServiceResponse<InventoryItem>> {
  const demoData = await useDemoData(demoInventory);

  if (demoData) {
    const item = demoData.find((item) => item.inventoryID === inventoryID);

    if (!item) {
      return {
        returnCode: 1,
        returnMessage: "Inventory item not found",
        data: null,
      };
    }

    return {
      returnCode: 0,
      returnMessage: "Success",
      data: item,
    };
  }

  try {
    const token = await getToken();

    const response = await fetch(
      `${API_URL}/api/Inventory/GetInventoryDetails`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ inventoryID }),
      },
    );

    if (!response.ok) {
      return {
        returnCode: response.status,
        returnMessage: `HTTP ${response.status}`,
        data: null,
      };
    }

    const result = await response.json();

    if (result.returnCode !== 0) {
      return {
        returnCode: result.returnCode,
        returnMessage: result.returnMessage,
        data: null,
      };
    }

    const item: InventoryItem = {
      inventoryID: result.inventoryID,
      sku: result.sku,
      name: result.name,
      description: result.description,
      quantity: result.quantity,
      reorderLevel: result.reorderLevel,
      location: result.location,
      category: result.category,
      imageURL: result.imageURL,
      barcode: result.barcode,
      unitOfMeasure: result.unitOfMeasure,
      isActive: result.isActive,
      lastRestockedAt: result.lastRestockedAt
        ? new Date(result.lastRestockedAt)
        : undefined,
      supplierID: result.supplierID,
      createdAt: new Date(result.createdAt),
      updatedAt: result.updatedAt ? new Date(result.updatedAt) : undefined,
    };

    return {
      returnCode: 0,
      returnMessage: result.returnMessage,
      data: item,
    };
  } catch (error) {
    console.error("GetInventoryDetails error:", error);

    return {
      returnCode: 99,
      returnMessage: "An error occurred retrieving inventory details.",
      data: null,
    };
  }
}

export async function UpdateInventoryItem(input: UpdateInventoryInput) {
  const token = await getToken();
  const response = await fetch(`${API_URL}/api/Inventory/UpdateInventoryItem`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return await response.json();
}
