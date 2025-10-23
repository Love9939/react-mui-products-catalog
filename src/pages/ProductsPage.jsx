import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Box,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button,
  Typography,
} from "@mui/material";
import ProductTable from "../components/ProductTable";
import Loader from "../components/Loader";
import { fetchProducts } from "../api";


export default function ProductsPage() {
  const PAGE_SIZE = 20;
  const DEBOUNCE_MS = 350; 

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(
    () => Number(localStorage.getItem("page")) || 1
  );
  const [search, setSearch] = useState(
    () => localStorage.getItem("search") || ""
  );
  const [category, setCategory] = useState(
    () => localStorage.getItem("category") || ""
  );

  const [sortDirection, setSortDirection] = useState(() => {
    const s = localStorage.getItem("sortDir");
    return s === "asc" || s === "desc" ? s : null;
  });

  const [categories, setCategories] = useState(["All"]);

  const [loading, setLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [error, setError] = useState(null);

  const debounceRef = useRef(null);

  const extractPrice = (raw) => {
    if (!raw) return 0;
    const candidates = [
      raw.displayPrice,
      raw.price,
      raw.mrp && (raw.mrp.mrp ?? raw.mrp),
      raw.selling_price,
      raw.sellingPrice,
      raw.offer_price,
      raw.max_retail_price,
      raw.MRP,
      raw.rawPrice,
    ];
    for (let v of candidates) {
      if (v === 0) return 0;
      if (v === null || typeof v === "undefined" || v === "") continue;
      const n = Number(v);
      if (!isNaN(n)) return n;
    }
    return 0;
  };

  const fetchAndPrepare = useCallback(
    async (pageToLoad = page) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProducts({
          page: pageToLoad,
          pageSize: PAGE_SIZE,
        });

        const normalized = (res.items || []).map((it, idx) => {
          const raw = it.raw || it;
          const finalPrice =
            typeof it.price !== "undefined" && it.price !== null
              ? Number(it.price)
              : extractPrice(raw);
          const id =
            it.id ||
            raw.id ||
            raw.sku_code ||
            `${raw.name || "product"}-${idx}`;
          return {
            ...it,
            id,
            name: it.name || raw.name || "Unnamed",
            category:
              it.category || raw.main_category || raw.category || "Unknown",
            displayPrice: finalPrice,
            price: finalPrice,
            raw,
          };
        });


        const freq = new Map(); 
        for (const p of normalized) {
          const label = (p.category || "Unknown").trim();
          const key = label.toLowerCase(); 
          if (!freq.has(key)) {
            freq.set(key, { label, count: 1 });
          } else {
            const entry = freq.get(key);
            entry.count += 1;
            freq.set(key, entry);
          }
        }

        
        const topCategories = Array.from(freq.entries())
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 5)
          .map(([key, info]) => info.label);

      
        setCategories(["All", ...topCategories]);

        return { normalized, res };
      } catch (e) {
        console.error("Error fetching products:", e);
        setError("⚠️ Failed to load products. Check your API or proxy.");
        return { normalized: [], res: {} };
      } finally {
        setLoading(false);
      }
    },
    [page]
  );

  const loadProducts = useCallback(
    async ({ pageToLoad = page, bypassDebounce = false } = {}) => {
      if (debounceRef.current && bypassDebounce) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      setLoading(true);
      setError(null);
      try {
        const { normalized, res } = await fetchAndPrepare(pageToLoad);

        const searchTerm = (search || "").trim().toLowerCase();
        const categoryTerm = (category || "").trim().toLowerCase();

        const filtered = normalized.filter((p) => {
          const nameMatch = searchTerm
            ? (p.name || "").toLowerCase().includes(searchTerm)
            : true;
          const categoryMatch =
            !categoryTerm || categoryTerm === "all"
              ? true
              : (p.category || "").toLowerCase().includes(categoryTerm); // partial match
          return nameMatch && categoryMatch;
        });

        const sorted = sortDirection
          ? [...filtered].sort((a, b) =>
              sortDirection === "asc"
                ? a.displayPrice - b.displayPrice
                : b.displayPrice - a.displayPrice
            )
          : filtered;

        setProducts(sorted);

        const apiTotal = Number(res.totalResults || res.total || 0);
        setTotalResults(
          apiTotal || Number(res.totalPages || 0) * PAGE_SIZE || sorted.length
        );
      } catch (e) {
        console.error("Error loading products:", e);
        setError(" Failed to load products.");
      } finally {
        setLoading(false);
      }
    },
    [page, search, category, sortDirection, fetchAndPrepare]
  );

  // When page changes -> immediate load (no debounce)
  useEffect(() => {
    loadProducts({ pageToLoad: page, bypassDebounce: true });
    localStorage.setItem("page", page);
  }, [page]); 

  
  useEffect(() => {
   
    localStorage.setItem("search", search);
    localStorage.setItem("category", category);
    if (sortDirection) localStorage.setItem("sortDir", sortDirection);
    else localStorage.removeItem("sortDir");

  
    setPage(1);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      loadProducts({ pageToLoad: 1, bypassDebounce: true });
      debounceRef.current = null;
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [search, category, sortDirection]);  
  const handleSearchEnter = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    setPage(1);
    loadProducts({ pageToLoad: 1, bypassDebounce: true });
  };

  
  const toggleSortAsc = () =>
    setSortDirection((prev) => (prev === "asc" ? null : "asc"));
  const toggleSortDesc = () =>
    setSortDirection((prev) => (prev === "desc" ? null : "desc"));

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", p: 2 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
         Product Catalog
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          alignItems: "center",
          mb: 2,
        }}
      >
        <TextField
          placeholder="🔍 Search products..."
          fullWidth
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearchEnter();
          }}
          sx={{ flex: "1 1 320px", minWidth: 220 }}
        />

        <FormControl sx={{ width: { xs: "100%", sm: 220 } }}>
          <InputLabel id="category-label">Category</InputLabel>
          <Select
            labelId="category-label"
            label="Category"
            value={category || "All"}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant={sortDirection === "asc" ? "contained" : "outlined"}
            onClick={toggleSortAsc}
          >
            Price ↑
          </Button>
          <Button
            variant={sortDirection === "desc" ? "contained" : "outlined"}
            onClick={toggleSortDesc}
          >
            Price ↓
          </Button>
        </Box>

        <Button
          variant="contained"
          onClick={() =>
            loadProducts({ pageToLoad: page, bypassDebounce: true })
          }
        >
          Refresh
        </Button>
      </Box>

      {loading ? (
        <Loader />
      ) : error ? (
        <Box sx={{ p: 2, textAlign: "center", color: "red" }}>{error}</Box>
      ) : (
        <ProductTable
          products={products}
          page={page}
          pageSize={PAGE_SIZE}
          totalResults={totalResults}
          loading={loading}
          onPageChange={(p) => setPage(p)}
          onRowClick={(row) => (window.location.href = `/product/${row.id}`)}
        />
      )}
    </Box>
  );
}
