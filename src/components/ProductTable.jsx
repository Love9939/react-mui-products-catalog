import React from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Typography, Button } from "@mui/material";

const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="100%" height="100%" fill="#f3f4f6" rx="8"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                fill="#9ca3af" font-family="Arial, Helvetica, sans-serif" font-size="10">
            No Image
        </text>
        </svg>`
  );


function getPriceFromRow(row) {
  if (!row) return 0;
  if (
    typeof row.displayPrice !== "undefined" &&
    row.displayPrice !== null &&
    row.displayPrice !== ""
  ) {
    const v = Number(row.displayPrice);
    if (!isNaN(v)) return v;
  }

  if (
    typeof row.price !== "undefined" &&
    row.price !== null &&
    row.price !== ""
  ) {
    const v = Number(row.price);
    if (!isNaN(v)) return v;
  }
  
  const raw = row.raw || {};
  const candidates = [
    raw.mrp && raw.mrp.mrp,
    raw.price,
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
}

export default function ProductTable({
  products = [],
  page = 1,
  pageSize = 20,
  totalResults = 0,
  loading = false,
  onPageChange = () => {},
  onPageSizeChange = () => {},
  onRowClick = () => {},
  onSortModelChange = () => {},
}) {
  const rows = Array.isArray(products) ? products : [];

  const columns = [
    {
      field: "image",
      headerName: "Image",
      width: 110,
      sortable: false,
      renderCell: (params) => {
        const src =
          params.value ||
          params.row?.raw?.images?.front ||
          params.row?.raw?.gs1_images?.front ||
          PLACEHOLDER;
        return (
          <img
            src={src}
            alt={params.row?.name || "product"}
            style={{
              width: 72,
              height: 72,
              objectFit: "cover",
              borderRadius: 6,
            }}
            onError={(e) => (e.currentTarget.src = PLACEHOLDER)}
          />
        );
      },
    },
    { field: "name", headerName: "Name", flex: 1, minWidth: 240 },
    { field: "category", headerName: "Category", width: 220 },
    {
      field: "displayPrice",
      headerName: "Price (₹)",
      width: 140,
      type: "number",
      sortable: true,
      valueGetter: (params) => {
        const v = params.row?.displayPrice;
        return typeof v === "number" ? v : Number(v) || 0;
      },
      renderCell: (params) => {

        const price = Number(getPriceFromRow(params.row) || 0);

        return <strong>₹{price.toFixed(2)}</strong>;
      },
    },
    {
      field: "actions",
      headerName: "",
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Button
            size="small"
            variant="contained"
            onClick={() => onRowClick(params.row)}
          >
            Details
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ height: 640, width: "100%" }}>
      <DataGrid
        rows={rows}
        columns={columns}
        rowCount={totalResults}
        pageSize={pageSize}
        page={Math.max(0, page - 1)}
        pagination
        paginationMode="server"
        onPageChange={(p) => onPageChange(p + 1)}
        onPageSizeChange={(size) => onPageSizeChange(size)}
        rowsPerPageOptions={[10, 20, 50, 100]}
        loading={loading}
        sortingMode="server"
        onSortModelChange={onSortModelChange}
        getRowId={(row) => row.id || row.sku_code || row.name}
        disableSelectionOnClick
      />
      {rows.length === 0 && !loading && (
        <Box sx={{ textAlign: "center", mt: 4 }}>
          <Typography variant="body1">No results found.</Typography>
        </Box>
      )}
    </Box>
  );
}
