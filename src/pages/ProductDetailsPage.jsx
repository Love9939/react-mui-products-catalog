import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  CircularProgress,
} from "@mui/material";
import { fetchProductById } from "../api";

function extractPriceFromRaw(raw) {
  if (!raw) return 0;
  const candidates = [
    raw.displayPrice, 
    raw.price, 
    raw.mrp && raw.mrp.mrp,
    raw.price,
    raw.selling_price,
    raw.sellingPrice,
    raw.offer_price,
    raw.max_retail_price,
    raw.MRP,
    raw.rawPrice,
  ];
  for (const v of candidates) {
    if (v === 0) return 0;
    if (v === null || typeof v === "undefined" || v === "") continue;
    const n = Number(v);
    if (!isNaN(n)) return n;
  }
  return 0;
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [productRaw, setProductRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const p = await fetchProductById(id);
        if (cancelled) return;
        
        const raw = p?.raw ? p.raw : p;
        setProductRaw(raw || null);
      } catch (e) {
        console.error("Failed to fetch product:", e);
        if (!cancelled) setError("Failed to load product");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ p: 6, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !productRaw) {
    return (
      <Box sx={{ p: 6, textAlign: "center" }}>
        <Typography color="error">{error || "Product not found"}</Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate(-1)}>
          Go back
        </Button>
      </Box>
    );
  }

 
  const displayPrice = extractPriceFromRaw(productRaw);


  const handleAddToCart = () => {
    const cartKey = "cart_v1";
    const item = {
      id: productRaw.id || productRaw.sku_code || id,
      name: productRaw.name || "Unnamed",
      qty: Number(qty) || 1,
      price: displayPrice || 0,
    };
    try {
      const existing = JSON.parse(localStorage.getItem(cartKey) || "[]");
      const idx = existing.findIndex((it) => it.id === item.id);
      if (idx >= 0) {
        existing[idx].qty = (existing[idx].qty || 0) + item.qty;
      } else {
        existing.push(item);
      }
      localStorage.setItem(cartKey, JSON.stringify(existing));
      
      console.log("Added to cart:", item);
      alert("Added to cart");
    } catch (e) {
      console.error("Failed to add to cart", e);
      alert("Failed to add to cart");
    }
  };

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", gap: 3, alignItems: "flex-start" }}>
          <Box
            sx={{
              width: 300,
              height: 300,
              bgcolor: "#fafafa",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={
                productRaw?.images?.front || productRaw?.gs1_images?.front || ""
              }
              alt={productRaw?.name || "product"}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            {!productRaw?.images?.front && !productRaw?.gs1_images?.front && (
              <Box sx={{ color: "#9ca3af" }}>No image</Box>
            )}
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" gutterBottom>
              {productRaw?.name || "Unnamed Product"}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Category:{" "}
              {productRaw?.main_category || productRaw?.category || "—"}
            </Typography>

            <Typography variant="h6" sx={{ mt: 2, mb: 2 }}>
              ₹{Number(displayPrice || 0).toFixed(2)}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <TextField
                label="Qty"
                size="small"
                type="number"
                value={qty}
                onChange={(e) =>
                  setQty(Math.max(1, Number(e.target.value || 1)))
                }
                sx={{ width: 100 }}
              />
              <Button variant="contained" onClick={handleAddToCart}>
                Add to cart
              </Button>
              <Button variant="outlined" onClick={() => navigate(-1)}>
                Back
              </Button>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
