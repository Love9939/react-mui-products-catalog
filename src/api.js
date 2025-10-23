import axios from "axios";

const API_BASE = "/cms/products";
const MOCK_URL = "/mockProducts.json"; // fallback mock data file (place it in /public)

/**
 * Fetch product list
 * - Tries the live API first
 * - Falls back to mock data if the API returns an error (e.g., 401, network issue)
 */
export async function fetchProducts({
  page = 1,
  pageSize = 20,
  search = "",
  category = "",
  sort = "",
} = {}) {
  const params = new URLSearchParams();
  params.set("page", page);
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (sort) params.set("sort", sort);

  const url = `${API_BASE}?${params.toString()}`;

  try {
    // Try real API call
    const res = await axios.get(url);
    const data = res.data;

    const productsArray = Array.isArray(data.products) ? data.products : [];
    const totalResultsRaw =
      data.totalResults ?? data.total ?? productsArray.length;
    const totalResults = Number(totalResultsRaw) || productsArray.length;
    const totalPages =
      Number(data.totalPages) || Math.ceil(totalResults / pageSize) || 1;
    const currentPage = Number(data.currentPage) || page;

    const normalized = productsArray.map((p, idx) => {
      let priceValue = null;
      if (p.mrp && typeof p.mrp.mrp !== "undefined") {
        const parsed = Number(p.mrp.mrp);
        priceValue = isNaN(parsed) ? null : parsed;
      } else if (typeof p.price !== "undefined") {
        const parsed = Number(p.price);
        priceValue = isNaN(parsed) ? null : parsed;
      }

      let imageUrl = null;
      if (p.images && p.images.front) {
        imageUrl = p.images.front;
      } else if (p.gs1_images && p.gs1_images.front) {
        imageUrl = p.gs1_images.front;
      } else if (p.image) {
        imageUrl = p.image;
      }

      return {
        id: p.id
          ? p.id
          : p.sku_code
          ? p.sku_code
          : `${p.name || "product"}-${idx}`,
        name: p.name || "Unnamed Product",
        category:
          p.main_category ||
          p.category_level_1 ||
          p.category_level_2 ||
          p.category ||
          "Unknown",
        price: priceValue,
        image: imageUrl,
        raw: p,
      };
    });

    return {
      items: normalized,
      totalResults,
      totalPages,
      currentPage,
    };
  } catch (error) {
    console.warn(
      "⚠️ API request failed, using mock data instead:",
      error.message
    );

    // Load local mock data from /public/mockProducts.json
    const res = await fetch(MOCK_URL);
    const data = await res.json();

    const productsArray = Array.isArray(data.products) ? data.products : [];
    const totalResults = Number(data.totalResults) || productsArray.length;

    const normalized = productsArray.map((p, idx) => ({
      id: p.id || `mock-${idx}`,
      name: p.name || "Unnamed Product",
      category: p.category || "Unknown",
      price: p.price || 0,
      image: p.image || null,
      raw: p,
    }));

    return {
      items: normalized,
      totalResults,
      totalPages: 1,
      currentPage: 1,
    };
  }
}

/**
 * Fetch a single product by ID
 * - Tries the API first
 * - Falls back to mock data
 */
export async function fetchProductById(id) {
  try {
    const res = await axios.get(`${API_BASE}/${id}`);
    return res.data;
  } catch {
    try {
      const res = await fetch(MOCK_URL);
      const data = await res.json();
      const arr = Array.isArray(data.products) ? data.products : [];
      return arr.find(
        (p) => String(p.id) === String(id) || String(p.sku_code) === String(id)
      );
    } catch {
      return null;
    }
  }
}
