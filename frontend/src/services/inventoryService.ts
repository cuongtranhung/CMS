import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Types
export interface Equipment {
  id: string;
  name: string;
  category: 'racket' | 'ball' | 'shoe' | 'shirt' | 'accessory' | 'other';
  brand?: string;
  model?: string;
  sku: string;
  barcode?: string;
  qrCode?: string;
  description?: string;
  specifications?: Record<string, any>;
  rentalPrice?: number;
  retailPrice?: number;
  purchasePrice?: number;
  quantity: number;
  minStock: number;
  maxStock: number;
  reorderPoint: number;
  unit: string;
  location?: string;
  condition: 'new' | 'good' | 'fair' | 'poor' | 'damaged';
  isRentable: boolean;
  isRetailable: boolean;
  photos?: string[];
  status: 'active' | 'inactive' | 'maintenance' | 'retired';
  createdAt: string;
  updatedAt: string;
}

export interface RentalItem {
  id: string;
  rentalId: string;
  equipmentId: string;
  equipment?: Equipment;
  quantity: number;
  rentalPrice: number;
  deposit: number;
  condition: string;
  notes?: string;
}

export interface Rental {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  rentedAt: string;
  dueAt: string;
  returnedAt?: string;
  items: RentalItem[];
  totalRental: number;
  totalDeposit: number;
  lateFee?: number;
  damageFee?: number;
  status: 'active' | 'returned' | 'overdue' | 'cancelled';
  notes?: string;
  staffId: string;
  staffName: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  equipmentId: string;
  equipment?: Equipment;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'momo' | 'vnpay';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  receiptNumber: string;
  staffId: string;
  staffName: string;
  notes?: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  vendorPhone?: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  shippingFee: number;
  total: number;
  status: 'draft' | 'sent' | 'confirmed' | 'received' | 'cancelled';
  orderedAt?: string;
  expectedAt?: string;
  receivedAt?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  equipmentId?: string;
  equipmentName: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  received?: number;
  notes?: string;
}

export interface StockMovement {
  id: string;
  equipmentId: string;
  equipment?: Equipment;
  type: 'purchase' | 'sale' | 'rental' | 'return' | 'adjustment' | 'damage' | 'loss';
  quantity: number;
  beforeQuantity: number;
  afterQuantity: number;
  referenceType?: string;
  referenceId?: string;
  notes?: string;
  staffId: string;
  staffName: string;
  createdAt: string;
}

export interface Maintenance {
  id: string;
  equipmentId: string;
  equipment?: Equipment;
  type: 'routine' | 'repair' | 'inspection' | 'cleaning';
  description: string;
  cost: number;
  scheduledAt?: string;
  completedAt?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  performedBy?: string;
  notes?: string;
  nextMaintenanceAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryStats {
  totalItems: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  rentalRevenue: number;
  salesRevenue: number;
  maintenanceCost: number;
  activeRentals: number;
  turnoverRate: number;
  topRentedItems: Array<{
    equipmentId: string;
    equipmentName: string;
    rentCount: number;
    revenue: number;
  }>;
  topSoldItems: Array<{
    equipmentId: string;
    equipmentName: string;
    soldQuantity: number;
    revenue: number;
  }>;
}

// Equipment APIs
export const getEquipment = async (params?: {
  search?: string;
  category?: string;
  status?: string;
  isRentable?: boolean;
  isRetailable?: boolean;
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/equipment`, { params });
  return response.data;
};

export const getEquipmentById = async (id: string) => {
  const response = await axios.get(`${API_URL}/inventory/equipment/${id}`);
  return response.data;
};

export const createEquipment = async (data: Partial<Equipment>) => {
  const response = await axios.post(`${API_URL}/inventory/equipment`, data);
  return response.data;
};

export const updateEquipment = async (id: string, data: Partial<Equipment>) => {
  const response = await axios.put(`${API_URL}/inventory/equipment/${id}`, data);
  return response.data;
};

export const deleteEquipment = async (id: string) => {
  const response = await axios.delete(`${API_URL}/inventory/equipment/${id}`);
  return response.data;
};

export const generateQRCode = async (equipmentId: string) => {
  const response = await axios.post(`${API_URL}/inventory/equipment/${equipmentId}/qr-code`);
  return response.data;
};

export const generateBarcode = async (equipmentId: string) => {
  const response = await axios.post(`${API_URL}/inventory/equipment/${equipmentId}/barcode`);
  return response.data;
};

// Rental APIs
export const getRentals = async (params?: {
  status?: string;
  customerId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/rentals`, { params });
  return response.data;
};

export const getRentalById = async (id: string) => {
  const response = await axios.get(`${API_URL}/inventory/rentals/${id}`);
  return response.data;
};

export const createRental = async (data: {
  customerId?: string;
  customerName: string;
  customerPhone: string;
  dueAt: string;
  items: Array<{
    equipmentId: string;
    quantity: number;
    rentalPrice: number;
    deposit: number;
  }>;
  notes?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/rentals`, data);
  return response.data;
};

export const returnRental = async (id: string, data: {
  items: Array<{
    equipmentId: string;
    condition: string;
    damageFee?: number;
  }>;
  lateFee?: number;
  notes?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/rentals/${id}/return`, data);
  return response.data;
};

export const cancelRental = async (id: string, reason?: string) => {
  const response = await axios.post(`${API_URL}/inventory/rentals/${id}/cancel`, { reason });
  return response.data;
};

export const getActiveRentals = async () => {
  const response = await axios.get(`${API_URL}/inventory/rentals/active`);
  return response.data;
};

export const getOverdueRentals = async () => {
  const response = await axios.get(`${API_URL}/inventory/rentals/overdue`);
  return response.data;
};

// Sales APIs
export const createSale = async (data: {
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  items: Array<{
    equipmentId: string;
    quantity: number;
    unitPrice: number;
    discount: number;
  }>;
  discount: number;
  tax: number;
  paymentMethod: string;
  notes?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/sales`, data);
  return response.data;
};

export const getSales = async (params?: {
  startDate?: string;
  endDate?: string;
  customerId?: string;
  paymentMethod?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/sales`, { params });
  return response.data;
};

export const getSaleById = async (id: string) => {
  const response = await axios.get(`${API_URL}/inventory/sales/${id}`);
  return response.data;
};

export const refundSale = async (id: string, reason: string) => {
  const response = await axios.post(`${API_URL}/inventory/sales/${id}/refund`, { reason });
  return response.data;
};

// Stock Management APIs
export const getStockLevels = async (params?: {
  lowStock?: boolean;
  outOfStock?: boolean;
  category?: string;
}) => {
  const response = await axios.get(`${API_URL}/inventory/stock/levels`, { params });
  return response.data;
};

export const getStockAlerts = async () => {
  const response = await axios.get(`${API_URL}/inventory/stock/alerts`);
  return response.data;
};

export const adjustStock = async (data: {
  equipmentId: string;
  quantity: number;
  type: 'add' | 'subtract' | 'set';
  reason: string;
  notes?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/stock/adjust`, data);
  return response.data;
};

export const getStockMovements = async (params?: {
  equipmentId?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/stock/movements`, { params });
  return response.data;
};

export const performStockCount = async (data: {
  countDate: string;
  items: Array<{
    equipmentId: string;
    systemQuantity: number;
    actualQuantity: number;
    notes?: string;
  }>;
  notes?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/stock/count`, data);
  return response.data;
};

// Purchase Order APIs
export const getPurchaseOrders = async (params?: {
  status?: string;
  vendorId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/purchase-orders`, { params });
  return response.data;
};

export const getPurchaseOrderById = async (id: string) => {
  const response = await axios.get(`${API_URL}/inventory/purchase-orders/${id}`);
  return response.data;
};

export const createPurchaseOrder = async (data: Partial<PurchaseOrder>) => {
  const response = await axios.post(`${API_URL}/inventory/purchase-orders`, data);
  return response.data;
};

export const updatePurchaseOrder = async (id: string, data: Partial<PurchaseOrder>) => {
  const response = await axios.put(`${API_URL}/inventory/purchase-orders/${id}`, data);
  return response.data;
};

export const confirmPurchaseOrder = async (id: string) => {
  const response = await axios.post(`${API_URL}/inventory/purchase-orders/${id}/confirm`);
  return response.data;
};

export const receivePurchaseOrder = async (id: string, data: {
  items: Array<{
    equipmentId: string;
    received: number;
    notes?: string;
  }>;
  receivedAt: string;
  notes?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/purchase-orders/${id}/receive`, data);
  return response.data;
};

export const cancelPurchaseOrder = async (id: string, reason?: string) => {
  const response = await axios.post(`${API_URL}/inventory/purchase-orders/${id}/cancel`, { reason });
  return response.data;
};

// Maintenance APIs
export const getMaintenance = async (params?: {
  equipmentId?: string;
  status?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/maintenance`, { params });
  return response.data;
};

export const getMaintenanceById = async (id: string) => {
  const response = await axios.get(`${API_URL}/inventory/maintenance/${id}`);
  return response.data;
};

export const createMaintenance = async (data: Partial<Maintenance>) => {
  const response = await axios.post(`${API_URL}/inventory/maintenance`, data);
  return response.data;
};

export const updateMaintenance = async (id: string, data: Partial<Maintenance>) => {
  const response = await axios.put(`${API_URL}/inventory/maintenance/${id}`, data);
  return response.data;
};

export const completeMaintenance = async (id: string, data: {
  completedAt: string;
  cost: number;
  notes?: string;
  nextMaintenanceAt?: string;
}) => {
  const response = await axios.post(`${API_URL}/inventory/maintenance/${id}/complete`, data);
  return response.data;
};

export const getMaintenanceSchedule = async (params?: {
  startDate?: string;
  endDate?: string;
}) => {
  const response = await axios.get(`${API_URL}/inventory/maintenance/schedule`, { params });
  return response.data;
};

// Analytics APIs
export const getInventoryStats = async (params?: {
  startDate?: string;
  endDate?: string;
}) => {
  const response = await axios.get(`${API_URL}/inventory/analytics/stats`, { params });
  return response.data;
};

export const getInventoryReport = async (params: {
  type: 'stock' | 'rental' | 'sales' | 'maintenance';
  startDate: string;
  endDate: string;
  format?: 'json' | 'excel' | 'pdf';
}) => {
  const response = await axios.get(`${API_URL}/inventory/analytics/report`, { params });
  return response.data;
};

export const scanBarcode = async (barcode: string) => {
  const response = await axios.get(`${API_URL}/inventory/equipment/scan/${barcode}`);
  return response.data;
};

export const getEquipmentRentalHistory = async (equipmentId: string, params?: {
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/equipment/${equipmentId}/rental-history`, { params });
  return response.data;
};

export const getEquipmentMaintenanceHistory = async (equipmentId: string, params?: {
  page?: number;
  limit?: number;
}) => {
  const response = await axios.get(`${API_URL}/inventory/equipment/${equipmentId}/maintenance-history`, { params });
  return response.data;
};
