import { useQuery } from "@tanstack/react-query";
import api from "./client";

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get("/products/")).data
  });
}

export function useProduct(slug) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => (await api.get(`/products/${slug}/`)).data,
    enabled: Boolean(slug)
  });
}

export function useLuxurySpecial() {
  return useQuery({
    queryKey: ["luxury-special"],
    queryFn: async () => (await api.get("/luxury-special/")).data
  });
}

export function useWishlist(enabled) {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await api.get("/me/wishlist/")).data,
    enabled
  });
}
