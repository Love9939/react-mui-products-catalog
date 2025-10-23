import React from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  IconButton,
  TextField,
  Divider,
  Button,
  Paper,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useCart } from "../utils/cart";

export default function CartPage() {
  const { cart, updateQty, removeItem, clearCart, subtotal } = useCart();
  const navigate = useNavigate();

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const ok = window.confirm(
      "Place order for ₹" +
        subtotal.toFixed(2) +
        " ?\nThis will clear your cart."
    );
    if (ok) {
      clearCart();
      alert("Order placed successfully 🎉");
      navigate("/");
    }
  };

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", p: 2 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        component={RouterLink}
        to="/"
        sx={{ mb: 2 }}
      >
        Continue shopping
      </Button>

      <Typography variant="h5" gutterBottom>
        My Cart
      </Typography>

      {cart.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Your cart is empty.
          </Typography>
          <Button variant="contained" onClick={() => navigate("/")}>
            Shop Products
          </Button>
        </Paper>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "2fr 360px" },
            gap: 2,
          }}
        >
          <Paper sx={{ p: 1 }}>
            <List>
              {cart.map((item) => (
                <React.Fragment key={item.id}>
                  <ListItem
                    alignItems="flex-start"
                    secondaryAction={
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => removeItem(item.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar
                        variant="rounded"
                        src={item.image}
                        alt={item.name}
                        sx={{ width: 72, height: 72, mr: 2 }}
                      />
                    </ListItemAvatar>

                    <ListItemText
                      primary={
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography variant="subtitle1">
                            {item.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            ({item.category || "—"})
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box
                          sx={{
                            mt: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                          }}
                        >
                          <Typography variant="body2">
                            ₹{Number(item.price).toFixed(2)}
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <TextField
                              size="small"
                              type="number"
                              inputProps={{ min: 1, style: { width: 56 } }}
                              value={item.qty}
                              onChange={(e) => {
                                const v = Math.max(
                                  1,
                                  Math.floor(Number(e.target.value) || 1)
                                );
                                updateQty(item.id, v);
                              }}
                            />
                            <Typography variant="body2">
                              Subtotal: ₹
                              {(Number(item.price) * item.qty).toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                  <Divider component="li" />
                </React.Fragment>
              ))}
            </List>
          </Paper>

          <Paper sx={{ p: 2, height: "fit-content" }}>
            <Typography variant="h6">Order Summary</Typography>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}
            >
              <Typography variant="body1">Items ({cart.length})</Typography>
              <Typography variant="body1">₹{subtotal.toFixed(2)}</Typography>
            </Box>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Delivery
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ₹0.00
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6">₹{subtotal.toFixed(2)}</Typography>
            </Box>

            <Button
              variant="contained"
              fullWidth
              sx={{ mt: 2 }}
              onClick={handlePlaceOrder}
              disabled={cart.length === 0}
            >
              Place Order
            </Button>

            <Button variant="text" fullWidth sx={{ mt: 1 }} onClick={clearCart}>
              Clear Cart
            </Button>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
