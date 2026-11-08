import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { ContentService } from "../../services/ContentService";

type ContentState = {
  overrides: Record<string, string>;
  status: "idle" | "loading" | "succeeded" | "failed";
};

const initialState: ContentState = {
  overrides: {},
  status: "idle",
};

export const fetchContent = createAsyncThunk("content/fetch", () =>
  ContentService.getOverrides()
);

const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    setOverride(state, action: PayloadAction<{ key: string; value: string }>) {
      state.overrides[action.payload.key] = action.payload.value;
    },
    removeOverride(state, action: PayloadAction<string>) {
      delete state.overrides[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContent.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchContent.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.overrides = action.payload;
      })
      .addCase(fetchContent.rejected, (state) => {
        state.status = "failed";
      });
  },
});

export const { setOverride, removeOverride } = contentSlice.actions;
export default contentSlice.reducer;
