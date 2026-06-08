export type Customer = {
  id: string;
  name: string;
  phone: string;
  daily_quantity: number;
  price_per_litre: number;
  created_at: string;
};

export type DeliveryLog = {
  id: string;
  customer_id: string;
  date: string;
  status: boolean;
  updated_at: string;
};

export type CustomerWithDelivery = Customer & {
  delivery_status: boolean | null;
  delivery_log_id: string | null;
};

export type BillLineItem = {
  customer: Customer;
  totalDays: number;
  missedDays: number;
  billableDays: number;
  litres: number;
  amount: number;
};

export type Database = {
  public: {
    Tables: {
      customers: {
        Row: Customer;
        Insert: {
          id?: string;
          name: string;
          phone: string;
          daily_quantity: number;
          price_per_litre: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          phone?: string;
          daily_quantity?: number;
          price_per_litre?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      delivery_logs: {
        Row: DeliveryLog;
        Insert: {
          id?: string;
          customer_id: string;
          date: string;
          status?: boolean;
          updated_at?: string;
        };
        Update: {
          customer_id?: string;
          date?: string;
          status?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
