import { getToken } from "@/services/tokenStorage";
import { useDemoData } from "@/app/utils/dataUtils";

import { demoShipments } from "@/data/demoShipmentData";
import type { Shipment } from "@/types/ShipmentTypes";

// Use the same API_URL definition as inventoryService.

const API_URL = process.env.EXPO_PUBLIC_LOCAL_API_URL;

export async function GetShipments(): Promise<Shipment[]> {
  const demoData = await useDemoData(demoShipments);

  if (demoData) {
    return demoData;
  }

  const token = await getToken();

  const response = await fetch(`${API_URL}/api/Shipments/GetShipments`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const result = await response.json();

  if (
    !Array.isArray(result) &&
    result.returnCode !== undefined &&
    result.returnCode !== 0
  ) {
    throw new Error(result.returnMessage || "Unable to retrieve shipments.");
  }

  const shipments = Array.isArray(result) ? result : (result.data ?? []);

  return shipments.map(
    (shipment: any): Shipment => ({
      shipmentID: shipment.shipmentID,
      shipmentNumber: shipment.shipmentNumber,
      supplierName: shipment.supplierName,
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      expectedDeliveryDate: shipment.expectedDeliveryDate
        ? new Date(shipment.expectedDeliveryDate)
        : undefined,
      receivedDate: shipment.receivedDate
        ? new Date(shipment.receivedDate)
        : undefined,
      createdAt: new Date(shipment.createdAt),
      updatedAt: shipment.updatedAt ? new Date(shipment.updatedAt) : undefined,
      items: shipment.items?.map((item: any) => ({
        shipmentItemID: item.shipmentItemID,
        shipmentID: item.shipmentID,
        inventoryID: item.inventoryID,
        quantityExpected: item.quantityExpected,
        quantityReceived: item.quantityReceived,
        inventoryUpdated: item.inventoryUpdated,
      })),
    }),
  );
}
