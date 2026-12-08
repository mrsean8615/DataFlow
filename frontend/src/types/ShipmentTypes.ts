export type ShipmentStatus =
  | "Pending"
  | "In Progress"
  | "Received"
  | "Cancelled";

export type ShipmentItem = {
  shipmentItemID: number;
  shipmentID: number;
  inventoryID: number;
  quantityExpected: number;
  quantityReceived: number;
  inventoryUpdated: boolean;
};

export type Shipment = {
  shipmentID: number;
  shipmentNumber: string;
  supplierName: string;
  trackingNumber?: string;
  status: ShipmentStatus;
  expectedDeliveryDate?: Date;
  receivedDate?: Date;
  createdAt: Date;
  updatedAt?: Date;
  items?: ShipmentItem[];
};
