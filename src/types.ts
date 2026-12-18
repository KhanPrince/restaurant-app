import { OrderType } from "./lib/quote";

export type Category = { id: number; name: string; sort_order: number };

export type MenuItem = {
  id: number;
  category_id: number | null;
  name: string;
  ingredients: string[];
  price: number;
  image_url: string | null;
  tags: string[];
  spice_level: number;
  is_available: boolean;
  discount_percent: number;
  is_special: boolean;
  rating_avg: number;
  rating_count: number;
};

export type Topping = {
  id: number;
  name: string;
  price: number;
  is_available: boolean;
};
